import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config/index.js';
import { AppError } from '../errors/AppError.js';
import { usersRepository } from '../repositories/users.repository.js';
import { User } from '../types/index.js';

const loginSchema = z.object({
  email: z.string().trim().email('Informe um endereço de e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha de acesso.'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Informe um endereço de e-mail válido.'),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email('Informe um endereço de e-mail válido.'),
  code: z.string().trim().length(6, 'O código de verificação deve conter exatamente 6 dígitos.'),
  newPassword: z.string().min(6, 'A nova senha deve ter no mínimo 6 caracteres.'),
});

export class AuthService {
  async login(payload: unknown): Promise<{ user: User; token: string }> {
    const { email, password } = loginSchema.parse(payload);
    const userWithPass = await usersRepository.findByEmailWithPassword(email);

    if (!userWithPass) {
      throw new AppError('E-mail ou senha incorretos.', 401, 'INVALID_CREDENTIALS');
    }

    if (!userWithPass.active) {
      throw new AppError('Esta conta está desativada. Contate a administração da clínica.', 403, 'USER_INACTIVE');
    }

    const isMatch = await bcrypt.compare(password, userWithPass.passwordHash);
    if (!isMatch) {
      throw new AppError('E-mail ou senha incorretos.', 401, 'INVALID_CREDENTIALS');
    }

    const { passwordHash: _ignored, ...safeUser } = userWithPass;
    const signOptions: SignOptions = {
      expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'],
    };

    const token = jwt.sign(
      {
        id: safeUser.id,
        email: safeUser.email,
        role: safeUser.role,
        name: safeUser.name,
      },
      config.jwt.secret,
      signOptions
    );

    return { user: safeUser, token };
  }

  async getCurrentUser(userId: string): Promise<User> {
    const user = await usersRepository.findById(userId);
    if (!user || !user.active) {
      throw new AppError('Sessão inválida ou usuário inativo.', 401, 'UNAUTHORIZED');
    }
    return user;
  }

  async requestPasswordReset(payload: unknown): Promise<{ message: string; verificationCode?: string }> {
    const { email } = forgotPasswordSchema.parse(payload);
    const user = await usersRepository.findByEmailWithPassword(email);

    if (!user) {
      throw new AppError('Nenhum usuário ativo foi encontrado com o e-mail informado.', 404, 'USER_NOT_FOUND');
    }

    if (!user.active) {
      throw new AppError('Esta conta está desativada. Contate o administrador.', 403, 'USER_INACTIVE');
    }

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await usersRepository.savePasswordResetToken(`prt-${crypto.randomUUID()}`, user.id, codeHash, expiresAt);

    // Log on server for local SMTP-free operation
    console.info(`[VetCare Auth] Código de redefinição gerado para ${user.email} (válido por 15 min): ${code}`);

    return {
      message: `Código de verificação gerado para ${user.email}. Ele expira em 15 minutos.`,
      ...(config.nodeEnv !== 'production' ? { verificationCode: code } : {}),
    };
  }

  async resetPassword(payload: unknown): Promise<{ message: string }> {
    const { email, code, newPassword } = resetPasswordSchema.parse(payload);
    const user = await usersRepository.findByEmailWithPassword(email);

    if (!user) {
      throw new AppError('Solicitação de recuperação inválida ou expirada.', 400, 'INVALID_RESET_REQUEST');
    }

    const validTokens = await usersRepository.findValidResetTokens(user.id);
    let matchedTokenId: string | null = null;

    for (const tokenRow of validTokens) {
      const ok = await bcrypt.compare(code, tokenRow.code_hash);
      if (ok) {
        matchedTokenId = tokenRow.id;
        break;
      }
    }

    if (!matchedTokenId) {
      throw new AppError('Código de verificação inválido ou expirado.', 400, 'INVALID_RESET_CODE');
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await usersRepository.update(user.id, { passwordHash: newHash });
    await usersRepository.markResetTokenUsed(matchedTokenId);

    return { message: 'Senha redefinida com sucesso. Você já pode acessar o sistema com a nova senha.' };
  }
}

export const authService = new AuthService();
