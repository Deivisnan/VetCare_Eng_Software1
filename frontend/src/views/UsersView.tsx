import React, { useState } from 'react';
import {
  Plus,
  Search,
  Stethoscope,
  HeartHandshake,
  Shield,
  Edit2,
  Trash2,
  X,
  Loader2,
} from 'lucide-react';
import { User, UserRole } from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { maskPhone } from '../utils/formatters';

interface UsersViewProps {
  users: User[];
  currentUserId: string;
  onDataChanged: () => void;
}

export const UsersView: React.FC<UsersViewProps> = ({ users, currentUserId, onDataChanged }) => {
  const { notify, confirm } = useFeedback();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('veterinario');
  const [formPhone, setFormPhone] = useState('');
  const [formCrmv, setFormCrmv] = useState('');
  const [formActive, setFormActive] = useState(true);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormRole('veterinario');
    setFormPhone('');
    setFormCrmv('CRMV-BA ');
    setFormActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormPassword('');
    setFormRole(user.role);
    setFormPhone(user.phone || '');
    setFormCrmv(user.crmv || '');
    setFormActive(user.active);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) {
      notify('warning', 'Campos obrigatórios', 'Informe o nome e e-mail institucional.');
      return;
    }
    if (!editingUser && formPassword.length < 6) {
      notify('warning', 'Senha inválida', 'Defina uma senha inicial de no mínimo 6 caracteres.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: formName.trim(),
        email: formEmail.trim().toLowerCase(),
        role: formRole,
        phone: formPhone.trim() ? maskPhone(formPhone) : undefined,
        crmv: formRole === 'veterinario' ? formCrmv.trim() : undefined,
        active: formActive,
        ...(formPassword.trim() ? { password: formPassword } : {}),
      };

      if (editingUser) {
        await ApiService.updateUser(editingUser.id, payload);
        notify('success', 'Usuário atualizado', `Credenciais de ${payload.name} atualizadas.`);
      } else {
        await ApiService.createUser(payload);
        notify('success', 'Usuário cadastrado', `Acesso criado para ${payload.name}.`);
      }

      setIsModalOpen(false);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao salvar usuário', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (user: User) => {
    if (user.id === currentUserId) {
      notify('warning', 'Operação bloqueada', 'Você não pode excluir o próprio usuário conectado.');
      return;
    }

    const accepted = await confirm({
      title: 'Excluir Usuário',
      description: `Deseja realmente revogar e excluir o acesso de ${user.name} (${user.email})?`,
      confirmLabel: 'Excluir Acesso',
      danger: true,
    });
    if (!accepted) return;

    try {
      await ApiService.deleteUser(user.id);
      notify('success', 'Usuário excluído', `O acesso de ${user.name} foi removido.`);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao excluir usuário', err instanceof Error ? err.message : 'Tente novamente.');
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      u.crmv?.toLowerCase().includes(q)
    );
  });

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return { label: 'Administrador', icon: Shield, style: 'text-amber-800 bg-amber-50 border-amber-200' };
      case 'veterinario':
        return { label: 'Veterinário(a)', icon: Stethoscope, style: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
      case 'recepcionista':
        return { label: 'Recepcionista', icon: HeartHandshake, style: 'text-sky-800 bg-sky-50 border-sky-200' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Controle de Usuários
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestão de credenciais, permissões e perfis de acesso ao sistema (Administrador, Recepção e Corpo Clínico).
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Usuário</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3 text-xs">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail ou perfil..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Nome</th>
                <th className="py-3.5 px-4">E-mail de Login</th>
                <th className="py-3.5 px-4">Perfil</th>
                <th className="py-3.5 px-4">CRMV</th>
                <th className="py-3.5 px-4">Telefone</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const roleBadge = getRoleBadge(user.role);
                const RoleIcon = roleBadge.icon;
                const isSelf = user.id === currentUserId;

                return (
                  <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                        <span>{user.name}</span>
                        {isSelf && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full font-semibold">
                            Você
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600">{user.email}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${roleBadge.style}`}
                      >
                        <RoleIcon className="w-3 h-3" />
                        {roleBadge.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-700">{user.crmv || '—'}</td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">{user.phone || '—'}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                          user.active ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${user.active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                        {user.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(user)}
                          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl cursor-pointer"
                          title="Editar usuário"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(user)}
                            className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer"
                            title="Excluir usuário"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingUser ? 'Editar Usuário' : 'Cadastrar Novo Usuário'}
                </h3>
                <p className="text-xs text-slate-500">
                  Configure credenciais, senha criptografada e permissões de perfil.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 overflow-y-auto space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Dr. Lucas Ferreira"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">E-mail de Login *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="nome@vetcareclinic.com.br"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {editingUser ? 'Nova Senha (deixe vazio para manter a atual)' : 'Senha de Acesso *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={6}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Perfil de Acesso *</label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                >
                  <option value="veterinario">Veterinário(a) — Consultas, Prontuário, Vacinação e Prescrições</option>
                  <option value="recepcionista">Recepcionista — Agenda, Tutores, Pacientes e Financeiro</option>
                  <option value="admin">Administrador — Acesso Global, Usuários e Relatórios</option>
                </select>
              </div>

              {formRole === 'veterinario' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Número do CRMV *</label>
                  <input
                    type="text"
                    required
                    value={formCrmv}
                    onChange={(e) => setFormCrmv(e.target.value)}
                    placeholder="CRMV-BA 19450"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Telefone / WhatsApp</label>
                <input
                  type="text"
                  value={formPhone}
                  onChange={(e) => setFormPhone(maskPhone(e.target.value))}
                  placeholder="(71) 99999-9999"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formActive}
                    onChange={(e) => setFormActive(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>Conta ativa com permissão de login</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Salvar Usuário</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
