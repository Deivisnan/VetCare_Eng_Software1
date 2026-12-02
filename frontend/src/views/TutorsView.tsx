import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Dog,
  Edit2,
  Trash2,
  X,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { Tutor, Animal, UserRole } from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { maskCPF, maskPhone } from '../utils/formatters';

interface TutorsViewProps {
  tutors: Tutor[];
  animals: Animal[];
  userRole: UserRole;
  onNavigateToAnimalsWithTutor: (tutorId: string) => void;
  onNavigateToNotificationsForTutor: (tutorId: string) => void;
  onDataChanged: () => void;
  initialOpenNew?: boolean;
}

export const TutorsView: React.FC<TutorsViewProps> = ({
  tutors,
  animals,
  userRole,
  onNavigateToAnimalsWithTutor,
  onNavigateToNotificationsForTutor,
  onDataChanged,
  initialOpenNew = false,
}) => {
  const { notify, confirm } = useFeedback();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(initialOpenNew);
  const [editingTutor, setEditingTutor] = useState<Tutor | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCpf, setFormCpf] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formStreet, setFormStreet] = useState('');
  const [formNumber, setFormNumber] = useState('');
  const [formComplement, setFormComplement] = useState('');
  const [formNeighborhood, setFormNeighborhood] = useState('');
  const [formCity, setFormCity] = useState('Salvador');
  const [formState, setFormState] = useState('BA');
  const [formZipCode, setFormZipCode] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const handleOpenCreate = () => {
    setEditingTutor(null);
    setFormName('');
    setFormCpf('');
    setFormPhone('');
    setFormEmail('');
    setFormStreet('');
    setFormNumber('');
    setFormComplement('');
    setFormNeighborhood('');
    setFormCity('Salvador');
    setFormState('BA');
    setFormZipCode('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tutor: Tutor) => {
    setEditingTutor(tutor);
    setFormName(tutor.name);
    setFormCpf(tutor.cpf);
    setFormPhone(tutor.phone);
    setFormEmail(tutor.email);
    setFormStreet(tutor.address.street);
    setFormNumber(tutor.address.number);
    setFormComplement(tutor.address.complement || '');
    setFormNeighborhood(tutor.address.neighborhood);
    setFormCity(tutor.address.city);
    setFormState(tutor.address.state);
    setFormZipCode(tutor.address.zipCode);
    setFormNotes(tutor.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim() || !formCpf.trim()) {
      notify('warning', 'Campos obrigatórios', 'Preencha nome completo, CPF e telefone.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: formName.trim(),
        cpf: maskCPF(formCpf),
        phone: maskPhone(formPhone),
        email: formEmail.trim(),
        address: {
          street: formStreet.trim(),
          number: formNumber.trim() || 'S/N',
          complement: formComplement.trim() || undefined,
          neighborhood: formNeighborhood.trim(),
          city: formCity.trim() || 'Salvador',
          state: formState.trim().toUpperCase() || 'BA',
          zipCode: formZipCode.trim(),
        },
        notes: formNotes.trim() || undefined,
      };

      if (editingTutor) {
        await ApiService.updateTutor(editingTutor.id, payload);
        notify('success', 'Tutor atualizado', `Cadastro de ${payload.name} atualizado com sucesso.`);
      } else {
        await ApiService.createTutor(payload);
        notify('success', 'Tutor cadastrado', `${payload.name} foi registrado no banco de dados.`);
      }

      setIsModalOpen(false);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao salvar tutor', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (tutor: Tutor) => {
    const tutorAnimals = animals.filter((a) => a.tutorId === tutor.id);
    if (tutorAnimals.length > 0) {
      notify(
        'warning',
        'Exclusão bloqueada',
        `${tutor.name} possui ${tutorAnimals.length} animal(is) vinculados. Transfira ou remova os pacientes antes.`
      );
      return;
    }

    const accepted = await confirm({
      title: 'Excluir Tutor',
      description: `Deseja realmente excluir o cadastro de ${tutor.name}? Esta ação não poderá ser desfeita.`,
      confirmLabel: 'Excluir Tutor',
      danger: true,
    });

    if (!accepted) return;

    try {
      await ApiService.deleteTutor(tutor.id);
      notify('success', 'Tutor removido', `O cadastro de ${tutor.name} foi removido.`);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao excluir tutor', err instanceof Error ? err.message : 'Tente novamente.');
    }
  };

  const filteredTutors = tutors.filter((tutor) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      tutor.name.toLowerCase().includes(q) ||
      tutor.cpf.toLowerCase().includes(q) ||
      tutor.phone.toLowerCase().includes(q) ||
      tutor.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tutores & Clientes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestão de responsáveis pelos pacientes, dados de contato, endereço e animais vinculados.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Tutor</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome, CPF, telefone ou e-mail..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <span className="text-slate-500 font-medium shrink-0">
          {filteredTutors.length} {filteredTutors.length === 1 ? 'tutor listado' : 'tutores listados'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredTutors.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">Nenhum tutor encontrado.</p>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-3 text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
            >
              + Cadastrar novo tutor
            </button>
          </div>
        ) : (
          filteredTutors.map((tutor) => {
            const tutorPets = animals.filter((a) => a.tutorId === tutor.id);

            return (
              <div
                key={tutor.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 min-w-0"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 leading-tight truncate">
                        {tutor.name}
                      </h2>
                      <span className="text-xs font-mono text-slate-500 font-medium">
                        CPF: {tutor.cpf}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(tutor)}
                        className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl cursor-pointer"
                        title="Editar cadastro do tutor"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {(userRole === 'admin' || userRole === 'recepcionista') && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(tutor)}
                          className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer"
                          title="Excluir tutor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-2 text-slate-600">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {tutor.phone}
                      </span>
                      {tutor.email && (
                        <span className="flex items-center gap-1.5 text-slate-500 truncate max-w-full">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{tutor.email}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-1.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="break-words">
                        {tutor.address.street || 'Endereço não informado'}
                        {tutor.address.number ? `, ${tutor.address.number}` : ''}
                        {tutor.address.complement ? ` - ${tutor.address.complement}` : ''}
                        {tutor.address.neighborhood ? ` · ${tutor.address.neighborhood}` : ''},{' '}
                        {tutor.address.city}/{tutor.address.state}
                      </span>
                    </div>

                    {tutor.notes && (
                      <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                        {tutor.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-700">
                        Pacientes vinculados ({tutorPets.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigateToAnimalsWithTutor(tutor.id)}
                        className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        + Adicionar Animal
                      </button>
                    </div>

                    {tutorPets.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">Nenhum animal cadastrado para este tutor.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {tutorPets.map((pet) => (
                          <span
                            key={pet.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-slate-100 text-slate-800 font-medium"
                          >
                            <Dog className="w-3 h-3 text-emerald-600" />
                            {pet.name} ({pet.species})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigateToNotificationsForTutor(tutor.id)}
                    className="w-full sm:w-auto text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors min-h-[42px] cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>Enviar Notificação / WhatsApp</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] sm:max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingTutor ? 'Editar Cadastro do Tutor' : 'Cadastrar Novo Tutor'}
                </h3>
                <p className="text-xs text-slate-500">
                  Preencha os dados cadastrais do responsável pelo paciente.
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

            <form onSubmit={handleSave} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Helena Mascarenhas"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">CPF *</label>
                  <input
                    type="text"
                    required
                    value={formCpf}
                    onChange={(e) => setFormCpf(maskCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(maskPhone(e.target.value))}
                    placeholder="(71) 99999-9999"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">E-mail</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="tutor@email.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-3">
                <span className="font-semibold text-slate-800 block">Endereço Residencial</span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Logradouro / Rua</label>
                    <input
                      type="text"
                      value={formStreet}
                      onChange={(e) => setFormStreet(e.target.value)}
                      placeholder="Ex: Rua Amazonas"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Número</label>
                    <input
                      type="text"
                      value={formNumber}
                      onChange={(e) => setFormNumber(e.target.value)}
                      placeholder="123"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Complemento</label>
                    <input
                      type="text"
                      value={formComplement}
                      onChange={(e) => setFormComplement(e.target.value)}
                      placeholder="Apto, Bloco, Casa..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">CEP</label>
                    <input
                      type="text"
                      value={formZipCode}
                      onChange={(e) => setFormZipCode(e.target.value)}
                      placeholder="41810-001"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Bairro</label>
                    <input
                      type="text"
                      value={formNeighborhood}
                      onChange={(e) => setFormNeighborhood(e.target.value)}
                      placeholder="Pituba"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Cidade</label>
                    <input
                      type="text"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">UF</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={formState}
                      onChange={(e) => setFormState(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono uppercase"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Observações</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Preferências de contato, observações cadastrais..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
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
                  <span>{editingTutor ? 'Salvar Alterações' : 'Cadastrar Tutor'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
