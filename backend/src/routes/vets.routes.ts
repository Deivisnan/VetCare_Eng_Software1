import { Router } from 'express';
import { vetsController } from '../controllers/vets.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', vetsController.getAll);
router.get('/:id', vetsController.getById);
router.post('/', authorize('admin'), vetsController.create);
router.put('/:id', authorize('admin'), vetsController.update);
router.delete('/:id', authorize('admin'), vetsController.delete);

export const vetsRoutes = router;
