import express from 'express';
import {
  createAssignment,
  getCourseAssignments,
} from '../controllers/assignmentController.js';
import {
  createCourse,
  getCourseById,
  getCourses,
} from '../controllers/courseController.js';
import {
  createGroup,
  getCourseGroups,
} from '../controllers/groupController.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', getCourses);
router.post('/', requireRole('professor'), createCourse);
router.get('/:courseId', getCourseById);

router.get('/:courseId/assignments', getCourseAssignments);
router.post(
  '/:courseId/assignments',
  requireRole('professor'),
  createAssignment
);

router.get('/:courseId/groups', getCourseGroups);
router.post('/:courseId/groups', requireRole('student'), createGroup);

export default router;
