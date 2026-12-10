import { app } from './app.js';
import { config } from './config/index.js';
import { closePool, waitForDatabase } from './database/pool.js';
import { runMigrations } from './database/migrate.js';

async function bootstrap() {
  try {
    console.log('[VetCare API] Verificando conexão com PostgreSQL...');
    await waitForDatabase(10, 1500);
    await runMigrations();

    const server = app.listen(config.port, () => {
      console.log(`\n🐾 VetCare API RESTful v2.0 rodando com PostgreSQL!`);
      console.log(`📡 Endpoint base: http://localhost:${config.port}${config.apiPrefix}`);
      console.log(`🩺 Health check:  http://localhost:${config.port}${config.apiPrefix}/health`);
      console.log(`⚙️  Ambiente:      ${config.nodeEnv}\n`);
    });

    const shutdown = async (signal: string) => {
      console.log(`\n[${signal}] Encerrando servidor VetCare com segurança...`);
      server.close(async () => {
        try {
          await closePool();
          console.log('[PostgreSQL] Pool de conexões encerrado.');
        } finally {
          process.exit(0);
        }
      });
    };

    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));
  } catch (error) {
    console.error('[VetCare API] Falha crítica na inicialização:', error);
    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  void bootstrap();
}

export default app;
