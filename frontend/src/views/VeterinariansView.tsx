import React, { useState } from 'react';
import {
  Plus,
  Search,
  Phone,
  Mail,
  Clock,
  Award,
  Edit2,
  Trash2,
  X,
  Stethoscope,
  Loader2,
} from 'lucide-react';
import { Veterinarian, UserRole } from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { maskPhone } from '../utils/formatters';

interface VeterinariansViewProps {
  vets: Veterinarian[];
  userRole: UserRole;
  onDataChanged: () => void;
  initialOpenNew?: boolean;
}

export const VeterinariansView: React.FC<VeterinariansViewProps> = ({
  vets,
  userRole,
  onDataChanged,
  initialOpenNew = false,
}) => {
  const { notify, confirm } = useFeedback();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(initialOpenNew);
  const [editingVet, setEditingVet] = useState<Veterinarian | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formName, setFormName] = useState('');
  const [formCrmv, setFormCrmv] = useState('');
  const [formSpecialty, setFormSpecialty] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formWorkingHours, setFormWorkingHours] = useState('Segunda a Sexta: 08:00 - 18:00');

  const handleOpenCreate = () => {
    setEditingVet(null);
    setFormName('');
    setFormCrmv('CRMV-BA ');
    setFormSpecialty('Clínica Médica de Pequenos Animais');
    setFormPhone('');
    setFormEmail('');
    setFormWorkingHours('Segunda a Sexta: 08:00 - 18:00');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (vet: Veterinarian) => {
    setEditingVet(vet);
    setFormName(vet.name);
    setFormCrmv(vet.crmv);
    setFormSpecialty(vet.specialty);
    setFormPhone(vet.phone);
    setFormEmail(vet.email);
    setFormWorkingHours(vet.workingHours);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCrmv.trim()) {
      notify('warning', 'Campos obrigatórios', 'Informe nome completo e registro CRMV.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: formName.trim(),
        crmv: formCrmv.trim(),
        specialty: formSpecialty.trim(),
        phone: maskPhone(formPhone),
        email: formEmail.trim(),
        workingHours: formWorkingHours.trim(),
        active: true,
      };

      if (editingVet) {
        await ApiService.updateVeterinarian(editingVet.id, payload);
        notify('success', 'Profissional atualizado', `Dados de ${payload.name} atualizados.`);
      } else {
        await ApiService.createVeterinarian(payload);
        notify('success', 'Veterinário cadastrado', `${payload.name} adicionado ao corpo clínico.`);
      }

      setIsModalOpen(false);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao salvar veterinário', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (vet: Veterinarian) => {
    const accepted = await confirm({
      title: 'Remover Profissional',
      description: `Deseja remover ${vet.name} (${vet.crmv}) do corpo clínico?`,
      confirmLabel: 'Remover',
      danger: true,
    });
    if (!accepted) return;

    try {
      await ApiService.deleteVeterinarian(vet.id);
      notify('success', 'Profissional removido', `${vet.name} foi removido do cadastro.`);
      onDataChanged();
    } catch (err) {
      notify('error', 'Exclusão não permitida', err instanceof Error ? err.message : 'Verifique consultas vinculadas.');
    }
  };

  const filteredVets = vets.filter((v) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.name.toLowerCase().includes(q) ||
      v.crmv.toLowerCase().includes(q) ||
      v.specialty.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Corpo Clínico & Veterinários
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gerenciamento dos médicos veterinários da clínica, registros CRMV, especialidades e escalas.
          </p>
        </div>

        {userRole === 'admin' && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Veterinário</span>
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3 text-xs">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome, CRMV ou especialidade..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredVets.map((vet) => (
          <div
            key={vet.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 min-w-0"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/70">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900 leading-tight truncate">
                      {vet.name}
                    </h2>
                    <span className="text-xs font-mono font-semibold text-emerald-700 block mt-0.5">
                      {vet.crmv}
                    </span>
                  </div>
                </div>

                {userRole === 'admin' && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(vet)}
                      className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl cursor-pointer"
                      title="Editar veterinário"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(vet)}
                      className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer"
                      title="Excluir veterinário"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-2 text-slate-600">
                <div className="flex items-start gap-2">
                  <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium text-slate-800">{vet.specialty}</span>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-500">{vet.workingHours}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-slate-600 font-mono">{vet.phone}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-slate-600 truncate">{vet.email}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Ativo no Corpo Clínico
              </span>
            </div>
          </div>
        ))}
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
                  {editingVet ? 'Editar Veterinário' : 'Cadastrar Veterinário'}
                </h3>
                <p className="text-xs text-slate-500">
                  Dados do profissional e registro do conselho regional.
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
                  placeholder="Ex: Dra. Camila Vasconcelos"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">CRMV *</label>
                  <input
                    type="text"
                    required
                    value={formCrmv}
                    onChange={(e) => setFormCrmv(e.target.value)}
                    placeholder="CRMV-BA 19450"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Especialidade *</label>
                  <input
                    type="text"
                    required
                    value={formSpecialty}
                    onChange={(e) => setFormSpecialty(e.target.value)}
                    placeholder="Ex: Clínica Médica"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Telefone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(maskPhone(e.target.value))}
                    placeholder="(71) 99999-9999"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">E-mail Profissional</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="nome@vetcareclinic.com.br"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Escala / Horários</label>
                <input
                  type="text"
                  value={formWorkingHours}
                  onChange={(e) => setFormWorkingHours(e.target.value)}
                  placeholder="Ex: Segunda a Sexta: 08:00 - 18:00"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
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
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
