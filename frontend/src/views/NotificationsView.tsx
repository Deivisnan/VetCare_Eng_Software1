import React, { useEffect, useState } from 'react';
import {
  Send,
  MessageSquare,
  Mail,
  Clock,
  ExternalLink,
  Smartphone,
  Loader2,
} from 'lucide-react';
import { NotificationLog, Tutor, Animal, Appointment, VaccinationRecord } from '../types';
import { ApiService } from '../services/api';
import { useFeedback } from '../components/FeedbackProvider';
import { formatDate, formatDateTime } from '../utils/formatters';

interface NotificationsViewProps {
  notifications: NotificationLog[];
  tutors: Tutor[];
  animals: Animal[];
  appointments: Appointment[];
  vaccinations: VaccinationRecord[];
  onDataChanged: () => void;
  initialParams?: {
    tutorId?: string;
    animalId?: string;
    vaccineName?: string;
    dueDate?: string;
  };
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  tutors,
  animals,
  appointments,
  onDataChanged,
  initialParams,
}) => {
  const { notify } = useFeedback();
  const [selectedTutorId, setSelectedTutorId] = useState(initialParams?.tutorId || tutors[0]?.id || '');
  const [selectedAnimalId, setSelectedAnimalId] = useState(initialParams?.animalId || '');
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [templateType, setTemplateType] = useState<
    'lembrete_consulta' | 'alerta_vacinacao' | 'confirmacao_agendamento' | 'custom'
  >(initialParams?.vaccineName ? 'alerta_vacinacao' : 'lembrete_consulta');

  const [customMessage, setCustomMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (initialParams?.tutorId) {
      setSelectedTutorId(initialParams.tutorId);
    } else if (!selectedTutorId && tutors.length > 0) {
      setSelectedTutorId(tutors[0].id);
    }
    if (initialParams?.animalId) setSelectedAnimalId(initialParams.animalId);
    if (initialParams?.vaccineName) setTemplateType('alerta_vacinacao');
  }, [initialParams, tutors, selectedTutorId]);

  const selectedTutor = tutors.find((t) => t.id === selectedTutorId);
  const tutorAnimals = animals.filter((a) => a.tutorId === selectedTutorId);
  const selectedAnimal = animals.find((a) => a.id === selectedAnimalId) || tutorAnimals[0];

  const generatedMessage = React.useMemo(() => {
    if (templateType === 'custom') return customMessage;

    const tutorFirstName = selectedTutor ? selectedTutor.name.split(' ')[0] : 'Tutor';
    const petName = selectedAnimal ? selectedAnimal.name : 'seu pet';

    if (templateType === 'lembrete_consulta') {
      const petApt = appointments.find((a) => a.animalId === selectedAnimal?.id && a.status === 'Agendada');
      const dateText = petApt ? `${formatDate(petApt.date)} às ${petApt.time}` : 'em breve';
      return `Olá, ${tutorFirstName}! Lembramos da consulta agendada para ${petName} na VetCare para o dia ${dateText}. Por favor, chegue com 10 minutos de antecedência.`;
    }

    if (templateType === 'alerta_vacinacao') {
      const vacName = initialParams?.vaccineName || 'V10 Polivalente';
      const dueDate = initialParams?.dueDate ? formatDate(initialParams.dueDate) : 'este mês';
      return `Olá, ${tutorFirstName}! A vacina ${vacName} de ${petName} está prevista para ${dueDate}. A imunização em dia é essencial para a saúde do paciente. Deseja agendar o reforço?`;
    }

    return `Olá, ${tutorFirstName}! Confirmamos o agendamento de ${petName} na VetCare Centro Clínico Veterinário. Nossa equipe estará pronta para atendê-los.`;
  }, [templateType, selectedTutor, selectedAnimal, appointments, initialParams, customMessage]);

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTutor) {
      notify('warning', 'Selecione o tutor', 'Escolha o destinatário antes de enviar a notificação.');
      return;
    }
    if (!generatedMessage.trim()) {
      notify('warning', 'Mensagem vazia', 'Escreva o conteúdo da mensagem.');
      return;
    }

    setIsSending(true);
    try {
      const notifType: NotificationLog['type'] =
        templateType === 'custom' ? 'lembrete_consulta' : templateType;
      const title =
        templateType === 'alerta_vacinacao'
          ? `Alerta de Vacinação - ${selectedAnimal?.name || selectedTutor.name}`
          : templateType === 'confirmacao_agendamento'
            ? `Confirmação de Agendamento - ${selectedAnimal?.name || selectedTutor.name}`
            : `Lembrete de Consulta - ${selectedAnimal?.name || selectedTutor.name}`;

      await ApiService.createNotification({
        tutorId: selectedTutor.id,
        animalId: selectedAnimal?.id,
        type: notifType,
        channel,
        title,
        message: generatedMessage.trim(),
      });
      notify('success', 'Notificação enviada', `Registro salvo no histórico de comunicação para ${selectedTutor.name}.`);
      onDataChanged();
    } catch (err) {
      notify('error', 'Erro ao registrar envio', err instanceof Error ? err.message : 'Tente novamente.');
    } finally {
      setIsSending(false);
    }
  };

  const handleOpenWhatsAppWeb = () => {
    if (!selectedTutor) return;
    const cleanNumber = selectedTutor.phone.replace(/\D/g, '');
    const fullNumber = cleanNumber.startsWith('55') ? cleanNumber : `55${cleanNumber}`;
    const encoded = encodeURIComponent(generatedMessage);
    window.open(`https://wa.me/${fullNumber}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Central de Notificações ao Tutor
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Disparo de lembretes de consultas agendadas, confirmações e alertas preventivos de vacinação.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Send className="w-4 h-4 text-emerald-600" />
            <span>Configurar Disparo de Notificação</span>
          </h2>

          <form onSubmit={handleSendNotification} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tutor Destinatário *</label>
              <select
                required
                value={selectedTutorId}
                onChange={(e) => {
                  setSelectedTutorId(e.target.value);
                  setSelectedAnimalId('');
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                {tutors.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · Tel: {t.phone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Paciente</label>
              <select
                value={selectedAnimalId}
                onChange={(e) => setSelectedAnimalId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="">Selecione o paciente...</option>
                {tutorAnimals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.species} · {a.breed})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Canal de Envio *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChannel('whatsapp')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 transition-colors cursor-pointer ${
                    channel === 'whatsapp'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>WhatsApp Direto</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 transition-colors cursor-pointer ${
                    channel === 'email'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>E-mail Institucional</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tipo de Notificação</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'lembrete_consulta', title: 'Lembrete de Consulta', desc: 'Data, horário e orientações' },
                  { id: 'alerta_vacinacao', title: 'Alerta de Vacinação', desc: 'Reforços a vencer ou atrasados' },
                  { id: 'confirmacao_agendamento', title: 'Confirmação de Agenda', desc: 'Confirmação imediata de horário' },
                  { id: 'custom', title: 'Mensagem Personalizada', desc: 'Texto livre redigido pela equipe' },
                ].map((tpl) => (
                  <button
                    type="button"
                    key={tpl.id}
                    onClick={() => setTemplateType(tpl.id as typeof templateType)}
                    className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      templateType === tpl.id
                        ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 font-semibold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block font-semibold">{tpl.title}</span>
                    <span className="text-[10px] text-slate-500">{tpl.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {templateType === 'custom' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Texto da Notificação *</label>
                <textarea
                  rows={4}
                  required
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Digite a mensagem para o tutor..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl resize-none"
                />
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {channel === 'whatsapp' && (
                <button
                  type="button"
                  onClick={handleOpenWhatsAppWeb}
                  className="px-3.5 py-2.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir no WhatsApp Web</span>
                </button>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="ml-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Registrar & Enviar Notificação</span>
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-slate-500" />
                Pré-visualização
              </span>
              <span className="text-[11px] font-mono text-slate-400 capitalize">{channel}</span>
            </div>

            {channel === 'whatsapp' ? (
              <div className="bg-[#EFEAE2] p-4 rounded-xl border border-slate-300 min-h-[190px] flex flex-col justify-end space-y-2">
                <div className="bg-white/85 text-[10px] text-slate-600 text-center py-1 rounded px-2 self-center font-medium">
                  {selectedTutor?.name} ({selectedTutor?.phone})
                </div>
                <div className="bg-[#DCF8C6] p-3 rounded-xl rounded-tr-none shadow-2xs text-xs text-slate-900 max-w-[92%] self-end space-y-1">
                  <p className="leading-relaxed whitespace-pre-wrap break-words">{generatedMessage}</p>
                  <div className="text-[10px] text-slate-500 text-right font-mono">
                    {new Date().toTimeString().slice(0, 5)} · <span className="text-emerald-700 font-bold">✓✓</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="border-b border-slate-200 pb-2 text-[11px] text-slate-600 space-y-0.5 break-all">
                  <p><strong>De:</strong> VetCare Centro Clínico &lt;contato@vetcareclinic.com.br&gt;</p>
                  <p><strong>Para:</strong> {selectedTutor?.name} &lt;{selectedTutor?.email || '—'}&gt;</p>
                  <p><strong>Assunto:</strong> VetCare — Comunicado sobre {selectedAnimal?.name || 'atendimento'}</p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-100 text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                  {generatedMessage}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              Histórico de Envios ({notifications.length})
            </h3>

            <div className="space-y-2.5 max-h-[320px] overflow-y-auto divide-y divide-slate-100 text-xs">
              {notifications.length === 0 ? (
                <p className="text-slate-400 py-4 text-center">Nenhuma notificação registrada ainda.</p>
              ) : (
                notifications.map((notif) => {
                  const tut = tutors.find((t) => t.id === notif.tutorId);
                  const anim = animals.find((a) => a.id === notif.animalId);
                  return (
                    <div key={notif.id} className="pt-2.5 first:pt-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800 min-w-0 truncate">
                          {notif.channel === 'whatsapp' ? (
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <Mail className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          )}
                          <span className="truncate">{tut?.name}</span>
                          {anim && <span className="text-slate-400 font-normal shrink-0">({anim.name})</span>}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {formatDateTime(notif.sentAt)}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-1 line-clamp-2">{notif.message}</p>
                      <div className="mt-1 flex items-center gap-2 text-[10px]">
                        <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                          {notif.status}
                        </span>
                        <span className="text-slate-400 capitalize">{notif.channel}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
