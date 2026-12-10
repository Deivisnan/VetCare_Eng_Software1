import { Request, Response, NextFunction } from 'express';
import { financialService } from '../services/financial.service.js';
import { financialRepository } from '../repositories/financial.repository.js';

export class FinancialController {
  getPayments = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const list = await financialService.getPayments();
      res.status(200).json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  };

  createPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const pay = await financialService.createPayment(req.body);
      res.status(201).json({ success: true, message: 'Pagamento registrado com sucesso.', data: pay });
    } catch (err) {
      next(err);
    }
  };

  updatePayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const pay = await financialService.updatePayment(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Pagamento atualizado com sucesso.', data: pay });
    } catch (err) {
      next(err);
    }
  };

  getNotifications = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const list = await financialService.getNotifications();
      res.status(200).json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  };

  createNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const notif = await financialService.createNotification(req.body);
      res.status(201).json({ success: true, message: 'Notificação registrada e disparada com sucesso.', data: notif });
    } catch (err) {
      next(err);
    }
  };

  getReportsSummary = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const summary = await financialService.getReportsSummary();
      res.status(200).json({ success: true, data: summary });
    } catch (err) {
      next(err);
    }
  };

  getClinicConfig = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cfg = await financialRepository.getClinicConfig();
      res.status(200).json({ success: true, data: cfg });
    } catch (err) {
      next(err);
    }
  };
}

export const financialController = new FinancialController();

