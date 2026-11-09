import { Request, Response, NextFunction } from 'express';
import { appointmentsService } from '../services/appointments.service.js';
import { AppointmentStatus } from '../types/index.js';

export class AppointmentsController {
  getAll = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const filters = {
        date: req.query.date as string | undefined,
        vetId: req.query.vetId as string | undefined,
        status: req.query.status as AppointmentStatus | undefined
      };
      const appointments = appointmentsService.getAll(filters);
      res.status(200).json({ success: true, count: appointments.length, data: appointments });
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const appointment = appointmentsService.getById(req.params.id);
      if (!appointment) {
        res.status(404).json({ success: false, message: 'Consulta não encontrada.' });
        return;
      }
      res.status(200).json({ success: true, data: appointment });
    } catch (err) {
      next(err);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const newAppointment = appointmentsService.create(req.body);
      res.status(201).json({ success: true, message: 'Consulta agendada com sucesso (REQ 07).', data: newAppointment });
    } catch (err) {
      next(err);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const updated = appointmentsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Consulta atualizada com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  // REQ 08: Cancelar consulta com justificativa obrigatória
  cancel = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { reason } = req.body;
      const cancelled = appointmentsService.cancel(req.params.id, reason);
      res.status(200).json({ 
        success: true, 
        message: 'Consulta cancelada com sucesso com registro de justificativa (REQ 08).', 
        data: cancelled 
      });
    } catch (err) {
      next(err);
    }
  };

  delete = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const deleted = appointmentsService.delete(req.params.id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Consulta não encontrada para exclusão.' });
        return;
      }
      res.status(200).json({ success: true, message: 'Consulta removida com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const appointmentsController = new AppointmentsController();

