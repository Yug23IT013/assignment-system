import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Group } from '../models/Group.js';
import { Submission } from '../models/Submission.js';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateAssignmentPayload({
  title,
  description,
  deadline,
  oneDriveLink,
  submissionType,
}) {
  if (!title || title.trim().length < 2) {
    return 'Assignment title must be at least 2 characters.';
  }
  if (title.trim().length > 120) {
    return 'Assignment title must be 120 characters or fewer.';
  }
  if (!description || description.trim().length < 5) {
    return 'Description must be at least 5 characters.';
  }
  if (description.trim().length > 2000) {
    return 'Description must be 2000 characters or fewer.';
  }
  if (!deadline || Number.isNaN(new Date(deadline).getTime())) {
    return 'Please provide a valid deadline date and time.';
  }
  if (!oneDriveLink || !isValidHttpUrl(oneDriveLink)) {
    return 'Please provide a valid OneDrive link starting with https:// or http://.';
  }
  if (!['individual', 'group'].includes(submissionType)) {
    return 'Submission type must be Individual or Group.';
  }
  return null;
}

export async function getCourseAssignments(req, res, next) {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const isOwner =
      req.user.role === 'professor' &&
      course.professorId.toString() === req.user._id.toString();
    const isEnrolled =
      req.user.role === 'student' &&
      course.enrolledStudentIds.some(
        (id) => id.toString() === req.user._id.toString()
      );

    if (!isOwner && !isEnrolled) {
      return res.status(403).json({ message: 'You do not have access to this course.' });
    }

    const [assignments, groups, submissions] = await Promise.all([
      Assignment.find({ courseId }).sort({ deadline: 1 }),
      Group.find({ courseId }),
      Submission.find({ courseId }).populate('submittedBy', 'name email'),
    ]);

    const now = new Date();

    if (isOwner) {
      const enrolledIds = new Set(
        course.enrolledStudentIds.map((id) => id.toString())
      );
      const groupIds = new Set(groups.map((g) => g._id.toString()));

      const items = assignments.map((assignment) => {
        const assignmentSubs = submissions.filter(
          (sub) => sub.assignmentId.toString() === assignment._id.toString()
        );
        const totalCount =
          assignment.submissionType === 'group'
            ? groupIds.size
            : enrolledIds.size;
        const submittedCount =
          assignment.submissionType === 'group'
            ? assignmentSubs.filter(
                (sub) => sub.groupId && groupIds.has(sub.groupId.toString())
              ).length
            : assignmentSubs.filter(
                (sub) =>
                  sub.studentId && enrolledIds.has(sub.studentId.toString())
              ).length;

        let status = 'pending';
        if (totalCount > 0 && submittedCount >= totalCount) {
          status = 'submitted';
        } else if (new Date(assignment.deadline) < now) {
          status = 'overdue';
        }

        return {
          ...assignment.toJSON(),
          submittedCount,
          totalCount,
          status,
        };
      });

      return res.json({ assignments: items });
    }

    // Student view
    const myGroup = groups.find((group) =>
      group.memberIds.some(
        (memberId) => memberId.toString() === req.user._id.toString()
      )
    );

    const items = assignments.map((assignment) => {
      let submission = null;

      if (assignment.submissionType === 'group') {
        if (myGroup) {
          submission = submissions.find(
            (sub) =>
              sub.assignmentId.toString() === assignment._id.toString() &&
              sub.groupId &&
              sub.groupId.toString() === myGroup._id.toString()
          );
        }
      } else {
        submission = submissions.find(
          (sub) =>
            sub.assignmentId.toString() === assignment._id.toString() &&
            sub.studentId &&
            sub.studentId.toString() === req.user._id.toString()
        );
      }

      let status = 'pending';
      let isLate = false;
      if (submission) {
        status = 'submitted';
        isLate = new Date(submission.submittedAt) > new Date(assignment.deadline);
      } else if (new Date(assignment.deadline) < now) {
        status = 'overdue';
      }

      return {
        ...assignment.toJSON(),
        status,
        isLate,
        submission: submission
          ? {
              _id: submission._id,
              submittedAt: submission.submittedAt,
              submittedBy: submission.submittedBy,
            }
          : null,
      };
    });

    return res.json({
      assignments: items,
      myGroup: myGroup
        ? {
            _id: myGroup._id,
            name: myGroup.name,
            leaderId: myGroup.leaderId,
            isLeader: myGroup.leaderId.toString() === req.user._id.toString(),
          }
        : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAssignment(req, res, next) {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    if (course.professorId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You can only create assignments in your own courses.' });
    }

    const validationError = validateAssignmentPayload(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const assignment = await Assignment.create({
      courseId: course._id,
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      deadline: new Date(req.body.deadline),
      oneDriveLink: req.body.oneDriveLink.trim(),
      submissionType: req.body.submissionType,
      createdBy: req.user._id,
    });

    res.status(201).json({ assignment: assignment.toJSON() });
  } catch (error) {
    next(error);
  }
}

export async function getAssignmentById(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    const course = await Course.findById(assignment.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const isOwner =
      req.user.role === 'professor' &&
      course.professorId.toString() === req.user._id.toString();
    const isEnrolled =
      req.user.role === 'student' &&
      course.enrolledStudentIds.some(
        (id) => id.toString() === req.user._id.toString()
      );

    if (!isOwner && !isEnrolled) {
      return res
        .status(403)
        .json({ message: 'You do not have access to this assignment.' });
    }

    res.json({ assignment: assignment.toJSON() });
  } catch (error) {
    next(error);
  }
}

export async function updateAssignment(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You can only edit your own assignments.' });
    }

    const validationError = validateAssignmentPayload(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const typeChanged = assignment.submissionType !== req.body.submissionType;

    assignment.title = req.body.title.trim();
    assignment.description = req.body.description.trim();
    assignment.deadline = new Date(req.body.deadline);
    assignment.oneDriveLink = req.body.oneDriveLink.trim();
    assignment.submissionType = req.body.submissionType;
    await assignment.save();

    // Clear mismatched submissions if switching between individual and group
    if (typeChanged) {
      await Submission.deleteMany({ assignmentId: assignment._id });
    }

    res.json({ assignment: assignment.toJSON() });
  } catch (error) {
    next(error);
  }
}

export async function deleteAssignment(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You can only delete your own assignments.' });
    }

    await Promise.all([
      Assignment.deleteOne({ _id: assignment._id }),
      Submission.deleteMany({ assignmentId: assignment._id }),
    ]);

    res.json({ message: 'Assignment deleted.' });
  } catch (error) {
    next(error);
  }
}

