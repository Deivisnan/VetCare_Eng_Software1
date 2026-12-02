import React, { useEffect, useState } from 'react';
import { KeyRound, Mail, CheckCircle2, ArrowRight, X, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { ApiService } from '../services/api';

interface PasswordResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
}

export const PasswordResetModal: React.FC<PasswordResetModalProps> = ({
  isOpen,
  onClose,
  defaultEmail = '',
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState(defaultEmail);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [serverCodeHint, setServerCodeHint] = useState<string | undefined>();
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmail(defaultEmail);
      setErrorMessage('');
    }
  }, [isOpen, defaultEmail]);

  if (!isOpen) return null;

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email.trim()) return;

    setLoading(true);
    try {
      const res = await ApiService.forgotPassword(email.trim());
      setServerCodeHint(res.verificationCode);
      setStep(2);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Não foi possível solicitar a recuperação.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (resetCode.trim().length !== 6) {
      setErrorMessage('Informe o código de verificação de 6 dígitos.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('A nova senha deve conter no mínimo 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      await ApiService.resetPassword(email.trim(), resetCode.trim(), newPassword);
      setStep(3);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao redefinir a senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    setStep(1);
    setResetCode('');
    setNewPassword('');
    setConfirmPassword('');
    setServerCodeHint(undefined);
    setErrorMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="password-reset-title"
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden p-6 space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 id="password-reset-title" className="text-base font-bold text-slate-900">
                Recuperação de Senha
              </h3>
              <p className="text-[11px] text-slate-500">
                Redefina sua credencial de acesso com segurança.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleFinish}
            aria-label="Fechar modal"
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <p className="text-slate-600 leading-relaxed">
              Informe o e-mail institucional cadastrado na clínica para gerar o código de verificação temporário.
            </p>

            <div>
              <label htmlFor="reset-email" className="block font-semibold text-slate-700 mb-1.5">
                E-mail Institucional *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@vetcareclinic.com.br"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleFinish}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Gerar Código</span>
                {!loading && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-xl text-emerald-950 text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Código de verificação emitido para {email}</span>
              </div>
              <p className="text-emerald-800/90">
                O código possui validade de 15 minutos e uso único.
              </p>
              {serverCodeHint && (
                <p className="pt-1 font-mono font-bold text-xs text-emerald-900">
                  Código emitido pelo servidor: <span className="tracking-widest bg-white px-2 py-0.5 rounded border border-emerald-200">{serverCodeHint}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reset-code" className="block font-semibold text-slate-700 mb-1">
                Código de 6 Dígitos *
              </label>
              <input
                id="reset-code"
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl font-mono text-center tracking-[0.35em] text-base font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-password" className="block font-semibold text-slate-700 mb-1">
                  Nova Senha *
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block font-semibold text-slate-700 mb-1">
                  Confirmar Senha *
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage('');
                  setStep(1);
                }}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Confirmar Redefinição</span>
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="py-4 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Senha Atualizada com Sucesso</h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              Sua nova senha foi criptografada e salva no banco de dados. Você já pode acessar sua conta normalmente.
            </p>
            <button
              type="button"
              onClick={handleFinish}
              className="mt-2 w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm cursor-pointer"
            >
              Voltar para o Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
