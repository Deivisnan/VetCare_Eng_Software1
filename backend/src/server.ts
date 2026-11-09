import { createApp } from './app.js';
import { config } from './config/index.js';

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`\n🐾 VetCare API Server rodando com sucesso!`);
  console.log(`📡 URL Local: http://localhost:${config.port}${config.apiPrefix}`);
  console.log(`🩺 Health check: http://localhost:${config.port}${config.apiPrefix}/health`);
  console.log(`⚙️  Ambiente: ${config.nodeEnv}\n`);
});

// Graceful shutdown
const shutdown = (signal: string) => {
  console.log(`\n[${signal}] Encerrando servidor VetCare graciosamente...`);
  server.close(() => {
    console.log('Servidor HTTP encerrado com sucesso.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

