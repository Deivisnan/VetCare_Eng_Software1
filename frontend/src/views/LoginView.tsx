import React, { useState } from 'react';
import {
  Stethoscope,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Activity,
  CalendarCheck,
  FileHeart,
  AlertCircle,
} from 'lucide-react';
import { ClinicConfig, User } from '../types';
import { ApiService } from '../services/api';
import { PasswordResetModal } from '../components/PasswordResetModal';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
  clinicConfig: ClinicConfig | null;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, clinicConfig }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Informe seu e-mail institucional e senha de acesso.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { user } = await ApiService.login(email.trim(), password);
      onLoginSuccess(user);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Não foi possível autenticar. Verifique suas credenciais.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const clinicName = clinicConfig?.clinicName || 'VetCare Centro Clínico & Hospital Veterinário';
  const techResp = clinicConfig?.technicalResponsible;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row relative overflow-hidden">
      {/* Left Brand Showcase Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[55%] relative flex-col justify-between p-12 xl:p-16 text-white bg-gradient-to-br from-slate-950 via-emerald-950/90 to-teal-950 overflow-hidden">
        {/* Subtle Architectural Grid + Ambient Glow */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 right-0 w-[28rem] h-[28rem] rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 backdrop-blur-md flex items-center justify-center text-emerald-300 shadow-lg">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight text-white block leading-none">
              VetCare
            </span>
            <span className="text-xs text-emerald-300/80 font-medium">
              Plataforma Clínica & Hospitalar Veterinária
            </span>
          </div>
        </div>

        {/* Center Value Proposition */}
        <div className="relative z-10 max-w-xl space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Gestão Integrada · Prontuário Eletrônico & Controle Clínico</span>
          </div>

          <h1 className="text-4xl xl:text-[2.75rem] font-extrabold tracking-tight leading-[1.12] text-white">
            Precisão clínica e agilidade operacional em cada atendimento.
          </h1>

          <p className="text-sm xl:text-base text-slate-300 leading-relaxed">
            Centralize agendamentos, prontuários eletrônicos, protocolos vacinais, receituário digital e gestão financeira em um único ambiente seguro e de alta disponibilidade.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xs space-y-2">
              <CalendarCheck className="w-5 h-5 text-emerald-400" />
              <div className="text-xs font-bold text-white">Agenda Inteligente</div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Prevenção de conflitos e controle em tempo real por especialista.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xs space-y-2">
              <FileHeart className="w-5 h-5 text-teal-400" />
              <div className="text-xs font-bold text-white">Prontuário Unificado</div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Anamnese, exames físicos, vacinas e receitas integrados.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xs space-y-2">
              <Activity className="w-5 h-5 text-sky-400" />
              <div className="text-xs font-bold text-white">Auditoria & Caixa</div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Recibos sequenciais, relatórios e governança por perfil RBAC.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Metadata */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
          <div>
            <p className="font-semibold text-slate-200">{clinicName}</p>
            {techResp && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                Responsável Técnica: {techResp.name} · {techResp.crmv}
              </p>
            )}
          </div>
          <span className="font-mono text-[11px] text-emerald-400/80">v2.0</span>
        </div>
      </div>

      {/* Right Authentication Column */}
      <div className="flex-1 flex flex-col justify-center items-center px-5 py-10 sm:px-10 bg-slate-50 relative">
        <div className="w-full max-w-md space-y-7">
          {/* Mobile Brand Header */}
          <div className="lg:hidden text-center space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/25">
              <Stethoscope className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">VetCare</h1>
              <p className="text-xs text-slate-500 mt-0.5">{clinicName}</p>
            </div>
          </div>

          {/* Auth Card */}
          <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-xl shadow-slate-900/5 border border-slate-200/80 space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Acesso ao Sistema
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Insira suas credenciais institucionais para acessar o ambiente clínico.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  E-mail Institucional
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@vetcareclinic.com.br"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                    Senha de Acesso
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsResetOpen(true)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-50/70 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Visualizar senha'}
                    className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar no Sistema</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Conexão segura · JWT + PostgreSQL
              </span>
              <span>Acesso restrito</span>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            © {new Date().getFullYear()} {clinicName}. Todos os direitos reservados.
          </p>
        </div>
      </div>

      <PasswordResetModal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        defaultEmail={email}
      />
    </div>
  );
};
