import { Request, Response, NextFunction } from 'express';
import { animalsService } from '../services/animals.service.js';

export class AnimalsController {
  getAll = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const tutorId = req.query.tutorId as string | undefined;
      const search = req.query.search as string | undefined;
      const animals = animalsService.getAll(tutorId, search);
      res.status(200).json({ success: true, count: animals.length, data: animals });
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const animal = animalsService.getById(req.params.id);
      if (!animal) {
        res.status(404).json({ success: false, message: 'Animal não encontrado.' });
        return;
      }
      res.status(200).json({ success: true, data: animal });
    } catch (err) {
      next(err);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const newAnimal = animalsService.create(req.body);
      res.status(201).json({ success: true, message: 'Animal cadastrado com sucesso.', data: newAnimal });
    } catch (err) {
      next(err);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const updated = animalsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Animal atualizado com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  delete = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const deleted = animalsService.delete(req.params.id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Animal não encontrado para exclusão.' });
        return;
      }
      res.status(200).json({ success: true, message: 'Animal removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const animalsController = new AnimalsController();

