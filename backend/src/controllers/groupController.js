import { Course } from '../models/Course.js';
import { Group } from '../models/Group.js';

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

    res.json({
      groups: groups.map((group) => ({
        _id: group._id,
        courseId: group.courseId,
        name: group.name,
        leader: group.leaderId,
        members: group.memberIds,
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

    const group = await Group.create({
      courseId,
      name: name.trim(),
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
