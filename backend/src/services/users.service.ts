import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { usersRepository } from '../repositories/users.repository.js';
import { User } from '../types/index.js';

const createUserSchema = z.object({
  name: z.string().trim().min(2, 'O nome deve ter no mínimo 2 caracteres.'),
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres.').optional(),
  role: z.enum(['admin', 'recepcionista', 'veterinario']),
  active: z.boolean().optional().default(true),
  phone: z.string().trim().optional(),
  crmv: z.string().trim().optional(),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['admin', 'recepcionista', 'veterinario']).optional(),
  active: z.boolean().optional(),
  phone: z.string().trim().nullable().optional(),
  crmv: z.string().trim().nullable().optional(),
});

export class UsersService {
  async getAll(): Promise<User[]> {
    return usersRepository.findAll();
  }

  async create(payload: unknown): Promise<User> {
    const data = createUserSchema.parse(payload);
    const passwordHash = await bcrypt.hash(data.password || 'VetCare@2026', 10);

    return usersRepository.create({
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      active: data.active,
      phone: data.phone,
      crmv: data.role === 'veterinario' ? data.crmv : undefined,
    });
  }

  async update(id: string, payload: unknown, requesterId: string): Promise<User> {
    const data = updateUserSchema.parse(payload);
    if (id === requesterId && data.active === false) {
      throw new AppError('Você não pode desativar sua própria conta enquanto estiver conectado.', 400, 'SELF_DEACTIVATE');
    }

    const passwordHash = data.password ? await bcrypt.hash(data.password, 10) : undefined;
    const updated = await usersRepository.update(id, {
      name: data.name,
      email: data.email,
      role: data.role,
      active: data.active,
      phone: data.phone,
      crmv: data.crmv,
      passwordHash,
    });

    if (!updated) {
      throw new AppError('Usuário não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async delete(id: string, requesterId: string): Promise<void> {
    if (id === requesterId) {
      throw new AppError('Você não pode excluir sua própria conta de administrador.', 400, 'SELF_DELETE');
    }
    const deleted = await usersRepository.delete(id);
    if (!deleted) {
      throw new AppError('Usuário não encontrado.', 404, 'NOT_FOUND');
    }
  }
}

export const usersService = new UsersService();

