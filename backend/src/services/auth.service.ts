import { dataRepository } from '../repositories/data.repository.js';
import { User } from '../types/index.js';

export class AuthService {
  login(email: string): User {
    if (!email) {
      throw new Error('E-mail é obrigatório para autenticação.');
    }
    const user = dataRepository.getUserByEmail(email);
    if (!user) {
      throw new Error('Credenciais inválidas ou usuário não cadastrado.');
    }
    if (!user.active) {
      throw new Error('Usuário inativo. Contate o administrador da clínica.');
    }
    return user;
  }

  requestPasswordReset(email: string): { success: boolean; message: string } {
    if (!email) {
      throw new Error('Informe o e-mail cadastrado para recuperação de senha.');
    }
    const user = dataRepository.getUserByEmail(email);
    if (!user) {
      throw new Error('Nenhum usuário encontrado com este e-mail.');
    }
    return {
      success: true,
      message: `Instruções de recuperação de senha enviadas com sucesso para ${email}.`
    };
  }

  getUsers(): User[] {
    return dataRepository.getUsers();
  }
}

export const authService = new AuthService();

