import { Request, Response, NextFunction } from 'express';
import { dataRepository } from '../repositories/data.repository.js';

export class ClinicController {
  getConfig = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const config = dataRepository.getClinicConfig();
      res.status(200).json({ success: true, data: config });
    } catch (err) {
      next(err);
    }
  };
}

export const clinicController = new ClinicController();

