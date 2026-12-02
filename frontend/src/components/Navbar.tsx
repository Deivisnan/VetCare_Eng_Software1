import React, { useEffect, useRef } from 'react';
import {
  Stethoscope,
  LogOut,
  Shield,
  UserCheck,
  HeartHandshake,
  RefreshCw,
  Type,
  Database,
} from 'lucide-react';
import { ClinicConfig, User as UserType } from '../types';

interface NavbarProps {
  currentUser: UserType;
  clinicConfig: ClinicConfig | null;
  onLogout: () => void;
  onRefreshData: () => void;
  isSyncing: boolean;
  dbOnline: boolean;
  pendingVaccineCount: number;
  todayAppointmentCount: number;
  isEasyMode: boolean;
  onToggleEasyMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  clinicConfig,
  onLogout,
  onRefreshData,
  isSyncing,
  dbOnline,
  pendingVaccineCount,
  todayAppointmentCount,
  isEasyMode,
  onToggleEasyMode,
}) => {
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return { label: 'Administrador', icon: Shield, style: 'text-amber-800 bg-amber-50 border-amber-200' };
      case 'veterinario':
        return { label: 'Veterinário(a)', icon: Stethoscope, style: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
      case 'recepcionista':
        return { label: 'Recepção', icon: HeartHandshake, style: 'text-sky-800 bg-sky-50 border-sky-200' };
      default:
        return { label: role, icon: UserCheck, style: 'text-slate-800 bg-slate-50 border-slate-200' };
    }
  };

  const roleInfo = getRoleBadge(currentUser.role);
  const RoleIcon = roleInfo.icon;
  const clinicShortName = clinicConfig?.clinicName
    ? clinicConfig.clinicName.replace(/^VetCare\s*/i, '')
    : 'Centro Clínico Veterinário';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3 sm:px-5 md:px-7 flex items-center justify-between gap-2 no-print">
      {/* Brand Wordmark */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-sm shrink-0">
          <Stethoscope className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 shrink-0">
            VetCare
          </span>
          <span className="hidden lg:inline text-xs text-slate-400 font-medium border-l border-slate-200 pl-2.5 truncate max-w-[240px]">
            {clinicShortName}
          </span>
        </div>
      </div>

      {/* Live Clinical Context Strip */}
      <div className="hidden xl:flex items-center gap-3.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-full px-4 py-1.5">
        <div className="flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>
            {todayAppointmentCount} {todayAppointmentCount === 1 ? 'consulta hoje' : 'consultas hoje'}
          </span>
        </div>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <div className="flex items-center gap-1.5 font-medium">
          <span className={`w-2 h-2 rounded-full ${pendingVaccineCount > 0 ? 'bg-amber-500' : 'bg-slate-300'}`} />
          <span>
            {pendingVaccineCount} {pendingVaccineCount === 1 ? 'vacina pendente' : 'vacinas pendentes'}
          </span>
        </div>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <div
          className="flex items-center gap-1.5 font-medium"
          title={dbOnline ? 'Banco de dados PostgreSQL conectado' : 'Reconectando ao banco de dados'}
        >
          <Database className={`w-3.5 h-3.5 ${dbOnline ? 'text-emerald-600' : 'text-rose-500'}`} />
          <span className={dbOnline ? 'text-emerald-700' : 'text-rose-600'}>
            {dbOnline ? 'PostgreSQL Online' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Right Actions & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Sync Button */}
        <button
          type="button"
          onClick={onRefreshData}
          disabled={isSyncing}
          title="Sincronizar dados com o servidor"
          aria-label="Sincronizar dados"
          className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
        </button>

        {/* Accessibility / Easy Read Toggle */}
        <button
          type="button"
          onClick={onToggleEasyMode}
          title={isEasyMode ? 'Voltar ao tamanho padrão' : 'Ativar Modo Leitura Fácil (texto e botões maiores)'}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all min-h-[40px] cursor-pointer ${
            isEasyMode
              ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
              : 'bg-emerald-50/70 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          <Type className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{isEasyMode ? 'Leitura Fácil: ON' : 'Texto Maior (A+)'}</span>
          <span className="sm:hidden">{isEasyMode ? 'A++' : 'A+'}</span>
        </button>

        {/* Authenticated User Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowUserMenu((prev) => !prev)}
            aria-expanded={showUserMenu}
            aria-label="Menu da conta"
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 min-h-[40px] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
              {currentUser.name
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[145px]">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-slate-500 flex items-center gap-1">
                <RoleIcon className="w-2.5 h-2.5" />
                <span>{roleInfo.label}</span>
              </div>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
              <div className="px-4 py-3 border-b border-slate-100 space-y-1">
                <p className="font-bold text-slate-900 text-sm leading-tight">{currentUser.name}</p>
                <p className="text-slate-500 truncate">{currentUser.email}</p>
                {currentUser.crmv && (
                  <p className="text-emerald-700 font-mono text-[11px] font-semibold">{currentUser.crmv}</p>
                )}
                <div
                  className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${roleInfo.style}`}
                >
                  <RoleIcon className="w-3 h-3" />
                  <span>Perfil: {roleInfo.label}</span>
                </div>
              </div>

              {clinicConfig?.technicalResponsible && (
                <div className="px-4 py-2.5 border-b border-slate-100 text-[11px] text-slate-500">
                  <span className="block font-semibold text-slate-700">Responsável Técnica</span>
                  <span>
                    {clinicConfig.technicalResponsible.name} · {clinicConfig.technicalResponsible.crmv}
                  </span>
                </div>
              )}

              <div className="px-2 pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2.5 text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Encerrar Sessão</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
