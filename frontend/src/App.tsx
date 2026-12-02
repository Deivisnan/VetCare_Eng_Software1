import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Stethoscope, WifiOff, RefreshCw } from 'lucide-react';
import {
  User,
  Animal,
  Tutor,
  Veterinarian,
  Appointment,
  ClinicalRecord,
  VaccinationRecord,
  Prescription,
  Payment,
  NotificationLog,
  ClinicConfig,
} from './types';
import { ApiService, AuthTokenStorage } from './services/api';
import { useFeedback } from './components/FeedbackProvider';
import { Navbar } from './components/Navbar';
import { Sidebar, NavTab } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { MobileMenuDrawer } from './components/MobileMenuDrawer';
import { DashboardView } from './views/DashboardView';
import { AgendaView } from './views/AgendaView';
import { AttendanceView } from './views/AttendanceView';
import { MedicalRecordsView } from './views/MedicalRecordsView';
import { AnimalsView } from './views/AnimalsView';
import { TutorsView } from './views/TutorsView';
import { VeterinariansView } from './views/VeterinariansView';
import { VaccinationsView } from './views/VaccinationsView';
import { PrescriptionsView } from './views/PrescriptionsView';
import { FinancialView } from './views/FinancialView';
import { NotificationsView } from './views/NotificationsView';
import { ReportsView } from './views/ReportsView';
import { UsersView } from './views/UsersView';
import { LoginView } from './views/LoginView';

