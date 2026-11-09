import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';

export class AuthController {
  login = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { email } = req.body;
      const user = authService.login(email);
      res.status(200).json({
        success: true,
        message: 'Login efetuado com sucesso (REQ 02).',
        data: {
          user,
          token: `mock-jwt-token-for-${user.id}`
        }
      });
    } catch (err) {
      next(err);
    }
  };

  requestPasswordReset = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { email } = req.body;
      const result = authService.requestPasswordReset(email);
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  };

  getUsers = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const users = authService.getUsers();
      res.status(200).json({
        success: true,
        count: users.length,
        data: users
      });
    } catch (err) {
      next(err);
    }
  };
}

export const authController = new AuthController();

