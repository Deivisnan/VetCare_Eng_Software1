import { Request, Response, NextFunction } from 'express';
import { tutorsService } from '../services/tutors.service.js';

export class TutorsController {
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const search = req.query.search as string | undefined;
      const tutors = await tutorsService.getAll(search);
      res.status(200).json({ success: true, count: tutors.length, data: tutors });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tutor = await tutorsService.getById(req.params.id);
      res.status(200).json({ success: true, data: tutor });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const newTutor = await tutorsService.create(req.body);
      res.status(201).json({ success: true, message: 'Tutor cadastrado com sucesso.', data: newTutor });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await tutorsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Tutor atualizado com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await tutorsService.delete(req.params.id);
      res.status(200).json({ success: true, message: 'Tutor removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const tutorsController = new TutorsController();
