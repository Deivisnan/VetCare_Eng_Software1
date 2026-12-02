import { Router } from 'express';
import { tutorsController } from '../controllers/tutors.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', tutorsController.getAll);
router.get('/:id', tutorsController.getById);
router.post('/', authorize('admin', 'recepcionista', 'veterinario'), tutorsController.create);
router.put('/:id', authorize('admin', 'recepcionista', 'veterinario'), tutorsController.update);
router.delete('/:id', authorize('admin', 'recepcionista'), tutorsController.delete);

export const tutorsRoutes = router;
