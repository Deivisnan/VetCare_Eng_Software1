import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiRoutes } from './routes/index.js';

export function createApp(): express.Application {
  const app = express();

  // Global Middlewares
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  // API Routes
  app.use(config.apiPrefix, apiRoutes);

  // 404 Handler
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: 'Endpoint não encontrado na API do VetCare.'
    });
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
}

