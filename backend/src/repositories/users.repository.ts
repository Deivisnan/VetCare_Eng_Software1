import { query } from '../database/pool.js';
import { User, UserWithPassword } from '../types/index.js';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: User['role'];
  avatar_url: string | null;
  active: boolean;
  phone: string | null;
  crmv: string | null;
  created_at: Date;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    avatarUrl: row.avatar_url ?? undefined,
    active: row.active,
    phone: row.phone ?? undefined,
    crmv: row.crmv ?? undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const usersRepository = {
  async findAll(): Promise<User[]> {
    const res = await query<UserRow>('SELECT * FROM users ORDER BY created_at ASC');
    return res.rows.map(mapUser);
  },

  async findById(id: string): Promise<User | null> {
    const res = await query<UserRow>('SELECT * FROM users WHERE id = $1', [id]);
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  },

  async findByEmailWithPassword(email: string): Promise<UserWithPassword | null> {
    const res = await query<UserRow>(
      'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
      [email.trim()]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      ...mapUser(row),
      passwordHash: row.password_hash,
    };
  },

  async create(data: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: User['role'];
    active: boolean;
    phone?: string;
    crmv?: string;
  }): Promise<User> {
    const res = await query<UserRow>(
      `INSERT INTO users (id, name, email, password_hash, role, active, phone, crmv)
       VALUES ($1, $2, LOWER($3), $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.id,
        data.name,
        data.email.trim(),
        data.passwordHash,
        data.role,
        data.active,
        data.phone || null,
        data.crmv || null,
      ]
    );
    return mapUser(res.rows[0]);
  },

  async update(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      role: User['role'];
      active: boolean;
      phone: string | null;
      crmv: string | null;
      passwordHash: string;
    }>
  ): Promise<User | null> {
    const existing = await query<UserRow>('SELECT * FROM users WHERE id = $1', [id]);
    const current = existing.rows[0];
    if (!current) return null;

    const res = await query<UserRow>(
      `UPDATE users
       SET name = $2,
           email = LOWER($3),
           role = $4,
           active = $5,
           phone = $6,
           crmv = $7,
           password_hash = $8,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.name ?? current.name,
        (data.email ?? current.email).trim(),
        data.role ?? current.role,
        data.active ?? current.active,
        data.phone !== undefined ? data.phone : current.phone,
        data.crmv !== undefined ? data.crmv : current.crmv,
        data.passwordHash ?? current.password_hash,
      ]
    );
    return mapUser(res.rows[0]);
  },

  async delete(id: string): Promise<boolean> {
    const res = await query('DELETE FROM users WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async savePasswordResetToken(id: string, userId: string, codeHash: string, expiresAt: Date): Promise<void> {
    // Invalidate previous unused tokens for this user
    await query('UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE', [userId]);
    await query(
      `INSERT INTO password_reset_tokens (id, user_id, code_hash, expires_at, used)
       VALUES ($1, $2, $3, $4, FALSE)`,
      [id, userId, codeHash, expiresAt]
    );
  },

  async findValidResetTokens(userId: string): Promise<Array<{ id: string; code_hash: string }>> {
    const res = await query<{ id: string; code_hash: string }>(
      `SELECT id, code_hash
       FROM password_reset_tokens
       WHERE user_id = $1 AND used = FALSE AND expires_at > NOW()
       ORDER BY created_at DESC`,
      [userId]
    );
    return res.rows;
  },

  async markResetTokenUsed(tokenId: string): Promise<void> {
    await query('UPDATE password_reset_tokens SET used = TRUE WHERE id = $1', [tokenId]);
  },
};

