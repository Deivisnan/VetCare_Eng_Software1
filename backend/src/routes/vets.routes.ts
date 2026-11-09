import { Router } from 'express';
import { vetsController } from '../controllers/vets.controller.js';

const router = Router();

router.get('/', vetsController.getAll);
router.get('/:id', vetsController.getById);
router.post('/', vetsController.create);
router.put('/:id', vetsController.update);
router.delete('/:id', vetsController.delete);

export const vetsRoutes = router;

