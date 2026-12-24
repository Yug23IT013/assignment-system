import { Course } from '../models/Course.js';
import { Group } from '../models/Group.js';
import { Submission } from '../models/Submission.js';

export async function getCourseGroups(req, res, next) {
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

    const groups = await Group.find({ courseId })
      .populate('leaderId', 'name email')
      .populate('memberIds', 'name email')
      .sort({ name: 1 });

    const groupSubmissions = await Submission.find({
      courseId,
      groupId: { $in: groups.map((group) => group._id) },
    }).select('groupId');
    const submittedGroupIds = new Set(
      groupSubmissions.map((sub) => sub.groupId.toString())
    );

    res.json({
      groups: groups.map((group) => ({
        _id: group._id,
        courseId: group.courseId,
        name: group.name,
        leader: group.leaderId,
        members: group.memberIds,
        hasSubmission: submittedGroupIds.has(group._id.toString()),
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function createGroup(req, res, next) {
  try {
    const { courseId } = req.params;
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      return res
        .status(400)
        .json({ message: 'Group name must be at least 2 characters.' });
    }
    if (name.trim().length > 60) {
      return res
        .status(400)
        .json({ message: 'Group name must be 60 characters or fewer.' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const isEnrolled = course.enrolledStudentIds.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isEnrolled) {
      return res
        .status(403)
        .json({ message: 'You must be enrolled in this course to create a group.' });
    }

    const existingGroup = await Group.findOne({
      courseId,
      memberIds: req.user._id,
    });
    if (existingGroup) {
      return res.status(409).json({
        message: `You are already in "${existingGroup.name}" for this course.`,
      });
    }

    // Enforce case-insensitive unique group names inside the same course
    const trimmedName = name.trim();
    const duplicateName = await Group.findOne({
      courseId,
      name: trimmedName,
    }).collation({ locale: 'en', strength: 2 });
    if (duplicateName) {
      return res.status(409).json({
        message: `A group named "${duplicateName.name}" already exists in this course.`,
      });
    }

    const group = await Group.create({
      courseId,
      name: trimmedName,
      leaderId: req.user._id,
      memberIds: [req.user._id],
    });

    const populated = await Group.findById(group._id)
      .populate('leaderId', 'name email')
      .populate('memberIds', 'name email');

    res.status(201).json({
      group: {
        _id: populated._id,
        courseId: populated.courseId,
        name: populated.name,
        leader: populated.leaderId,
        members: populated.memberIds,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function joinGroup(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    const course = await Course.findById(group.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const isEnrolled = course.enrolledStudentIds.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isEnrolled) {
      return res
        .status(403)
        .json({ message: 'You must be enrolled in this course to join a group.' });
    }

    const existingGroup = await Group.findOne({
      courseId: group.courseId,
      memberIds: req.user._id,
    });
    if (existingGroup) {
      return res.status(409).json({
        message: `You are already in "${existingGroup.name}" for this course.`,
      });
    }

    await Group.updateOne(
      { _id: group._id },
      { $addToSet: { memberIds: req.user._id } }
    );

    const updated = await Group.findById(group._id)
      .populate('leaderId', 'name email')
      .populate('memberIds', 'name email');

    res.json({
      group: {
        _id: updated._id,
        courseId: updated.courseId,
        name: updated.name,
        leader: updated.leaderId,
        members: updated.memberIds,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function leaveGroup(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    const userIdStr = req.user._id.toString();
    const isMember = group.memberIds.some(
      (memberId) => memberId.toString() === userIdStr
    );
    if (!isMember) {
      return res
        .status(403)
        .json({ message: 'You are not a member of this group.' });
    }

    const hasSubmitted = await Submission.exists({ groupId: group._id });
    if (hasSubmitted) {
      return res.status(409).json({
        message:
          'You cannot leave this group because it has already acknowledged an assignment.',
      });
    }

    const remainingMemberIds = group.memberIds.filter(
      (memberId) => memberId.toString() !== userIdStr
    );

    if (remainingMemberIds.length === 0) {
      await Group.deleteOne({ _id: group._id });
      return res.json({
        deleted: true,
        groupId: group._id,
        message: `Left "${group.name}". The empty group was removed.`,
      });
    }

    const wasLeader = group.leaderId.toString() === userIdStr;
    group.memberIds = remainingMemberIds;
    if (wasLeader) {
      group.leaderId = remainingMemberIds[0];
    }
    await group.save();

    const updated = await Group.findById(group._id)
      .populate('leaderId', 'name email')
      .populate('memberIds', 'name email');

    return res.json({
      deleted: false,
      leadershipTransferred: wasLeader,
      group: {
        _id: updated._id,
        courseId: updated.courseId,
        name: updated.name,
        leader: updated.leaderId,
        members: updated.memberIds,
      },
      message: wasLeader
        ? `Left "${group.name}". Leadership transferred to ${updated.leaderId.name}.`
        : `Left "${group.name}".`,
    });
  } catch (error) {
    next(error);
  }
}
