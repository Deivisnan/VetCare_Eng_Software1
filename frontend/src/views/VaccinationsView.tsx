import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  X,
  Loader2,
} from 'lucide-react';
import { VaccinationRecord, Animal, Tutor, Veterinarian, UserRole } from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { formatDate, getVaccineStatusInfo } from '../utils/formatters';

interface VaccinationsViewProps {
  vaccinations: VaccinationRecord[];
  animals: Animal[];
  tutors: Tutor[];
  vets: Veterinarian[];
  userRole: UserRole;
  onNavigateToNotifications: (params: { tutorId: string; animalId: string; vaccineName: string; dueDate: string }) => void;
  onDataChanged: () => void;
  initialOpenNew?: boolean;
}

export const VaccinationsView: React.FC<VaccinationsViewProps> = ({
  vaccinations,
  animals,
  tutors,
  vets,
  userRole,
  onNavigateToNotifications,
  onDataChanged,
  initialOpenNew = false,
}) => {
  const { notify } = useFeedback();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'overdue' | 'upcoming' | 'uptodate'>('all');
  const [isModalOpen, setIsModalOpen] = useState(initialOpenNew);
  const [isSaving, setIsSaving] = useState(false);

  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formVaccineName, setFormVaccineName] = useState('V10 Polivalente Canina');
  const [formBatchNumber, setFormBatchNumber] = useState('LOTE-2026-');
  const [formManufacturer, setFormManufacturer] = useState('Zoetis');
  const [formAppDate, setFormAppDate] = useState(new Date().toISOString().split('T')[0]);
  const [formNextDoseDate, setFormNextDoseDate] = useState(() => {
    const next = new Date();
    next.setFullYear(next.getFullYear() + 1);
    return next.toISOString().split('T')[0];
  });
  const [formVetId, setFormVetId] = useState(vets[0]?.id || '');
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    if (!formAnimalId && animals.length > 0) setFormAnimalId(animals[0].id);
    if (!formVetId && vets.length > 0) setFormVetId(vets[0].id);
  }, [animals, vets, formAnimalId, formVetId]);

  const getAnimal = (id: string) => animals.find((a) => a.id === id);
  const getTutor = (tutorId: string) => tutors.find((t) => t.id === tutorId);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAnimalId || !formVaccineName.trim() || !formNextDoseDate || !formVetId) {
      notify('warning', 'Campos obrigatórios', 'Informe paciente, vacina, veterinário e data da próxima dose.');
      return;
    }

    setIsSaving(true);
    try {
      await ApiService.createVaccination({
        animalId: formAnimalId,
        vaccineName: formVaccineName.trim(),
        batchNumber: formBatchNumber.trim() || 'S/L',
        manufacturer: formManufacturer.trim() || undefined,
        applicationDate: formAppDate,
        nextDoseDate: formNextDoseDate,
        vetId: formVetId,
        status: 'Aplicada',
        notes: formNotes.trim() || undefined,
      });
      notify('success', 'Vacinação registrada', 'Aplicação salva no cartão vacinal do paciente.');
      setIsModalOpen(false);
      setFormNotes('');
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao registrar vacinação', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredVaccinations = vaccinations.filter((vac) => {
    const statusInfo = getVaccineStatusInfo(vac.nextDoseDate);
    if (statusFilter === 'overdue' && statusInfo.label !== 'Atrasada') return false;
    if (statusFilter === 'upcoming' && statusInfo.label !== 'Vence em breve') return false;
    if (statusFilter === 'uptodate' && statusInfo.label !== 'Em dia') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const animal = getAnimal(vac.animalId);
      const tutor = animal ? getTutor(animal.tutorId) : null;
      return (
        vac.vaccineName.toLowerCase().includes(q) ||
        vac.batchNumber.toLowerCase().includes(q) ||
        animal?.name.toLowerCase().includes(q) ||
        tutor?.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Controle de Vacinação</h1>
          <p className="text-sm text-slate-500 mt-1">
            Registro de vacinas aplicadas, controle de lotes, datas de reforço e alertas preventivos.
          </p>
        </div>

        {userRole !== 'recepcionista' && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Vacinação</span>
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-medium">
            {[
              { id: 'all', label: `Todas (${vaccinations.length})`, activeCls: 'text-slate-900' },
              { id: 'overdue', label: 'Atrasadas', activeCls: 'text-rose-700' },
              { id: 'upcoming', label: 'Vencendo em Breve', activeCls: 'text-amber-700' },
              { id: 'uptodate', label: 'Em Dia', activeCls: 'text-emerald-700' },
            ].map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? `bg-white shadow-2xs font-bold ${tab.activeCls}`
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por vacina, pet ou tutor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
            />
          </div>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filteredVaccinations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
            Nenhum registro vacinal encontrado para os filtros selecionados.
          </div>
        ) : (
          filteredVaccinations.map((vac) => {
            const animal = getAnimal(vac.animalId);
            const tutor = animal ? getTutor(animal.tutorId) : null;
            const statusInfo = getVaccineStatusInfo(vac.nextDoseDate);

            return (
              <div key={vac.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-base text-slate-900 block truncate">
                      {animal?.name} ({animal?.species})
                    </span>
                    <span className="text-xs text-slate-500 font-medium">Tutor: {tutor?.name}</span>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border shrink-0 ${statusInfo.colorClass}`}>
                    {statusInfo.label}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <div className="font-semibold text-slate-800 text-sm">{vac.vaccineName}</div>
                  <div className="text-slate-500 font-mono text-[11px]">
                    Lote: {vac.batchNumber} {vac.manufacturer ? `· ${vac.manufacturer}` : ''}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60 text-xs">
                    <span className="text-slate-500">Aplicada: <strong>{formatDate(vac.applicationDate)}</strong></span>
                    <span className="text-slate-700">Reforço: <strong className="text-emerald-800 font-mono font-bold">{formatDate(vac.nextDoseDate)}</strong></span>
                  </div>
                </div>

                {tutor && animal && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateToNotifications({
                        tutorId: tutor.id,
                        animalId: animal.id,
                        vaccineName: vac.vaccineName,
                        dueDate: vac.nextDoseDate,
                      })
                    }
                    className="w-full py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors min-h-[42px] cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>Notificar Tutor no WhatsApp</span>
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Paciente</th>
                <th className="py-3.5 px-4">Tutor</th>
                <th className="py-3.5 px-4">Vacina & Lote</th>
                <th className="py-3.5 px-4">Aplicação</th>
                <th className="py-3.5 px-4">Próxima Dose</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ação Preventiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVaccinations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Nenhum registro vacinal encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredVaccinations.map((vac) => {
                  const animal = getAnimal(vac.animalId);
                  const tutor = animal ? getTutor(animal.tutorId) : null;
                  const statusInfo = getVaccineStatusInfo(vac.nextDoseDate);

                  return (
                    <tr key={vac.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{animal?.name}</div>
                        <div className="text-[11px] text-slate-500">{animal?.species} · {animal?.breed}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div>{tutor?.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{tutor?.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{vac.vaccineName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Lote: {vac.batchNumber} {vac.manufacturer ? `· ${vac.manufacturer}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 tabular-nums">
                        {formatDate(vac.applicationDate)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tabular-nums">
                        {formatDate(vac.nextDoseDate)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusInfo.colorClass}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {tutor && animal && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateToNotifications({
                                tutorId: tutor.id,
                                animalId: animal.id,
                                vaccineName: vac.vaccineName,
                                dueDate: vac.nextDoseDate,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Notificar Tutor</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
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
                <h3 className="text-base font-bold text-slate-900">Registrar Aplicação de Vacina</h3>
                <p className="text-xs text-slate-500">Informe tipo, lote, data da dose e previsão de reforço.</p>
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
                <label className="block font-semibold text-slate-700 mb-1">Paciente *</label>
                <select
                  required
                  value={formAnimalId}
                  onChange={(e) => setFormAnimalId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                >
                  {animals.map((a) => {
                    const t = getTutor(a.tutorId);
                    return (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.species} · Tutor: {t?.name})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vacina *</label>
                <input
                  type="text"
                  required
                  value={formVaccineName}
                  onChange={(e) => setFormVaccineName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nº do Lote *</label>
                  <input
                    type="text"
                    required
                    value={formBatchNumber}
                    onChange={(e) => setFormBatchNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fabricante</label>
                  <input
                    type="text"
                    value={formManufacturer}
                    onChange={(e) => setFormManufacturer(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data da Aplicação *</label>
                  <input
                    type="date"
                    required
                    value={formAppDate}
                    onChange={(e) => setFormAppDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Próxima Dose *</label>
                  <input
                    type="date"
                    required
                    value={formNextDoseDate}
                    onChange={(e) => setFormNextDoseDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Veterinário Aplicador *</label>
                <select
                  required
                  value={formVetId}
                  onChange={(e) => setFormVetId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                >
                  {vets.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.crmv})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Observações</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Local de aplicação, reações observadas..."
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
                  <span>Salvar Vacinação</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
