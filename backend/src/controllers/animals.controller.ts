import { Request, Response, NextFunction } from 'express';
import { animalsService } from '../services/animals.service.js';

export class AnimalsController {
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tutorId = req.query.tutorId as string | undefined;
      const search = req.query.search as string | undefined;
      const animals = await animalsService.getAll(tutorId, search);
      res.status(200).json({ success: true, count: animals.length, data: animals });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const animal = await animalsService.getById(req.params.id);
      res.status(200).json({ success: true, data: animal });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const newAnimal = await animalsService.create(req.body);
      res.status(201).json({ success: true, message: 'Paciente cadastrado com sucesso.', data: newAnimal });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await animalsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Paciente atualizado com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await animalsService.delete(req.params.id);
      res.status(200).json({ success: true, message: 'Paciente removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const animalsController = new AnimalsController();
