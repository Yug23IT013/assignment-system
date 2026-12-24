import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Group } from '../models/Group.js';
import { Submission } from '../models/Submission.js';
import { User } from '../models/User.js';

function isCourseMember(course, user) {
  if (user.role === 'professor') {
    return course.professorId.toString() === user._id.toString();
  }
  return course.enrolledStudentIds.some(
    (studentId) => studentId.toString() === user._id.toString()
  );
}

export async function getCourses(req, res, next) {
  try {
    if (req.user.role === 'student' && !req.user.semester) {
      return res.json({ courses: [] });
    }

    const query =
      req.user.role === 'professor'
        ? { professorId: req.user._id }
        : { enrolledStudentIds: req.user._id, semester: req.user.semester };

    const courses = await Course.find(query)
      .populate('professorId', 'name email')
      .sort({ createdAt: 1 });

    const courseIds = courses.map((course) => course._id);
    const [assignments, groups, submissions] = await Promise.all([
      Assignment.find({ courseId: { $in: courseIds } }),
      Group.find({ courseId: { $in: courseIds } }),
      Submission.find({ courseId: { $in: courseIds } }),
    ]);

    const now = new Date();

    const enrichedCourses = courses.map((course) => {
      const courseIdStr = course._id.toString();
      const courseAssignments = assignments.filter(
        (item) => item.courseId.toString() === courseIdStr
      );
      const courseGroups = groups.filter(
        (group) => group.courseId.toString() === courseIdStr
      );
      const courseSubmissions = submissions.filter(
        (sub) => sub.courseId.toString() === courseIdStr
      );

      if (req.user.role === 'professor') {
        const enrolledIds = new Set(
          course.enrolledStudentIds.map((id) => id.toString())
        );
        const groupIds = new Set(courseGroups.map((g) => g._id.toString()));

        let overdueCount = 0;
        let expectedTotal = 0;
        let completedTotal = 0;

        for (const assignment of courseAssignments) {
          const assignmentSubs = courseSubmissions.filter(
            (sub) => sub.assignmentId.toString() === assignment._id.toString()
          );
          const total =
            assignment.submissionType === 'group'
              ? groupIds.size
              : enrolledIds.size;
          const submitted =
            assignment.submissionType === 'group'
              ? assignmentSubs.filter(
                  (sub) => sub.groupId && groupIds.has(sub.groupId.toString())
                ).length
              : assignmentSubs.filter(
                  (sub) =>
                    sub.studentId && enrolledIds.has(sub.studentId.toString())
                ).length;

          expectedTotal += total;
          completedTotal += submitted;

          if (new Date(assignment.deadline) < now && (total === 0 || submitted < total)) {
            overdueCount += 1;
          }
        }

        return {
          ...course.toJSON(),
          professor: course.professorId,
          enrolledCount: enrolledIds.size,
          groupCount: courseGroups.length,
          assignmentCount: courseAssignments.length,
          overdueCount,
          completedTotal,
          expectedTotal,
        };
      }

      // Student summary
      const myGroup = courseGroups.find((group) =>
        group.memberIds.some(
          (memberId) => memberId.toString() === req.user._id.toString()
        )
      );

      let submittedCount = 0;
      let overdueCount = 0;

      for (const assignment of courseAssignments) {
        const isSubmitted =
          assignment.submissionType === 'group'
            ? Boolean(
                myGroup &&
                  courseSubmissions.some(
                    (sub) =>
                      sub.assignmentId.toString() === assignment._id.toString() &&
                      sub.groupId &&
                      sub.groupId.toString() === myGroup._id.toString()
                  )
              )
            : courseSubmissions.some(
                (sub) =>
                  sub.assignmentId.toString() === assignment._id.toString() &&
                  sub.studentId &&
                  sub.studentId.toString() === req.user._id.toString()
              );

        if (isSubmitted) {
          submittedCount += 1;
        } else if (new Date(assignment.deadline) < now) {
          overdueCount += 1;
        }
      }

      return {
        ...course.toJSON(),
        professor: course.professorId,
        assignmentCount: courseAssignments.length,
        submittedCount,
        overdueCount,
        myGroup: myGroup
          ? {
              _id: myGroup._id,
              name: myGroup.name,
              leaderId: myGroup.leaderId,
              isLeader: myGroup.leaderId.toString() === req.user._id.toString(),
              memberCount: myGroup.memberIds.length,
            }
          : null,
      };
    });

    res.json({ courses: enrichedCourses });
  } catch (error) {
    next(error);
  }
}

