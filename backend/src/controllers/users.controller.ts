import { Request, Response, NextFunction } from 'express';
import { usersService } from '../services/users.service.js';

export class UsersController {
  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await usersService.getAll();
      res.status(200).json({ success: true, count: users.length, data: users });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await usersService.create(req.body);
      res.status(201).json({ success: true, message: 'Usuário cadastrado com sucesso.', data: user });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await usersService.update(req.params.id, req.body, req.user!.id);
      res.status(200).json({ success: true, message: 'Usuário atualizado com sucesso.', data: user });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await usersService.delete(req.params.id, req.user!.id);
      res.status(200).json({ success: true, message: 'Usuário removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const usersController = new UsersController();

