import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = res.statusCode !== 200 ? res.statusCode : 400;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Erro interno no servidor.',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
}

