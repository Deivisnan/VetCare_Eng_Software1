import { Request, Response, NextFunction } from 'express';
import { appointmentsService } from '../services/appointments.service.js';
import { AppointmentStatus } from '../types/index.js';

export class AppointmentsController {
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = {
        date: req.query.date as string | undefined,
        vetId: req.query.vetId as string | undefined,
        status: req.query.status as AppointmentStatus | undefined,
      };
      const appointments = await appointmentsService.getAll(filters);
      res.status(200).json({ success: true, count: appointments.length, data: appointments });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointment = await appointmentsService.getById(req.params.id);
      res.status(200).json({ success: true, data: appointment });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const newAppointment = await appointmentsService.create(req.body);
      res.status(201).json({ success: true, message: 'Consulta agendada com sucesso.', data: newAppointment });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await appointmentsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Consulta atualizada com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cancelled = await appointmentsService.cancel(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Consulta cancelada com justificativa registrada.',
        data: cancelled,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await appointmentsService.delete(req.params.id);
      res.status(200).json({ success: true, message: 'Consulta removida com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const appointmentsController = new AppointmentsController();
