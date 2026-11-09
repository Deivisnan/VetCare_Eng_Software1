import { Router } from 'express';
import { clinicController } from '../controllers/clinic.controller.js';

const router = Router();

router.get('/config', clinicController.getConfig);

export const clinicRoutes = router;

