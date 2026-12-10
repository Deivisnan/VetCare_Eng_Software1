import { Router } from 'express';
import { usersController } from '../controllers/users.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('admin'), usersController.getAll);
router.post('/', authorize('admin'), usersController.create);
router.put('/:id', authorize('admin'), usersController.update);
router.delete('/:id', authorize('admin'), usersController.delete);

export const usersRoutes = router;

