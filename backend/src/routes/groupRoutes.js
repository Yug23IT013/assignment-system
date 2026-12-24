import express from 'express';
import { joinGroup } from '../controllers/groupController.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

router.post('/:groupId/join', requireRole('student'), joinGroup);

export default router;
