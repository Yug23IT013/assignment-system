import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';

function createAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || name.trim().length < 2) {
      return res
        .status(400)
        .json({ message: 'Name must be at least 2 characters.' });
    }
    if (name.trim().length > 80) {
      return res
        .status(400)
        .json({ message: 'Name must be 80 characters or fewer.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res
        .status(400)
        .json({ message: 'Please provide a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters.' });
    }
    if (password.length > 128) {
      return res
        .status(400)
        .json({ message: 'Password must be 128 characters or fewer.' });
    }
    if (!['student', 'professor'].includes(role)) {
      return res
        .status(400)
        .json({ message: 'Please choose Student or Professor.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
    });

    const token = createAuthToken(user);
    return res.status(201).json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    // Explicitly select password because the User schema hides it by default
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = createAuthToken(user);
    return res.json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  res.json({ user: req.user.toJSON() });
}

const SEASON_ORDER = {
  winter: 1,
  spring: 2,
  summer: 3,
  fall: 4,
  autumn: 4,
};

function semesterSortKey(semester) {
  const match = String(semester || '')
    .trim()
    .match(/^(winter|spring|summer|fall|autumn)\s+(\d{4})$/i);
  if (!match) return null;
  return Number(match[2]) * 10 + (SEASON_ORDER[match[1].toLowerCase()] || 0);
}

export async function getAvailableSemesters(_req, res, next) {
  try {
    const rawSemesters = await Course.distinct('semester');
    const semesters = [...rawSemesters].filter(Boolean).sort((a, b) => {
      const keyA = semesterSortKey(a);
      const keyB = semesterSortKey(b);
      if (keyA !== null && keyB !== null) return keyB - keyA;
      if (keyA !== null) return -1;
      if (keyB !== null) return 1;
      return b.localeCompare(a);
    });
    res.json({ semesters });
  } catch (error) {
    next(error);
  }
}

export async function setStudentSemester(req, res, next) {
  try {
    if (req.user.semester) {
      return res.status(409).json({
        message: 'Your semester has already been selected and cannot be changed.',
      });
    }

    const { semester } = req.body;
    const trimmedSemester = typeof semester === 'string' ? semester.trim() : '';
    if (!trimmedSemester) {
      return res.status(400).json({ message: 'Please select a semester.' });
    }

    const availableSemesters = await Course.distinct('semester');
    if (!availableSemesters.includes(trimmedSemester)) {
      return res.status(400).json({
        message: 'Selected semester is not available.',
      });
    }

    req.user.semester = trimmedSemester;
    await req.user.save();

    // Enroll the student in default courses for their chosen semester
    await Course.updateMany(
      { isDefault: true, semester: trimmedSemester },
      { $addToSet: { enrolledStudentIds: req.user._id } }
    );

    return res.json({ user: req.user.toJSON() });
  } catch (error) {
    next(error);
  }
}