export async function createCourse(req, res, next) {
  try {
    const {
      code,
      title,
      semester,
      description = '',
      accentColor = 'indigo',
      isDefault = true,
      enrollExistingStudents = true,
    } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({ message: 'Course code is required.' });
    }
    if (code.trim().length > 20) {
      return res
        .status(400)
        .json({ message: 'Course code must be 20 characters or fewer.' });
    }
    if (!title || title.trim().length < 2) {
      return res
        .status(400)
        .json({ message: 'Course title must be at least 2 characters.' });
    }
    if (title.trim().length > 100) {
      return res
        .status(400)
        .json({ message: 'Course title must be 100 characters or fewer.' });
    }
    if (!semester || !semester.trim()) {
      return res.status(400).json({ message: 'Semester is required.' });
    }
    if (semester.trim().length > 40) {
      return res
        .status(400)
        .json({ message: 'Semester must be 40 characters or fewer.' });
    }
    if (description.trim().length > 400) {
      return res
        .status(400)
        .json({ message: 'Description must be 400 characters or fewer.' });
    }
    const allowedColors = ['indigo', 'emerald', 'amber', 'sky', 'rose', 'violet'];
    if (!allowedColors.includes(accentColor)) {
      return res.status(400).json({ message: 'Invalid accent color.' });
    }

    const normalizedCode = code.trim().toUpperCase();
    const normalizedSemester = semester.trim();
    const duplicate = await Course.findOne({
      code: normalizedCode,
      semester: normalizedSemester,
    }).collation({ locale: 'en', strength: 2 });
    if (duplicate) {
      return res.status(409).json({
        message: `Course ${normalizedCode} already exists for ${normalizedSemester}.`,
      });
    }

    let enrolledStudentIds = [];
    if (enrollExistingStudents) {
      const students = await User.find({ role: 'student' }).select('_id');
      enrolledStudentIds = students.map((student) => student._id);
    }

    const course = await Course.create({
      code: normalizedCode,
      title: title.trim(),
      semester: normalizedSemester,
      description: description.trim(),
      professorId: req.user._id,
      enrolledStudentIds,
      accentColor,
      isDefault: Boolean(isDefault),
    });

    const populated = await Course.findById(course._id).populate(
      'professorId',
      'name email'
    );

    res.status(201).json({
      course: {
        ...populated.toJSON(),
        professor: populated.professorId,
        enrolledCount: enrolledStudentIds.length,
        groupCount: 0,
        assignmentCount: 0,
        overdueCount: 0,
        completedTotal: 0,
        expectedTotal: 0,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getCourseById(req, res, next) {
  try {
    const course = await Course.findById(req.params.courseId).populate(
      'professorId',
      'name email'
    );
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    if (
      req.user.role === 'professor'
        ? course.professorId._id.toString() !== req.user._id.toString()
        : !isCourseMember(course, req.user) ||
          (req.user.semester && course.semester !== req.user.semester)
    ) {
      return res.status(403).json({ message: 'You do not have access to this course.' });
    }

    res.json({
      course: {
        ...course.toJSON(),
        professor: course.professorId,
        enrolledCount: course.enrolledStudentIds.length,
      },
    });
  } catch (error) {
    next(error);
  }
}
