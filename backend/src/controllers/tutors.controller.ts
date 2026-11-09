import { Request, Response, NextFunction } from 'express';
import { tutorsService } from '../services/tutors.service.js';

export class TutorsController {
  getAll = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const search = req.query.search as string | undefined;
      const tutors = tutorsService.getAll(search);
      res.status(200).json({ success: true, count: tutors.length, data: tutors });
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const tutor = tutorsService.getById(req.params.id);
      if (!tutor) {
        res.status(404).json({ success: false, message: 'Tutor não encontrado.' });
        return;
      }
      res.status(200).json({ success: true, data: tutor });
    } catch (err) {
      next(err);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const newTutor = tutorsService.create(req.body);
      res.status(201).json({ success: true, message: 'Tutor cadastrado com sucesso.', data: newTutor });
    } catch (err) {
      next(err);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const updated = tutorsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Tutor atualizado com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  delete = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const deleted = tutorsService.delete(req.params.id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Tutor não encontrado para exclusão.' });
        return;
      }
      res.status(200).json({ success: true, message: 'Tutor removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const tutorsController = new TutorsController();

