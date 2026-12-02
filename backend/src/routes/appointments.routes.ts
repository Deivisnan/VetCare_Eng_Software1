import { Router } from 'express';
import { appointmentsController } from '../controllers/appointments.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', appointmentsController.getAll);
router.get('/:id', appointmentsController.getById);
router.post('/', appointmentsController.create);
router.put('/:id', appointmentsController.update);
router.post('/:id/cancel', appointmentsController.cancel);
router.delete('/:id', appointmentsController.delete);

export const appointmentsRoutes = router;
