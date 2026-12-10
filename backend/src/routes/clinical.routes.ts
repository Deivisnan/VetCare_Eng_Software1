import { Router } from 'express';
import { clinicalController } from '../controllers/clinical.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

// Prontuários e Atendimento Clínico
router.get('/records', clinicalController.getRecords);
router.post('/records', authorize('admin', 'veterinario'), clinicalController.createRecord);
router.post('/finalize-attendance', authorize('admin', 'veterinario'), clinicalController.finalizeAttendance);

// Vacinação
router.get('/vaccinations', clinicalController.getVaccinations);
router.post('/vaccinations', authorize('admin', 'veterinario'), clinicalController.createVaccination);
router.put('/vaccinations/:id', authorize('admin', 'veterinario'), clinicalController.updateVaccination);
router.delete('/vaccinations/:id', authorize('admin', 'veterinario'), clinicalController.deleteVaccination);

// Prescrições Médicas
router.get('/prescriptions', clinicalController.getPrescriptions);
router.post('/prescriptions', authorize('admin', 'veterinario'), clinicalController.createPrescription);
router.delete('/prescriptions/:id', authorize('admin', 'veterinario'), clinicalController.deletePrescription);

export const clinicalRoutes = router;

