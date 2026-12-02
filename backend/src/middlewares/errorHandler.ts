import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError.js';

interface PgError extends Error {
  code?: string;
  detail?: string;
  constraint?: string;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      details: err.details,
    });
    return;
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: firstIssue?.message || 'Dados inválidos enviados na requisição.',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }

  const pgErr = err as PgError;
  if (pgErr.code === '23505') {
    res.status(409).json({
      success: false,
      code: 'UNIQUE_VIOLATION',
      message: 'Já existe um registro cadastrado com este dado único (e-mail, CPF, CRMV ou recibo).',
    });
    return;
  }

  if (pgErr.code === '23503') {
    res.status(409).json({
      success: false,
      code: 'FOREIGN_KEY_VIOLATION',
      message: 'Não é possível completar a operação pois existem registros vinculados a este item.',
    });
    return;
  }

  if (pgErr.code === '23514') {
    res.status(400).json({
      success: false,
      code: 'CHECK_VIOLATION',
      message: 'Um ou mais valores informados não atendem às regras do sistema.',
    });
    return;
  }

  if (pgErr.code === 'ECONNREFUSED' || pgErr.code === '57P01' || pgErr.code === '08006') {
    res.status(503).json({
      success: false,
      code: 'DATABASE_UNAVAILABLE',
      message: 'Serviço de banco de dados temporariamente indisponível. Tente novamente em instantes.',
    });
    return;
  }

  console.error('[Unhandled API Error]', err);
  res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Ocorreu um erro interno inesperado no servidor.',
  });
}
