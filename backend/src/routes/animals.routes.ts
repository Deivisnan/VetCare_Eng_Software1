import { Router } from 'express';
import { animalsController } from '../controllers/animals.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', animalsController.getAll);
router.get('/:id', animalsController.getById);
router.post('/', authorize('admin', 'recepcionista', 'veterinario'), animalsController.create);
router.put('/:id', authorize('admin', 'recepcionista', 'veterinario'), animalsController.update);
router.delete('/:id', authorize('admin', 'recepcionista'), animalsController.delete);

export const animalsRoutes = router;