export default function App() {
  const { notify } = useFeedback();

  // Auth & Boot State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [clinicConfig, setClinicConfig] = useState<ClinicConfig | null>(null);
  const [dbOnline, setDbOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Active Navigation Tab
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');

  // Accessibility / Easy-Read Mode
  const [isEasyMode, setIsEasyMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vetcare_easy_mode') === 'true';
    } catch {
      return false;
    }
  });

  // Mobile Menu Drawer State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleEasyMode = () => {
    setIsEasyMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('vetcare_easy_mode', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  // Operational Database State (synced from PostgreSQL API)
  const [users, setUsers] = useState<User[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [vets, setVets] = useState<Veterinarian[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [records, setRecords] = useState<ClinicalRecord[]>([]);
  const [vaccinations, setVaccinations] = useState<VaccinationRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);

  // Deep Navigation State
  const [activeAppointmentToAttend, setActiveAppointmentToAttend] = useState<Appointment | undefined>();
  const [selectedRecordAnimalId, setSelectedRecordAnimalId] = useState<string | undefined>();
  const [selectedPrescriptionToView, setSelectedPrescriptionToView] = useState<Prescription | null>(null);
  const [notificationParams, setNotificationParams] = useState<{
    tutorId?: string;
    animalId?: string;
    type?: NotificationLog['type'];
    message?: string;
  } | undefined>();
  const [agendaOpenNew, setAgendaOpenNew] = useState(false);
  const [animalOpenNew, setAnimalOpenNew] = useState(false);
  const [financialOpenNew, setFinancialOpenNew] = useState(false);
  const [vaccinesOpenNew, setVaccinesOpenNew] = useState(false);

  // Fetch all authorized domain entities from PostgreSQL
  const reloadData = useCallback(
    async (userOverride?: User) => {
      const activeUser = userOverride || currentUser;
      if (!activeUser) return;

      setIsSyncing(true);
      try {
        const health = await ApiService.checkHealth();
        setDbOnline(health.online && health.dbConnected);

        const canSeeUsers = activeUser.role === 'admin';
        const canSeePayments = activeUser.role === 'admin' || activeUser.role === 'recepcionista';

        const [
          cfgRes,
          tutorsRes,
          animalsRes,
          vetsRes,
          appointmentsRes,
          recordsRes,
          vaccinesRes,
          prescriptionsRes,
          notificationsRes,
          usersRes,
          paymentsRes,
        ] = await Promise.allSettled([
          ApiService.getClinicConfig(),
          ApiService.getTutors(),
          ApiService.getAnimals(),
          ApiService.getVeterinarians(),
          ApiService.getAppointments(),
          ApiService.getClinicalRecords(),
          ApiService.getVaccinations(),
          ApiService.getPrescriptions(),
          ApiService.getNotifications(),
          canSeeUsers ? ApiService.getUsers() : Promise.resolve([] as User[]),
          canSeePayments ? ApiService.getPayments() : Promise.resolve([] as Payment[]),
        ]);

        if (cfgRes.status === 'fulfilled') setClinicConfig(cfgRes.value);
        if (tutorsRes.status === 'fulfilled') setTutors(tutorsRes.value);
        if (animalsRes.status === 'fulfilled') setAnimals(animalsRes.value);
        if (vetsRes.status === 'fulfilled') setVets(vetsRes.value);
        if (appointmentsRes.status === 'fulfilled') setAppointments(appointmentsRes.value);
        if (recordsRes.status === 'fulfilled') setRecords(recordsRes.value);
        if (vaccinesRes.status === 'fulfilled') setVaccinations(vaccinesRes.value);
        if (prescriptionsRes.status === 'fulfilled') setPrescriptions(prescriptionsRes.value);
        if (notificationsRes.status === 'fulfilled') setNotifications(notificationsRes.value);
        if (usersRes.status === 'fulfilled') setUsers(usersRes.value);
        if (paymentsRes.status === 'fulfilled') setPayments(paymentsRes.value);
      } catch (err) {
        setDbOnline(false);
        notify(
          'error',
          'Falha de sincronização',
          err instanceof Error ? err.message : 'Não foi possível atualizar os dados com o servidor.'
        );
      } finally {
        setIsSyncing(false);
      }
    },
    [currentUser, notify]
  );

  // Bootstrap session & clinic configuration on startup
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const cfg = await ApiService.getClinicConfig();
        if (mounted) setClinicConfig(cfg);
      } catch {
        // Non-blocking on login screen
      }

      const token = AuthTokenStorage.get();
      if (token) {
        try {
          const user = await ApiService.getMe();
          if (mounted) {
            setCurrentUser(user);
            await reloadData(user);
          }
        } catch {
          AuthTokenStorage.clear();
        }
      }

      if (mounted) setIsBootstrapping(false);
    };

    void init();

    const handleUnauthorized = () => {
      setCurrentUser(null);
      notify('warning', 'Sessão encerrada', 'Sua sessão expirou. Faça login novamente para continuar.');
    };

    window.addEventListener('vetcare_unauthorized', handleUnauthorized);
    return () => {
      mounted = false;
      window.removeEventListener('vetcare_unauthorized', handleUnauthorized);
    };
  }, [notify]);

  // Login handler
  const handleLoginSuccess = async (user: User) => {
    setCurrentUser(user);
    setCurrentTab('dashboard');
    notify('success', `Bem-vindo(a), ${user.name}`, 'Sessão iniciada com segurança.');
    await reloadData(user);
  };

  // Logout handler
  const handleLogout = () => {
    AuthTokenStorage.clear();
    setCurrentUser(null);
    setUsers([]);
    setAnimals([]);
    setTutors([]);
    setVets([]);
    setAppointments([]);
    setRecords([]);
    setVaccinations([]);
    setPrescriptions([]);
    setPayments([]);
    setNotifications([]);
    setActiveAppointmentToAttend(undefined);
    notify('info', 'Sessão encerrada', 'Você saiu do sistema com segurança.');
  };

  // Quick navigation helper
  const handleNavigate = (tab: NavTab, params?: Record<string, any>) => {
    setCurrentTab(tab);
    setAgendaOpenNew(false);
    setAnimalOpenNew(false);
    setFinancialOpenNew(false);
    setVaccinesOpenNew(false);
    if (params) {
      if (tab === 'agenda' && params.openNew) setAgendaOpenNew(true);
      if (tab === 'animals' && params.openNew) setAnimalOpenNew(true);
      if (tab === 'financial' && params.openNew) setFinancialOpenNew(true);
      if (tab === 'vaccines' && params.openNew) setVaccinesOpenNew(true);
      if (tab === 'records' && params.animalId) setSelectedRecordAnimalId(params.animalId);
      if (tab === 'notifications') setNotificationParams(params);
    }
  };

  // Start clinical attendance for an existing appointment
  const handleStartAttendance = async (appointment: Appointment) => {
    try {
      const updated = await ApiService.updateAppointment(appointment.id, { status: 'Em Atendimento' });
      setActiveAppointmentToAttend(updated);
      setCurrentTab('attendance');
      await reloadData();
    } catch (err) {
      notify('error', 'Erro ao iniciar atendimento', err instanceof Error ? err.message : 'Tente novamente.');
    }
  };

  // Start clinical attendance directly from medical record
  const handleStartNewAttendanceForAnimal = async (animal: Animal) => {
    const currentVet = vets.find((v) => v.userId === currentUser?.id) || vets[0];
    if (!currentVet) {
      notify('warning', 'Corpo clínico vazio', 'Cadastre ao menos um médico veterinário antes de iniciar um atendimento.');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toTimeString().slice(0, 5);

    try {
      const newApt = await ApiService.createAppointment({
        animalId: animal.id,
        tutorId: animal.tutorId,
        vetId: currentVet.id,
        date: today,
        time: nowTime,
        durationMinutes: 45,
        type: 'Emergência',
        status: 'Em Atendimento',
        reason: 'Atendimento clínico iniciado diretamente pelo prontuário',
        cost: 190,
      });
      setActiveAppointmentToAttend(newApt);
      setCurrentTab('attendance');
      await reloadData();
    } catch (err) {
      notify('error', 'Erro ao abrir consulta', err instanceof Error ? err.message : 'Tente novamente.');
    }
  };

  // Splash loading state during session verification
  if (isBootstrapping) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white gap-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Stethoscope className="w-7 h-7" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Conectando ao servidor VetCare...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated state -> Login screen
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} clinicConfig={clinicConfig} />;
  }

  // Metric helpers for Navbar and Sidebar badges
  const pendingVaccines = vaccinations.filter((v) => v.status === 'Atrasada' || v.status === 'Pendente');
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter((a) => a.date === todayStr && a.status !== 'Cancelada');
  const activeVet = vets.find((v) => v.userId === currentUser.id) || vets[0];

  return (
    <div
      className={`min-h-screen bg-slate-50 flex flex-col font-sans overflow-x-hidden ${
        isEasyMode ? 'accessible-mode text-base' : 'text-sm'
      }`}
    >
      <Navbar
        currentUser={currentUser}
        clinicConfig={clinicConfig}
        onLogout={handleLogout}
        onRefreshData={() => void reloadData()}
        isSyncing={isSyncing}
        dbOnline={dbOnline}
        pendingVaccineCount={pendingVaccines.length}
        todayAppointmentCount={todayAppointments.length}
        isEasyMode={isEasyMode}
        onToggleEasyMode={toggleEasyMode}
      />

      {!dbOnline && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 no-print">
          <div className="flex items-center gap-2 font-medium">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Conexão instável com o servidor/PostgreSQL. Verifique se a API está ativa.</span>
          </div>
          <button
            type="button"
            onClick={() => void reloadData()}
            className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Tentar Novamente</span>
          </button>
        </div>
      )}

      <div className="flex-1 flex min-w-0">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={(tab) => handleNavigate(tab)}
          userRole={currentUser.role}
          clinicConfig={clinicConfig}
          pendingVaccineCount={pendingVaccines.length}
          todayAppointmentCount={todayAppointments.length}
          isEasyMode={isEasyMode}
        />

        <main className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-5 lg:p-7 max-w-7xl mx-auto w-full pb-28 md:pb-8">
          {currentTab === 'dashboard' && (
            <DashboardView
              onNavigate={handleNavigate}
              appointments={appointments}
              animals={animals}
              tutors={tutors}
              vets={vets}
              payments={payments}
              vaccinations={vaccinations}
              userRole={currentUser.role}
              onStartAttendance={handleStartAttendance}
            />
          )}

          {currentTab === 'agenda' && (
            <AgendaView
              appointments={appointments}
              animals={animals}
              tutors={tutors}
              vets={vets}
              userRole={currentUser.role}
              onStartAttendance={handleStartAttendance}
              onNavigateToRecords={(animalId) => {
                setSelectedRecordAnimalId(animalId);
                setCurrentTab('records');
              }}
              onDataChanged={() => void reloadData()}
              initialOpenNew={agendaOpenNew}
            />
          )}

          {currentTab === 'attendance' && (
            <AttendanceView
              currentAppointment={activeAppointmentToAttend}
              appointments={appointments}
              animals={animals}
              tutors={tutors}
              vets={vets}
              currentVetId={activeVet?.id || ''}
              onFinishAttendance={async () => {
                setActiveAppointmentToAttend(undefined);
                await reloadData();
                setCurrentTab('dashboard');
              }}
              onSelectAppointmentToAttend={(apt) => void handleStartAttendance(apt)}
            />
          )}

          {currentTab === 'records' && (
            <MedicalRecordsView
              animals={animals}
              tutors={tutors}
              vets={vets}
              records={records}
              vaccinations={vaccinations}
              prescriptions={prescriptions}
              userRole={currentUser.role}
              initialAnimalId={selectedRecordAnimalId}
              onStartNewAttendanceForAnimal={(animal) => void handleStartNewAttendanceForAnimal(animal)}
              onViewPrescriptionModal={(presc) => {
                setSelectedPrescriptionToView(presc);
                setCurrentTab('prescriptions');
              }}
            />
          )}

          {currentTab === 'animals' && (
            <AnimalsView
              animals={animals}
              tutors={tutors}
              userRole={currentUser.role}
              onNavigateToRecords={(animalId) => {
                setSelectedRecordAnimalId(animalId);
                setCurrentTab('records');
              }}
              onNavigateToAgendaWithAnimal={() => {
                setCurrentTab('agenda');
                setAgendaOpenNew(true);
              }}
              onDataChanged={() => void reloadData()}
              initialOpenNew={animalOpenNew}
            />
          )}

          {currentTab === 'tutors' && (
            <TutorsView
              tutors={tutors}
              animals={animals}
              userRole={currentUser.role}
              onNavigateToAnimalsWithTutor={() => {
                setCurrentTab('animals');
              }}
              onNavigateToNotificationsForTutor={(tutorId) => {
                setNotificationParams({ tutorId });
                setCurrentTab('notifications');
              }}
              onDataChanged={() => void reloadData()}
            />
          )}

          {currentTab === 'vets' && (
            <VeterinariansView
              vets={vets}
              userRole={currentUser.role}
              onDataChanged={() => void reloadData()}
            />
          )}

          {currentTab === 'vaccines' && (
            <VaccinationsView
              vaccinations={vaccinations}
              animals={animals}
              tutors={tutors}
              vets={vets}
              userRole={currentUser.role}
              onNavigateToNotifications={(params) => {
                setNotificationParams(params);
                setCurrentTab('notifications');
              }}
              onDataChanged={() => void reloadData()}
              initialOpenNew={vaccinesOpenNew}
            />
          )}

          {currentTab === 'prescriptions' && (
            <PrescriptionsView
              prescriptions={prescriptions}
              animals={animals}
              tutors={tutors}
              vets={vets}
              clinicConfig={clinicConfig}
              userRole={currentUser.role}
              currentVetId={activeVet?.id || ''}
              initialSelectedPrescription={selectedPrescriptionToView}
              onDataChanged={() => void reloadData()}
            />
          )}

          {currentTab === 'financial' && (
            <FinancialView
              payments={payments}
              tutors={tutors}
              animals={animals}
              appointments={appointments}
              clinicConfig={clinicConfig}
              userRole={currentUser.role}
              initialOpenNew={financialOpenNew}
              onDataChanged={() => void reloadData()}
            />
          )}

          {currentTab === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              tutors={tutors}
              animals={animals}
              appointments={appointments}
              vaccinations={vaccinations}
              initialParams={notificationParams}
              onDataChanged={() => void reloadData()}
            />
          )}

          {currentTab === 'reports' && (
            <ReportsView
              appointments={appointments}
              animals={animals}
              tutors={tutors}
              vets={vets}
              records={records}
              payments={payments}
              vaccinations={vaccinations}
              clinicConfig={clinicConfig}
            />
          )}

          {currentTab === 'users' && (
            <UsersView
              users={users}
              currentUserId={currentUser.id}
              onDataChanged={() => void reloadData()}
            />
          )}
        </main>
      </div>

      <BottomNav
        currentTab={currentTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        userRole={currentUser.role}
        todayAppointmentCount={todayAppointments.length}
        pendingVaccineCount={pendingVaccines.length}
        isEasyMode={isEasyMode}
      />

      <MobileMenuDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentTab={currentTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        userRole={currentUser.role}
        currentUser={currentUser}
        onLogout={handleLogout}
        pendingVaccineCount={pendingVaccines.length}
        isEasyMode={isEasyMode}
        onToggleEasyMode={toggleEasyMode}
      />
    </div>
  );
}
