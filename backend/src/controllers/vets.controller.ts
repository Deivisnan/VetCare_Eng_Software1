import { Request, Response, NextFunction } from 'express';
import { vetsService } from '../services/vets.service.js';

export class VetsController {
  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vets = await vetsService.getAll();
      res.status(200).json({ success: true, count: vets.length, data: vets });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vet = await vetsService.getById(req.params.id);
      res.status(200).json({ success: true, data: vet });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const newVet = await vetsService.create(req.body);
      res.status(201).json({ success: true, message: 'Veterinário cadastrado com sucesso.', data: newVet });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await vetsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Veterinário atualizado com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await vetsService.delete(req.params.id);
      res.status(200).json({ success: true, message: 'Veterinário removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const vetsController = new VetsController();
