import { pool, waitForDatabase, closePool } from './pool.js';
import { SCHEMA_SQL } from './schema.js';

export async function runMigrations(): Promise<void> {
  await waitForDatabase();
  await pool.query(SCHEMA_SQL);
  console.log('[PostgreSQL] Migrações executadas com sucesso. Todas as tabelas e índices estão prontos.');
}

// Run directly via `npm run db:migrate`
const isMain = process.argv[1] && process.argv[1].endsWith('migrate.ts');
if (isMain) {
  runMigrations()
    .then(() => closePool())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[PostgreSQL] Falha ao executar migrações:', err);
      process.exit(1);
    });
}

