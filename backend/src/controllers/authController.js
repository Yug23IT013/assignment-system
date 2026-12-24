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
    if (!password || password.length < 8) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 8 characters.' });
    }
    if (password.length > 128) {
      return res
        .status(400)
        .json({ message: 'Password must be 128 characters or fewer.' });
    }
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      return res.status(400).json({
        message:
          'Password must include uppercase, lowercase, a number, and a special character.',
      });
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

const VALID_SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export async function getAvailableSemesters(_req, res) {
  res.json({ semesters: VALID_SEMESTERS });
}

export async function setStudentSemester(req, res, next) {
  try {
    if (req.user.semester !== null && req.user.semester !== undefined) {
      return res.status(409).json({
        message: 'Your semester has already been selected and cannot be changed.',
      });
    }

    const parsedSemester = Number(req.body.semester);
    if (!Number.isInteger(parsedSemester) || !VALID_SEMESTERS.includes(parsedSemester)) {
      return res.status(400).json({
        message: 'Please select a valid semester from 1 to 8.',
      });
    }

    req.user.semester = parsedSemester;
    await req.user.save();

    // Enroll the student in default courses for their chosen semester
    await Course.updateMany(
      { isDefault: true, semester: parsedSemester },
      { $addToSet: { enrolledStudentIds: req.user._id } }
    );

    return res.json({ user: req.user.toJSON() });
  } catch (error) {
    next(error);
  }
}
