import React from 'react';
import {
  X,
  ClipboardList,
  Syringe,
  FileText,
  Users,
  UserCheck,
  DollarSign,
  BellRing,
  BarChart3,
  ShieldCheck,
  LogOut,
  Type,
} from 'lucide-react';
import { NavTab } from './Sidebar';
import { UserRole, User as UserType } from '../types';

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userRole: UserRole;
  currentUser: UserType;
  onLogout: () => void;
  pendingVaccineCount: number;
  isEasyMode: boolean;
  onToggleEasyMode: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  isOpen,
  onClose,
  currentTab,
  onSelectTab,
  userRole,
  currentUser,
  onLogout,
  pendingVaccineCount,
  isEasyMode,
  onToggleEasyMode,
}) => {
  if (!isOpen) return null;

  const navigateAndClose = (tab: NavTab) => {
    onSelectTab(tab);
    onClose();
  };

  const menuSections = [
    {
      title: 'Clínica & Cuidados',
      items: [
        { id: 'records' as NavTab, label: 'Prontuários Clínicos', icon: ClipboardList, roles: ['admin', 'veterinario', 'recepcionista'] },
        {
          id: 'vaccines' as NavTab,
          label: 'Vacinas & Imunização',
          icon: Syringe,
          roles: ['admin', 'veterinario', 'recepcionista'],
          badge: pendingVaccineCount > 0 ? `${pendingVaccineCount} pendente(s)` : undefined,
        },
        { id: 'prescriptions' as NavTab, label: 'Receituário & Prescrições', icon: FileText, roles: ['admin', 'veterinario'] },
      ],
    },
    {
      title: 'Contatos & Cadastros',
      items: [
        { id: 'tutors' as NavTab, label: 'Tutores (Clientes)', icon: Users, roles: ['admin', 'veterinario', 'recepcionista'] },
        { id: 'vets' as NavTab, label: 'Corpo Clínico (Veterinários)', icon: UserCheck, roles: ['admin', 'veterinario', 'recepcionista'] },
      ],
    },
    {
      title: 'Gestão & Administrativo',
      items: [
        { id: 'financial' as NavTab, label: 'Financeiro & Caixa', icon: DollarSign, roles: ['admin', 'recepcionista'] },
        { id: 'notifications' as NavTab, label: 'Notificações', icon: BellRing, roles: ['admin', 'veterinario', 'recepcionista'] },
        { id: 'reports' as NavTab, label: 'Relatórios Gerenciais', icon: BarChart3, roles: ['admin'] },
        { id: 'users' as NavTab, label: 'Usuários do Sistema', icon: ShieldCheck, roles: ['admin'] },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end no-print">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      <div className="relative bg-white rounded-t-3xl max-h-[88vh] overflow-y-auto p-5 pb-10 shadow-2xl z-10 space-y-5">
        <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto" />

        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Menu VetCare</h3>
            <p className="text-xs text-slate-500">Navegue pelos módulos clínicos e administrativos</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Type className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm text-slate-900 block leading-tight">
                Modo Leitura Fácil
              </span>
              <span className="text-xs text-slate-600 block mt-0.5">
                {isEasyMode ? 'Textos e botões ampliados' : 'Ampliar textos e áreas de toque'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleEasyMode}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 min-h-[42px] ${
              isEasyMode
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white text-emerald-900 border border-emerald-300'
            }`}
          >
            {isEasyMode ? 'Desativar' : 'Ativar'}
          </button>
        </div>

        <div className="space-y-4">
          {menuSections.map((section) => {
            const availableItems = section.items.filter((item) => item.roles.includes(userRole));
            if (availableItems.length === 0) return null;

            return (
              <div key={section.title} className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 block mb-1">
                  {section.title}
                </span>

                <div className="space-y-1">
                  {availableItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;

                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => navigateAndClose(item.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left min-h-[48px] cursor-pointer ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-200'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className={`${isEasyMode ? 'text-base font-semibold' : 'text-sm font-medium'} truncate`}>
                            {item.label}
                          </span>
                        </div>

                        {item.badge && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
              {currentUser.name
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-bold text-sm text-slate-900 block truncate">{currentUser.name}</span>
              <span className="text-xs text-slate-500 block truncate">{currentUser.email}</span>
              <span className="text-[11px] text-emerald-700 font-semibold capitalize">{currentUser.role}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full py-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </div>
    </div>
  );
};
