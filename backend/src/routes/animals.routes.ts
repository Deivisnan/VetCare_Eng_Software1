import { Router } from 'express';
import { animalsController } from '../controllers/animals.controller.js';

const router = Router();

router.get('/', animalsController.getAll);
router.get('/:id', animalsController.getById);
router.post('/', animalsController.create);
router.put('/:id', animalsController.update);
router.delete('/:id', animalsController.delete);

export const animalsRoutes = router;

