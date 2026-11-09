import { Request, Response, NextFunction } from 'express';
import { vetsService } from '../services/vets.service.js';

export class VetsController {
  getAll = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const vets = vetsService.getAll();
      res.status(200).json({ success: true, count: vets.length, data: vets });
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const vet = vetsService.getById(req.params.id);
      if (!vet) {
        res.status(404).json({ success: false, message: 'Veterinário não encontrado.' });
        return;
      }
      res.status(200).json({ success: true, data: vet });
    } catch (err) {
      next(err);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const newVet = vetsService.create(req.body);
      res.status(201).json({ success: true, message: 'Veterinário cadastrado com sucesso.', data: newVet });
    } catch (err) {
      next(err);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const updated = vetsService.update(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Veterinário atualizado com sucesso.', data: updated });
    } catch (err) {
      next(err);
    }
  };

  delete = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const deleted = vetsService.delete(req.params.id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Veterinário não encontrado para exclusão.' });
        return;
      }
      res.status(200).json({ success: true, message: 'Veterinário removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const vetsController = new VetsController();

