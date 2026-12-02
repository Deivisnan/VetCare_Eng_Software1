import { Router } from 'express';
import { financialController } from '../controllers/financial.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/config', financialController.getClinicConfig);

router.use(authenticate);
router.get('/payments', authorize('admin', 'recepcionista'), financialController.getPayments);
router.post('/payments', authorize('admin', 'recepcionista'), financialController.createPayment);
router.put('/payments/:id', authorize('admin', 'recepcionista'), financialController.updatePayment);

router.get('/notifications', financialController.getNotifications);
router.post('/notifications', financialController.createNotification);

router.get('/reports/summary', authorize('admin'), financialController.getReportsSummary);

export const clinicRoutes = router;
