import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { config } from '../config/index.js';

const isLocalDb =
  config.database.connectionString.includes('localhost') ||
  config.database.connectionString.includes('127.0.0.1');

export const pool = new Pool({
  connectionString: config.database.connectionString,
  max: config.database.max,
  idleTimeoutMillis: config.database.idleTimeoutMillis,
  connectionTimeoutMillis: config.database.connectionTimeoutMillis,
  ...(isLocalDb ? {} : { ssl: { rejectUnauthorized: false } }),
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error] Erro inesperado em cliente ocioso:', err.message);
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function checkDatabaseHealth(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const startedAt = Date.now();
  try {
    await pool.query('SELECT 1');
    return { ok: true, latencyMs: Date.now() - startedAt };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      error: err instanceof Error ? err.message : 'Erro desconhecido ao conectar no PostgreSQL',
    };
  }
}

export async function waitForDatabase(maxRetries = 10, delayMs = 1500): Promise<void> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const health = await checkDatabaseHealth();
    if (health.ok) {
      return;
    }
    console.warn(
      `[PostgreSQL] Tentativa ${attempt}/${maxRetries} falhou (${health.error}). Tentando novamente em ${delayMs}ms...`
    );
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw new Error('Não foi possível estabelecer conexão com o PostgreSQL após múltiplas tentativas.');
}

export async function closePool(): Promise<void> {
  await pool.end();
}

