import express from 'express';
import {
  deleteAssignment,
  getAssignmentById,
  getAssignmentTracking,
  updateAssignment,
} from '../controllers/assignmentController.js';
import { acknowledgeAssignment } from '../controllers/submissionController.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/:id', getAssignmentById);
router.put('/:id', requireRole('professor'), updateAssignment);
router.delete('/:id', requireRole('professor'), deleteAssignment);
router.get('/:id/tracking', requireRole('professor'), getAssignmentTracking);
router.post('/:id/acknowledge', requireRole('student'), acknowledgeAssignment);

export default router;
