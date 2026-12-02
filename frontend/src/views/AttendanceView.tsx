import React, { useEffect, useState } from 'react';
import {
  Stethoscope,
  Activity,
  Thermometer,
  Syringe,
  FileText,
  Save,
  Plus,
  Trash2,
  Calendar,
  Dog,
  Loader2,
} from 'lucide-react';
import {
  Appointment,
  Animal,
  Tutor,
  Veterinarian,
  PrescriptionItem,
} from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { formatDate, calculateAge } from '../utils/formatters';

interface AttendanceViewProps {
  currentAppointment?: Appointment;
  appointments: Appointment[];
  animals: Animal[];
  tutors: Tutor[];
  vets: Veterinarian[];
  currentVetId: string;
  onFinishAttendance: () => void;
  onSelectAppointmentToAttend: (apt: Appointment) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  currentAppointment,
  appointments,
  animals,
  tutors,
  vets,
  currentVetId,
  onFinishAttendance,
  onSelectAppointmentToAttend,
}) => {
  const { notify } = useFeedback();
  const [isSaving, setIsSaving] = useState(false);

  const pendingAppointments = appointments.filter(
    (a) => a.status === 'Agendada' || a.status === 'Em Atendimento'
  );

  const activeAnimal = currentAppointment
    ? animals.find((a) => a.id === currentAppointment.animalId)
    : null;
  const activeTutor = activeAnimal
    ? tutors.find((t) => t.id === activeAnimal.tutorId)
    : null;
  const activeVet = vets.find((v) => v.id === (currentAppointment?.vetId || currentVetId)) || vets[0];

  // Clinical Attendance Form State
  const [chiefComplaint, setChiefComplaint] = useState(currentAppointment?.reason || '');
  const [anamnesis, setAnamnesis] = useState('');

  // Physical Exam
  const [temperatureC, setTemperatureC] = useState<string>('38.5');
  const [weightKg, setWeightKg] = useState<string>(activeAnimal ? String(activeAnimal.weightKg) : '10');
  const [heartRateBpm, setHeartRateBpm] = useState<string>('90');
  const [respiratoryRateRpm, setRespiratoryRateRpm] = useState<string>('24');
  const [mucosa, setMucosa] = useState<'Normocoradas' | 'Pálidas' | 'Ictéricas' | 'Cianóticas' | 'Congestas'>('Normocoradas');
  const [hydration, setHydration] = useState<'Normal' | 'Desidratado leve (5%)' | 'Desidratado moderado (7-8%)' | 'Desidratado grave (>10%)'>('Normal');
  const [physicalExamNotes, setPhysicalExamNotes] = useState('');

  // Diagnosis & Conduct
  const [diagnosis, setDiagnosis] = useState('');
  const [proceduresText, setProceduresText] = useState('Consulta clínica geral');
  const [clinicalConduct, setClinicalConduct] = useState('');

  // Integrated Vaccine Form
  const [includeVaccine, setIncludeVaccine] = useState(false);
  const [vacName, setVacName] = useState('V10 Polivalente Canina');
  const [vacBatch, setVacBatch] = useState('LOTE-2026-');
  const [vacNextDoseDate, setVacNextDoseDate] = useState(() => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    return nextYear.toISOString().split('T')[0];
  });

  // Integrated Prescription
  const [includePrescription, setIncludePrescription] = useState(false);
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([
    {
      id: 'item-1',
      medication: '',
      dosage: '',
      route: 'Oral',
      frequency: 'A cada 12 horas',
      duration: 'Por 7 dias',
      instructions: '',
    },
  ]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    if (currentAppointment) {
      setChiefComplaint(currentAppointment.reason || '');
    }
    if (activeAnimal) {
      setWeightKg(String(activeAnimal.weightKg));
    }
  }, [currentAppointment, activeAnimal]);

  const handleAddMedication = () => {
    setPrescriptionItems([
      ...prescriptionItems,
      {
        id: `item-${Date.now()}`,
        medication: '',
        dosage: '',
        route: 'Oral',
        frequency: 'A cada 24 horas',
        duration: 'Por 5 dias',
        instructions: '',
      },
    ]);
  };

  const handleRemoveMedication = (id: string) => {
    if (prescriptionItems.length === 1) return;
    setPrescriptionItems(prescriptionItems.filter((item) => item.id !== id));
  };

  const handleUpdateMedication = (id: string, field: keyof PrescriptionItem, val: string) => {
    setPrescriptionItems(
      prescriptionItems.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAnimal || !activeVet) return;
    if (!diagnosis.trim()) {
      notify('warning', 'Diagnóstico obrigatório', 'Informe o diagnóstico clínico ou hipótese diagnóstica.');
      return;
    }

    setIsSaving(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const nowTime = new Date().toTimeString().slice(0, 5);
      const validItems = prescriptionItems.filter((i) => i.medication.trim().length > 0);
      const numericWeight = Number(weightKg);

      await ApiService.finalizeAttendance({
        record: {
          appointmentId: currentAppointment?.id,
          animalId: activeAnimal.id,
          vetId: activeVet.id,
          date: `${todayStr} ${nowTime}`,
          chiefComplaint: chiefComplaint.trim() || 'Atendimento clínico',
          anamnesis: anamnesis.trim(),
          physicalExam: {
            temperatureC: Number(temperatureC) || undefined,
            weightKg: numericWeight || undefined,
            heartRateBpm: Number(heartRateBpm) || undefined,
            respiratoryRateRpm: Number(respiratoryRateRpm) || undefined,
            mucosa,
            hydration,
            notes: physicalExamNotes.trim() || undefined,
          },
          diagnosis: diagnosis.trim(),
          proceduresDone: proceduresText
            .split('\n')
            .map((p) => p.trim())
            .filter((p) => p.length > 0),
          clinicalConduct: clinicalConduct.trim(),
        },
        vaccination:
          includeVaccine && vacName.trim()
            ? {
                animalId: activeAnimal.id,
                vaccineName: vacName.trim(),
                batchNumber: vacBatch.trim() || 'S/L',
                applicationDate: todayStr,
                nextDoseDate: vacNextDoseDate,
                vetId: activeVet.id,
                status: 'Aplicada',
                notes: `Aplicada durante atendimento clínico (${diagnosis.trim()})`,
              }
            : undefined,
        prescription:
          includePrescription && validItems.length > 0
            ? {
                animalId: activeAnimal.id,
                vetId: activeVet.id,
                date: todayStr,
                items: validItems.map((item) => ({
                  ...item,
                  dosage: item.dosage.trim() || 'Conforme orientação',
                  frequency: item.frequency.trim() || 'A cada 12 horas',
                  duration: item.duration.trim() || 'Por 7 dias',
                })),
                specialInstructions: specialInstructions.trim() || undefined,
              }
            : undefined,
        updateAnimalWeightKg: numericWeight > 0 && numericWeight !== activeAnimal.weightKg ? numericWeight : undefined,
      });

      notify('success', 'Atendimento concluído', 'Prontuário clínico salvo com sucesso no PostgreSQL.');
      onFinishAttendance();
    } catch (err) {
      notify('error', 'Erro ao finalizar atendimento', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!currentAppointment || !activeAnimal) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Consultório · Atendimento Clínico
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Selecione uma consulta agendada na fila de espera para iniciar o atendimento médico veterinário.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-emerald-600" />
            <span>Fila de Espera / Consultas para Atendimento</span>
          </h2>

          {pendingAppointments.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-semibold text-slate-700">Nenhum paciente aguardando atendimento no momento.</p>
              <p className="text-xs text-slate-400 mt-1">Novas consultas podem ser marcadas na aba Agenda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingAppointments.map((apt) => {
                const anim = animals.find((a) => a.id === apt.animalId);
                const tut = tutors.find((t) => t.id === apt.tutorId);
                const vet = vets.find((v) => v.id === apt.vetId);

                return (
                  <div
                    key={apt.id}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/20 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-base text-slate-900 truncate">{anim?.name}</span>
                        <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 shrink-0">
                          {formatDate(apt.date)} · {apt.time}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 mt-1.5 space-y-0.5">
                        <p>
                          Espécie / Raça: <strong className="text-slate-700">{anim?.species} · {anim?.breed}</strong>
                        </p>
                        <p>
                          Tutor: <strong className="text-slate-700">{tut?.name}</strong> ({tut?.phone})
                        </p>
                        <p>
                          Veterinário: <strong className="text-emerald-800">{vet?.name}</strong>
                        </p>
                        <p className="text-slate-600 mt-1">
                          Queixa: <em>{apt.reason}</em>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectAppointmentToAttend(apt)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>Iniciar Atendimento Clínico</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <Dog className="w-7 h-7" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{activeAnimal.name}</h1>
              <span className="text-xs text-slate-500 font-medium">
                ({activeAnimal.species} · {activeAnimal.breed} · {activeAnimal.sex})
              </span>
              <span className="text-xs bg-emerald-50 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
                Em Atendimento Clínico
              </span>
            </div>

            <div className="mt-1.5 text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Idade: <strong>{calculateAge(activeAnimal.birthDate)}</strong></span>
              <span>·</span>
              <span>Tutor: <strong>{activeTutor?.name}</strong> ({activeTutor?.phone})</span>
              <span>·</span>
              <span>Veterinário: <strong className="text-emerald-800">{activeVet?.name} ({activeVet?.crmv})</strong></span>
              {activeAnimal.allergies && (
                <>
                  <span>·</span>
                  <span className="text-rose-700 font-semibold">Alergias: {activeAnimal.allergies}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onFinishAttendance}
          className="text-xs text-slate-600 hover:text-slate-900 border border-slate-200 px-3.5 py-2 rounded-xl self-start md:self-center font-semibold cursor-pointer shrink-0"
        >
          Voltar para Fila
        </button>
      </div>

      <form onSubmit={handleSaveAttendance} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Activity className="w-4 h-4 text-emerald-600" />
            <span>1. Anamnese & Queixa Principal</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Queixa Principal relatada pelo tutor *
              </label>
              <input
                type="text"
                required
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder="Ex: Claudicação intermitente há 3 dias..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Anamnese Geral (Apetite, Hidratação, Fezes, Urina, Comportamento)
              </label>
              <textarea
                rows={2}
                value={anamnesis}
                onChange={(e) => setAnamnesis(e.target.value)}
                placeholder="Descreva o histórico clínico relatado..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Thermometer className="w-4 h-4 text-emerald-600" />
            <span>2. Exame Físico & Parâmetros Vitais</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Temperatura (°C)</label>
              <input
                type="number"
                step="0.1"
                value={temperatureC}
                onChange={(e) => setTemperatureC(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
              <span className="text-[10px] text-slate-400">Ref: 38.0 - 39.2°C</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Peso Atual (kg)</label>
              <input
                type="number"
                step="0.01"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
              <span className="text-[10px] text-slate-400">Atualiza ficha</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Freq. Cardíaca</label>
              <input
                type="number"
                value={heartRateBpm}
                onChange={(e) => setHeartRateBpm(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
              <span className="text-[10px] text-slate-400">BPM (70 - 140)</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Freq. Resp.</label>
              <input
                type="number"
                value={respiratoryRateRpm}
                onChange={(e) => setRespiratoryRateRpm(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
              <span className="text-[10px] text-slate-400">RPM (18 - 34)</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mucosas</label>
              <select
                value={mucosa}
                onChange={(e) => setMucosa(e.target.value as typeof mucosa)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="Normocoradas">Normocoradas</option>
                <option value="Pálidas">Pálidas</option>
                <option value="Ictéricas">Ictéricas</option>
                <option value="Cianóticas">Cianóticas</option>
                <option value="Congestas">Congestas</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hidratação</label>
              <select
                value={hydration}
                onChange={(e) => setHydration(e.target.value as typeof hydration)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="Normal">Normal</option>
                <option value="Desidratado leve (5%)">Leve (5%)</option>
                <option value="Desidratado moderado (7-8%)">Moderado (7-8%)</option>
                <option value="Desidratado grave (>10%)">Grave (&gt;10%)</option>
              </select>
            </div>
          </div>

          <div className="text-xs pt-1">
            <label className="block font-semibold text-slate-700 mb-1">
              Achados do Exame Físico (Ausculta, Palpação, Linfonodos, Pele)
            </label>
            <textarea
              rows={2}
              value={physicalExamNotes}
              onChange={(e) => setPhysicalExamNotes(e.target.value)}
              placeholder="Descreva os achados clínicos relevantes..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Stethoscope className="w-4 h-4 text-emerald-600" />
            <span>3. Diagnóstico Clínico & Conduta Terapêutica</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Diagnóstico Definitivo ou Hipótese Diagnóstica *
              </label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Ex: Gastroenterite aguda transitória"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Procedimentos Realizados (um por linha)
              </label>
              <textarea
                rows={2}
                value={proceduresText}
                onChange={(e) => setProceduresText(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-slate-700 mb-1">
              Conduta Clínica e Recomendações ao Tutor
            </label>
            <textarea
              rows={2}
              value={clinicalConduct}
              onChange={(e) => setClinicalConduct(e.target.value)}
              placeholder="Descreva orientações domiciliares e previsão de retorno..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Syringe className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-bold text-slate-900">Registrar Vacinação Aplicada</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={includeVaccine}
                onChange={(e) => setIncludeVaccine(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span>Aplicar vacina neste atendimento</span>
            </label>
          </div>

          {includeVaccine && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vacina *</label>
                <input
                  type="text"
                  value={vacName}
                  onChange={(e) => setVacName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lote</label>
                <input
                  type="text"
                  value={vacBatch}
                  onChange={(e) => setVacBatch(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Próxima Dose *</label>
                <input
                  type="date"
                  value={vacNextDoseDate}
                  onChange={(e) => setVacNextDoseDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-bold text-slate-900">Emitir Receita & Prescrição Médica</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={includePrescription}
                onChange={(e) => setIncludePrescription(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span>Incluir receita de medicamentos</span>
            </label>
          </div>

          {includePrescription && (
            <div className="space-y-4 pt-1">
              <div className="space-y-3">
                {prescriptionItems.map((item, index) => (
                  <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">Medicamento #{index + 1}</span>
                      {prescriptionItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedication(item.id)}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          title="Remover item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Medicamento *</label>
                        <input
                          type="text"
                          value={item.medication}
                          onChange={(e) => handleUpdateMedication(item.id, 'medication', e.target.value)}
                          placeholder="Ex: Amoxicilina + Clavulanato 250mg"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Dosagem</label>
                        <input
                          type="text"
                          value={item.dosage}
                          onChange={(e) => handleUpdateMedication(item.id, 'dosage', e.target.value)}
                          placeholder="Ex: 1 comprimido"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Via</label>
                        <select
                          value={item.route}
                          onChange={(e) => handleUpdateMedication(item.id, 'route', e.target.value)}
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="Oral">Oral</option>
                          <option value="Tópica">Tópica</option>
                          <option value="Subcutânea">Subcutânea</option>
                          <option value="Intramuscular">Intramuscular</option>
                          <option value="Intravenosa">Intravenosa</option>
                          <option value="Oftálmica">Oftálmica</option>
                          <option value="Otológica">Otológica</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Frequência</label>
                        <input
                          type="text"
                          value={item.frequency}
                          onChange={(e) => handleUpdateMedication(item.id, 'frequency', e.target.value)}
                          placeholder="Ex: A cada 12 horas"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Duração</label>
                        <input
                          type="text"
                          value={item.duration}
                          onChange={(e) => handleUpdateMedication(item.id, 'duration', e.target.value)}
                          placeholder="Ex: Por 7 dias"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Instruções</label>
                        <input
                          type="text"
                          value={item.instructions || ''}
                          onChange={(e) => handleUpdateMedication(item.id, 'instructions', e.target.value)}
                          placeholder="Ex: Junto à refeição"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddMedication}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar outro medicamento</span>
              </button>

              <div className="text-xs pt-1">
                <label className="block font-semibold text-slate-700 mb-1">Orientações Especiais</label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Recomendações complementares da receita..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onFinishAttendance}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar / Sair
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Finalizar Atendimento & Salvar Prontuário</span>
          </button>
        </div>
      </form>
    </div>
  );
};
