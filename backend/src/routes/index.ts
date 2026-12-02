import { Router } from 'express';
import { checkDatabaseHealth } from '../database/pool.js';
import { authRoutes } from './auth.routes.js';
import { usersRoutes } from './users.routes.js';
import { tutorsRoutes } from './tutors.routes.js';
import { animalsRoutes } from './animals.routes.js';
import { vetsRoutes } from './vets.routes.js';
import { appointmentsRoutes } from './appointments.routes.js';
import { clinicalRoutes } from './clinical.routes.js';
import { clinicRoutes } from './clinic.routes.js';

const router = Router();

router.get('/health', async (_req, res) => {
  const db = await checkDatabaseHealth();
  const statusCode = db.ok ? 200 : 503;

  res.status(statusCode).json({
    status: db.ok ? 'online' : 'degraded',
    timestamp: new Date().toISOString(),
    service: 'VetCare API RESTful',
    version: '2.0.0',
    database: {
      engine: 'PostgreSQL',
      connected: db.ok,
      latencyMs: db.latencyMs,
      ...(db.error ? { error: db.error } : {}),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/tutors', tutorsRoutes);
router.use('/animals', animalsRoutes);
router.use('/vets', vetsRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/clinical', clinicalRoutes);
router.use('/clinic', clinicRoutes);

export const apiRoutes = router;
