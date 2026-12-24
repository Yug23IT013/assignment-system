import express from 'express';
import {
  getAvailableSemesters,
  getMe,
  login,
  register,
  setStudentSemester,
} from '../controllers/authController.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.get('/semesters', verifyToken, getAvailableSemesters);
router.patch('/semester', verifyToken, requireRole('student'), setStudentSemester);

export default router;
