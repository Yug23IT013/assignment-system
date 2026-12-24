import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Group } from '../models/Group.js';
import { Submission } from '../models/Submission.js';

export async function acknowledgeAssignment(req, res, next) {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    const course = await Course.findById(assignment.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const isEnrolled = course.enrolledStudentIds.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isEnrolled) {
      return res
        .status(403)
        .json({ message: 'You are not enrolled in this course.' });
    }

    if (assignment.submissionType === 'group') {
      const group = await Group.findOne({
        courseId: assignment.courseId,
        memberIds: req.user._id,
      });

      if (!group) {
        return res.status(400).json({
          message:
            'You are not part of any group. Create or join one to submit this assignment.',
        });
      }

      if (group.leaderId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: 'Only the group leader can acknowledge this assignment.',
        });
      }

      const existingGroupSub = await Submission.findOne({
        assignmentId: assignment._id,
        groupId: group._id,
      });
      if (existingGroupSub) {
        return res
          .status(409)
          .json({ message: 'Your group has already acknowledged this assignment.' });
      }

      const submission = await Submission.create({
        assignmentId: assignment._id,
        courseId: assignment.courseId,
        studentId: null,
        groupId: group._id,
        submittedBy: req.user._id,
        submittedAt: new Date(),
      });

      const populated = await Submission.findById(submission._id).populate(
        'submittedBy',
        'name email'
      );

      return res.status(201).json({
        isLate: new Date(populated.submittedAt) > new Date(assignment.deadline),
        submission: {
          _id: populated._id,
          submittedAt: populated.submittedAt,
          submittedBy: populated.submittedBy,
        },
      });
    }

    // Individual acknowledgement
    const existingSub = await Submission.findOne({
      assignmentId: assignment._id,
      studentId: req.user._id,
    });
    if (existingSub) {
      return res
        .status(409)
        .json({ message: 'You have already acknowledged this assignment.' });
    }

    const submission = await Submission.create({
      assignmentId: assignment._id,
      courseId: assignment.courseId,
      studentId: req.user._id,
      groupId: null,
      submittedBy: req.user._id,
      submittedAt: new Date(),
    });

    const populated = await Submission.findById(submission._id).populate(
      'submittedBy',
      'name email'
    );

    return res.status(201).json({
      isLate: new Date(populated.submittedAt) > new Date(assignment.deadline),
      submission: {
        _id: populated._id,
        submittedAt: populated.submittedAt,
        submittedBy: populated.submittedBy,
      },
    });
  } catch (error) {
    next(error);
  }
}
