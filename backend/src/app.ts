import express from 'express';
import cors from 'cors';
import * as helmetModule from 'helmet';
import { config } from './config/index.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiRoutes } from './routes/index.js';

type HelmetFactory = (options?: { crossOriginResourcePolicy?: { policy: 'same-origin' | 'same-site' | 'cross-origin' } }) => express.RequestHandler;

const helmet: HelmetFactory =
  typeof helmetModule === 'function'
    ? (helmetModule as unknown as HelmetFactory)
    : ((helmetModule as unknown as { default: HelmetFactory }).default);

export function createApp(): express.Application {
  const app = express();

  const allowedOrigins =
    config.corsOrigin === '*'
      ? true
      : config.corsOrigin
          .split(',')
          .map((o) => o.trim().replace(/\/+$/, ''))
          .filter(Boolean);

  // Security & HTTP Middlewares
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  // Root Info Route
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'VetCare API RESTful',
      version: '2.0.0',
      health: `${config.apiPrefix}/health`,
    });
  });

  // API Routes
  app.use(config.apiPrefix, apiRoutes);

  // 404 Handler
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      code: 'ROUTE_NOT_FOUND',
      message: 'Endpoint não encontrado na API do VetCare.',
    });
  });

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
