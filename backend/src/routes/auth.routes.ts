import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';

const router = Router();

router.post('/login', authController.login);
router.post('/forgot-password', authController.requestPasswordReset);
router.get('/users', authController.getUsers);

export const authRoutes = router;

