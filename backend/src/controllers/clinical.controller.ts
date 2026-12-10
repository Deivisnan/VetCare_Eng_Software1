import { Request, Response, NextFunction } from 'express';
import { clinicalService } from '../services/clinical.service.js';

export class ClinicalController {
  getRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const animalId = req.query.animalId as string | undefined;
      const records = await clinicalService.getRecords(animalId);
      res.status(200).json({ success: true, count: records.length, data: records });
    } catch (err) {
      next(err);
    }
  };

  createRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const record = await clinicalService.createRecord(req.body);
      res.status(201).json({ success: true, message: 'Registro clínico salvo no prontuário.', data: record });
    } catch (err) {
      next(err);
    }
  };

  finalizeAttendance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await clinicalService.finalizeAttendance(req.body);
      res.status(201).json({
        success: true,
        message: 'Atendimento finalizado e prontuário registrado com sucesso.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  getVaccinations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const animalId = req.query.animalId as string | undefined;
      const list = await clinicalService.getVaccinations(animalId);
      res.status(200).json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  };

  createVaccination = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vac = await clinicalService.createVaccination(req.body);
      res.status(201).json({ success: true, message: 'Aplicação de vacina registrada com sucesso.', data: vac });
    } catch (err) {
      next(err);
    }
  };

  updateVaccination = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vac = await clinicalService.updateVaccination(req.params.id, req.body);
      res.status(200).json({ success: true, message: 'Registro vacinal atualizado.', data: vac });
    } catch (err) {
      next(err);
    }
  };

  deleteVaccination = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await clinicalService.deleteVaccination(req.params.id);
      res.status(200).json({ success: true, message: 'Registro vacinal removido.' });
    } catch (err) {
      next(err);
    }
  };

  getPrescriptions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const animalId = req.query.animalId as string | undefined;
      const list = await clinicalService.getPrescriptions(animalId);
      res.status(200).json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  };

  createPrescription = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const presc = await clinicalService.createPrescription(req.body);
      res.status(201).json({ success: true, message: 'Prescrição médica emitida com sucesso.', data: presc });
    } catch (err) {
      next(err);
    }
  };

  deletePrescription = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await clinicalService.deletePrescription(req.params.id);
      res.status(200).json({ success: true, message: 'Prescrição removida com sucesso.' });
    } catch (err) {
      next(err);
    }
  };
}

export const clinicalController = new ClinicalController();

