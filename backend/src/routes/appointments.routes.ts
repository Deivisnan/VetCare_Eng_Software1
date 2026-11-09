import { Router } from 'express';
import { appointmentsController } from '../controllers/appointments.controller.js';

const router = Router();

router.get('/', appointmentsController.getAll);
router.get('/:id', appointmentsController.getById);
router.post('/', appointmentsController.create);
router.put('/:id', appointmentsController.update);
router.post('/:id/cancel', appointmentsController.cancel); // REQ 08
router.delete('/:id', appointmentsController.delete);

export const appointmentsRoutes = router;