export async function getAssignmentTracking(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You can only view tracking for your own assignments.' });
    }

    const course = await Course.findById(assignment.courseId).populate(
      'enrolledStudentIds',
      'name email'
    );
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const submissions = await Submission.find({
      assignmentId: assignment._id,
    }).populate('submittedBy', 'name email');

    const isOverdue = new Date(assignment.deadline) < new Date();

    if (assignment.submissionType === 'group') {
      const groups = await Group.find({ courseId: course._id })
        .populate('leaderId', 'name email')
        .populate('memberIds', 'name email')
        .sort({ name: 1 });

      const submitted = [];
      const pending = [];
      const groupedStudentIds = new Set();

      for (const group of groups) {
        for (const member of group.memberIds) {
          groupedStudentIds.add(member._id.toString());
        }

        const sub = submissions.find(
          (item) => item.groupId && item.groupId.toString() === group._id.toString()
        );

        const isLate = sub
          ? new Date(sub.submittedAt) > new Date(assignment.deadline)
          : false;

        const row = {
          _id: group._id,
          name: group.name,
          leader: group.leaderId,
          members: group.memberIds,
          submittedAt: sub ? sub.submittedAt : null,
          acknowledgedBy: sub ? sub.submittedBy : null,
          isLate,
          status: sub ? 'submitted' : isOverdue ? 'overdue' : 'pending',
        };

        if (sub) {
          submitted.push(row);
        } else {
          pending.push(row);
        }
      }

      const ungroupedStudents = course.enrolledStudentIds.filter(
        (student) => !groupedStudentIds.has(student._id.toString())
      );

      return res.json({
        assignment: assignment.toJSON(),
        course: {
          _id: course._id,
          code: course.code,
          title: course.title,
          semester: course.semester,
        },
        submissionType: 'group',
        totalCount: groups.length,
        submittedCount: submitted.length,
        pendingCount: pending.length,
        submitted,
        pending,
        ungroupedStudents,
      });
    }

    // Individual student tracking
    const submitted = [];
    const pending = [];

    const sortedStudents = [...course.enrolledStudentIds].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    for (const student of sortedStudents) {
      const sub = submissions.find(
        (item) =>
          item.studentId && item.studentId.toString() === student._id.toString()
      );

      const isLate = sub
        ? new Date(sub.submittedAt) > new Date(assignment.deadline)
        : false;

      const row = {
        _id: student._id,
        name: student.name,
        email: student.email,
        submittedAt: sub ? sub.submittedAt : null,
        acknowledgedBy: sub ? sub.submittedBy : null,
        isLate,
        status: sub ? 'submitted' : isOverdue ? 'overdue' : 'pending',
      };

      if (sub) {
        submitted.push(row);
      } else {
        pending.push(row);
      }
    }

    return res.json({
      assignment: assignment.toJSON(),
      course: {
        _id: course._id,
        code: course.code,
        title: course.title,
        semester: course.semester,
      },
      submissionType: 'individual',
      totalCount: sortedStudents.length,
      submittedCount: submitted.length,
      pendingCount: pending.length,
      submitted,
      pending,
      ungroupedStudents: [],
    });
  } catch (error) {
    next(error);
  }
}
