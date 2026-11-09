import { Router } from 'express';
import { authRoutes } from './auth.routes.js';
import { tutorsRoutes } from './tutors.routes.js';
import { animalsRoutes } from './animals.routes.js';
import { vetsRoutes } from './vets.routes.js';
import { appointmentsRoutes } from './appointments.routes.js';
import { clinicRoutes } from './clinic.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'VetCare API RESTful',
    version: '1.0.0'
  });
});

router.use('/auth', authRoutes);
router.use('/tutors', tutorsRoutes);
router.use('/animals', animalsRoutes);
router.use('/vets', vetsRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/clinic', clinicRoutes);

export const apiRoutes = router;

