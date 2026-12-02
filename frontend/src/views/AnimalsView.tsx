import React, { useState } from 'react';
import {
  Dog,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  ClipboardList,
  CalendarPlus,
  Loader2,
} from 'lucide-react';
import { Animal, Tutor, Species, AnimalSex, UserRole } from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { calculateAge } from '../utils/formatters';

interface AnimalsViewProps {
  animals: Animal[];
  tutors: Tutor[];
  userRole: UserRole;
  onNavigateToRecords: (animalId: string) => void;
  onNavigateToAgendaWithAnimal: (animal: Animal) => void;
  onDataChanged: () => void;
  initialOpenNew?: boolean;
}

export const AnimalsView: React.FC<AnimalsViewProps> = ({
  animals,
  tutors,
  userRole,
  onNavigateToRecords,
  onNavigateToAgendaWithAnimal,
  onDataChanged,
  initialOpenNew = false,
}) => {
  const { notify, confirm } = useFeedback();
  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(initialOpenNew);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formTutorId, setFormTutorId] = useState('');
  const [formName, setFormName] = useState('');
  const [formSpecies, setFormSpecies] = useState<Species>('Canina');
  const [formBreed, setFormBreed] = useState('');
  const [formSex, setFormSex] = useState<AnimalSex>('Macho');
  const [formBirthDate, setFormBirthDate] = useState('2023-01-01');
  const [formWeightKg, setFormWeightKg] = useState<number>(10);
  const [formCoatColor, setFormCoatColor] = useState('');
  const [formIsNeutered, setFormIsNeutered] = useState(true);
  const [formMicrochip, setFormMicrochip] = useState('');
  const [formAllergies, setFormAllergies] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const handleOpenCreate = () => {
    setEditingAnimal(null);
    setFormTutorId(tutors[0]?.id || '');
    setFormName('');
    setFormSpecies('Canina');
    setFormBreed('');
    setFormSex('Macho');
    setFormBirthDate('2023-01-01');
    setFormWeightKg(10);
    setFormCoatColor('');
    setFormIsNeutered(true);
    setFormMicrochip('');
    setFormAllergies('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (animal: Animal) => {
    setEditingAnimal(animal);
    setFormTutorId(animal.tutorId);
    setFormName(animal.name);
    setFormSpecies(animal.species);
    setFormBreed(animal.breed);
    setFormSex(animal.sex);
    setFormBirthDate(animal.birthDate);
    setFormWeightKg(animal.weightKg);
    setFormCoatColor(animal.coatColor);
    setFormIsNeutered(animal.isNeutered);
    setFormMicrochip(animal.microchip || '');
    setFormAllergies(animal.allergies || '');
    setFormNotes(animal.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formTutorId) {
      notify('warning', 'Campos obrigatórios', 'Informe o nome do paciente e selecione o tutor responsável.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        tutorId: formTutorId,
        name: formName.trim(),
        species: formSpecies,
        breed: formBreed.trim() || 'SRD (Sem Raça Definida)',
        sex: formSex,
        birthDate: formBirthDate,
        weightKg: Number(formWeightKg) || 0,
        coatColor: formCoatColor.trim() || 'Padrão',
        isNeutered: formIsNeutered,
        microchip: formMicrochip.trim() || undefined,
        allergies: formAllergies.trim() || undefined,
        notes: formNotes.trim() || undefined,
      };

      if (editingAnimal) {
        await ApiService.updateAnimal(editingAnimal.id, payload);
        notify('success', 'Paciente atualizado', `Cadastro de ${payload.name} atualizado.`);
      } else {
        await ApiService.createAnimal(payload);
        notify('success', 'Paciente cadastrado', `${payload.name} foi adicionado ao prontuário da clínica.`);
      }

      setIsModalOpen(false);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao salvar paciente', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (animal: Animal) => {
    const accepted = await confirm({
      title: 'Excluir Paciente',
      description: `Deseja realmente remover o cadastro do paciente ${animal.name}?`,
      confirmLabel: 'Excluir Paciente',
      danger: true,
    });
    if (!accepted) return;

    try {
      await ApiService.deleteAnimal(animal.id);
      notify('success', 'Paciente removido', `Cadastro de ${animal.name} removido com sucesso.`);
      onDataChanged();
    } catch (err) {
      notify('error', 'Não foi possível excluir', err instanceof Error ? err.message : 'Verifique vínculos ativos.');
    }
  };

  const filteredAnimals = animals.filter((animal) => {
    if (speciesFilter !== 'all' && animal.species !== speciesFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const tutor = tutors.find((t) => t.id === animal.tutorId);
      return (
        animal.name.toLowerCase().includes(q) ||
        animal.breed.toLowerCase().includes(q) ||
        animal.microchip?.toLowerCase().includes(q) ||
        tutor?.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getTutor = (tutorId: string) => tutors.find((t) => t.id === tutorId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Animais & Pacientes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Cadastro clínico de pacientes vinculados aos seus tutores, com espécie, peso, microchip e alergias.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Paciente</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por paciente, raça, microchip ou tutor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-slate-500 shrink-0 font-medium">Espécie:</span>
          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-700 w-full sm:w-auto"
          >
            <option value="all">Todas as Espécies</option>
            <option value="Canina">Canina</option>
            <option value="Felina">Felina</option>
            <option value="Equina">Equina</option>
            <option value="Aves">Aves</option>
            <option value="Silvestre">Silvestre</option>
            <option value="Outros">Outros</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredAnimals.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
            <Dog className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">Nenhum paciente encontrado.</p>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-3 text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
            >
              + Cadastrar novo paciente
            </button>
          </div>
        ) : (
          filteredAnimals.map((animal) => {
            const tutor = getTutor(animal.tutorId);

            return (
              <div
                key={animal.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 min-w-0"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                        <Dog className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-slate-900 leading-tight truncate">
                          {animal.name}
                        </h2>
                        <span className="text-xs text-slate-500 block truncate">
                          {animal.species} · {animal.breed}
                        </span>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono text-slate-500 font-semibold shrink-0 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100">
                      {calculateAge(animal.birthDate)}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                      <span>Sexo: <strong>{animal.sex}</strong></span>
                      <span>Peso: <strong className="font-mono">{animal.weightKg} kg</strong></span>
                      <span>Castrado: <strong>{animal.isNeutered ? 'Sim' : 'Não'}</strong></span>
                    </div>

                    <div className="text-slate-600 truncate">
                      Tutor: <strong className="text-slate-800">{tutor?.name || 'Tutor não encontrado'}</strong>
                    </div>

                    {animal.microchip && (
                      <div className="text-[11px] text-slate-500 font-mono truncate">
                        Microchip: {animal.microchip}
                      </div>
                    )}

                    {animal.allergies && (
                      <div className="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100 break-words">
                        Alergia: {animal.allergies}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateToRecords(animal.id)}
                      className="px-3.5 py-2 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl font-bold flex items-center gap-1.5 transition-colors min-h-[40px] cursor-pointer"
                      title="Abrir Prontuário Clínico"
                    >
                      <ClipboardList className="w-4 h-4" />
                      <span>Prontuário</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigateToAgendaWithAnimal(animal)}
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
                      title="Agendar Consulta"
                    >
                      <CalendarPlus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(animal)}
                      className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
                      title="Editar dados do paciente"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {(userRole === 'admin' || userRole === 'recepcionista') && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(animal)}
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
                        title="Excluir paciente"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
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
                  {editingAnimal ? 'Editar Cadastro do Paciente' : 'Cadastrar Novo Paciente'}
                </h3>
                <p className="text-xs text-slate-500">
                  Associe ao tutor e informe espécie, raça, sexo e informações clínicas.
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
                <label className="block font-semibold text-slate-700 mb-1">Tutor Responsável *</label>
                <select
                  required
                  value={formTutorId}
                  onChange={(e) => setFormTutorId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="">Selecione o tutor...</option>
                  {tutors.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} (CPF: {t.cpf})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nome do Paciente *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ex: Bento"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Espécie *</label>
                  <select
                    value={formSpecies}
                    onChange={(e) => setFormSpecies(e.target.value as Species)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="Canina">Canina</option>
                    <option value="Felina">Felina</option>
                    <option value="Equina">Equina</option>
                    <option value="Aves">Aves</option>
                    <option value="Silvestre">Silvestre</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Raça *</label>
                  <input
                    type="text"
                    required
                    value={formBreed}
                    onChange={(e) => setFormBreed(e.target.value)}
                    placeholder="Ex: Golden Retriever ou SRD"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sexo *</label>
                  <select
                    value={formSex}
                    onChange={(e) => setFormSex(e.target.value as AnimalSex)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="Macho">Macho</option>
                    <option value="Fêmea">Fêmea</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nascimento *</label>
                  <input
                    type="date"
                    required
                    value={formBirthDate}
                    onChange={(e) => setFormBirthDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formWeightKg}
                    onChange={(e) => setFormWeightKg(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pelagem / Cor</label>
                  <input
                    type="text"
                    value={formCoatColor}
                    onChange={(e) => setFormCoatColor(e.target.value)}
                    placeholder="Ex: Dourado"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 sm:pt-4">
                  <input
                    type="checkbox"
                    checked={formIsNeutered}
                    onChange={(e) => setFormIsNeutered(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>Paciente castrado</span>
                </label>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Número do Microchip</label>
                  <input
                    type="text"
                    value={formMicrochip}
                    onChange={(e) => setFormMicrochip(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Alergias / Restrições Clínicas</label>
                <input
                  type="text"
                  value={formAllergies}
                  onChange={(e) => setFormAllergies(e.target.value)}
                  placeholder="Ex: Sensibilidade a medicamentos ou alimentos"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Observações Gerais</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Comportamento, manejo especial..."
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
                  <span>{editingAnimal ? 'Salvar Alterações' : 'Cadastrar Paciente'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
