import { Router } from 'express';
import { tutorsController } from '../controllers/tutors.controller.js';

const router = Router();

router.get('/', tutorsController.getAll);
router.get('/:id', tutorsController.getById);
router.post('/', tutorsController.create);
router.put('/:id', tutorsController.update);
router.delete('/:id', tutorsController.delete);

export const tutorsRoutes = router;

