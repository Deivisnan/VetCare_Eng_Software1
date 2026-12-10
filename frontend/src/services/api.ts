import {
  Animal,
  Appointment,
  ClinicConfig,
  ClinicalRecord,
  NotificationLog,
  Payment,
  Prescription,
  Tutor,
  User,
  VaccinationRecord,
  Veterinarian,
} from '../types';

const DEFAULT_API_URL =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
    ? 'https://vet-care-eng-software1-8qh8-six.vercel.app/api'
    : 'http://localhost:3001/api';

const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '');
const TOKEN_KEY = 'vetcare_auth_token';
const REQUEST_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status = 500, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  code?: string;
  count?: number;
  data: T;
}

export const AuthTokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Storage unavailable
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Storage unavailable
    }
  },
};

export class ApiService {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retries = 1
  ): Promise<ApiResponse<T>> {
    const token = AuthTokenStorage.get();
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await response.json() : null;

      if (response.status === 401 && endpoint !== '/auth/login') {
        AuthTokenStorage.clear();
        window.dispatchEvent(new CustomEvent('vetcare_unauthorized'));
      }

      if (!response.ok) {
        const message = payload?.message || `Erro na comunicação com o servidor (${response.status}).`;
        const code = payload?.code || 'HTTP_ERROR';
        if (response.status >= 500 && retries > 0 && (!options.method || options.method === 'GET')) {
          await new Promise((r) => setTimeout(r, 600));
          return this.request<T>(endpoint, options, retries - 1);
        }
        throw new ApiError(message, response.status, code);
      }

      return payload as ApiResponse<T>;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ApiError('O servidor demorou para responder. Verifique sua conexão e tente novamente.', 408, 'TIMEOUT');
      }
      if (retries > 0 && (!options.method || options.method === 'GET')) {
        await new Promise((r) => setTimeout(r, 600));
        return this.request<T>(endpoint, options, retries - 1);
      }
      throw new ApiError(
        'Não foi possível conectar ao servidor da clínica. Verifique se o backend e o PostgreSQL estão em execução.',
        0,
        'NETWORK_ERROR'
      );
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  // Health & Config
  static async checkHealth(): Promise<{ online: boolean; dbConnected: boolean; latencyMs?: number }> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      return {
        online: response.ok,
        dbConnected: Boolean(data?.database?.connected),
        latencyMs: data?.database?.latencyMs,
      };
    } catch {
      return { online: false, dbConnected: false };
    }
  }

  static async getClinicConfig(): Promise<ClinicConfig> {
    const res = await this.request<ClinicConfig>('/clinic/config');
    return res.data;
  }

  // Auth (REQ 02 & REQ 03)
  static async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await this.request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, 0);
    AuthTokenStorage.set(res.data.token);
    return res.data;
  }

  static async getMe(): Promise<User> {
    const res = await this.request<User>('/auth/me', {}, 0);
    return res.data;
  }

  static async forgotPassword(email: string): Promise<{ message: string; verificationCode?: string }> {
    const res = await this.request<{ verificationCode?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }, 0);
    return {
      message: res.message || 'Código enviado.',
      verificationCode: res.data?.verificationCode,
    };
  }

  static async resetPassword(email: string, code: string, newPassword: string): Promise<{ message: string }> {
    const res = await this.request<void>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    }, 0);
    return { message: res.message || 'Senha redefinida com sucesso.' };
  }

  // Users (REQ 01)
  static async getUsers(): Promise<User[]> {
    const res = await this.request<User[]>('/users');
    return res.data;
  }

  static async createUser(payload: Partial<User> & { password?: string }): Promise<User> {
    const res = await this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updateUser(id: string, payload: Partial<User> & { password?: string }): Promise<User> {
    const res = await this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async deleteUser(id: string): Promise<void> {
    await this.request<void>(`/users/${id}`, { method: 'DELETE' }, 0);
  }

  // Tutors (REQ 04)
  static async getTutors(search?: string): Promise<Tutor[]> {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await this.request<Tutor[]>(`/tutors${q}`);
    return res.data;
  }

  static async createTutor(payload: Omit<Tutor, 'id' | 'createdAt'>): Promise<Tutor> {
    const res = await this.request<Tutor>('/tutors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updateTutor(id: string, payload: Partial<Tutor>): Promise<Tutor> {
    const res = await this.request<Tutor>(`/tutors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async deleteTutor(id: string): Promise<void> {
    await this.request<void>(`/tutors/${id}`, { method: 'DELETE' }, 0);
  }

  // Animals (REQ 05)
  static async getAnimals(tutorId?: string, search?: string): Promise<Animal[]> {
    const params = new URLSearchParams();
    if (tutorId) params.append('tutorId', tutorId);
    if (search) params.append('search', search);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await this.request<Animal[]>(`/animals${query}`);
    return res.data;
  }

  static async createAnimal(payload: Omit<Animal, 'id' | 'createdAt'>): Promise<Animal> {
    const res = await this.request<Animal>('/animals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updateAnimal(id: string, payload: Partial<Animal>): Promise<Animal> {
    const res = await this.request<Animal>(`/animals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async deleteAnimal(id: string): Promise<void> {
    await this.request<void>(`/animals/${id}`, { method: 'DELETE' }, 0);
  }

  // Veterinarians (REQ 06)
  static async getVeterinarians(): Promise<Veterinarian[]> {
    const res = await this.request<Veterinarian[]>('/vets');
    return res.data;
  }

  static async createVeterinarian(payload: Omit<Veterinarian, 'id'>): Promise<Veterinarian> {
    const res = await this.request<Veterinarian>('/vets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updateVeterinarian(id: string, payload: Partial<Veterinarian>): Promise<Veterinarian> {
    const res = await this.request<Veterinarian>(`/vets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async deleteVeterinarian(id: string): Promise<void> {
    await this.request<void>(`/vets/${id}`, { method: 'DELETE' }, 0);
  }

  // Appointments (REQ 07, 08, 09)
  static async getAppointments(filters?: { date?: string; vetId?: string; status?: string }): Promise<Appointment[]> {
    const params = new URLSearchParams();
    if (filters?.date) params.append('date', filters.date);
    if (filters?.vetId) params.append('vetId', filters.vetId);
    if (filters?.status) params.append('status', filters.status);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await this.request<Appointment[]>(`/appointments${query}`);
    return res.data;
  }

  static async createAppointment(payload: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment> {
    const res = await this.request<Appointment>('/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updateAppointment(id: string, payload: Partial<Appointment>): Promise<Appointment> {
    const res = await this.request<Appointment>(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async cancelAppointment(id: string, reason: string): Promise<Appointment> {
    const res = await this.request<Appointment>(`/appointments/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }, 0);
    return res.data;
  }

  // Clinical Records & Attendance (REQ 10, 11)
  static async getClinicalRecords(animalId?: string): Promise<ClinicalRecord[]> {
    const q = animalId ? `?animalId=${encodeURIComponent(animalId)}` : '';
    const res = await this.request<ClinicalRecord[]>(`/clinical/records${q}`);
    return res.data;
  }

  static async finalizeAttendance(payload: {
    record: Omit<ClinicalRecord, 'id' | 'createdAt'>;
    vaccination?: Omit<VaccinationRecord, 'id' | 'createdAt'>;
    prescription?: Omit<Prescription, 'id' | 'createdAt'>;
    updateAnimalWeightKg?: number;
  }) {
    const res = await this.request('/clinical/finalize-attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  // Vaccinations (REQ 12)
  static async getVaccinations(animalId?: string): Promise<VaccinationRecord[]> {
    const q = animalId ? `?animalId=${encodeURIComponent(animalId)}` : '';
    const res = await this.request<VaccinationRecord[]>(`/clinical/vaccinations${q}`);
    return res.data;
  }

  static async createVaccination(payload: Omit<VaccinationRecord, 'id' | 'createdAt'>): Promise<VaccinationRecord> {
    const res = await this.request<VaccinationRecord>('/clinical/vaccinations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updateVaccination(id: string, payload: Partial<VaccinationRecord>): Promise<VaccinationRecord> {
    const res = await this.request<VaccinationRecord>(`/clinical/vaccinations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  // Prescriptions (REQ 13)
  static async getPrescriptions(animalId?: string): Promise<Prescription[]> {
    const q = animalId ? `?animalId=${encodeURIComponent(animalId)}` : '';
    const res = await this.request<Prescription[]>(`/clinical/prescriptions${q}`);
    return res.data;
  }

  static async createPrescription(payload: Omit<Prescription, 'id' | 'createdAt'>): Promise<Prescription> {
    const res = await this.request<Prescription>('/clinical/prescriptions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  // Payments (REQ 14, 15)
  static async getPayments(): Promise<Payment[]> {
    const res = await this.request<Payment[]>('/clinic/payments');
    return res.data;
  }

  static async createPayment(payload: {
    appointmentId?: string;
    tutorId: string;
    animalId?: string;
    description: string;
    totalAmount: number;
    discountAmount: number;
    method: Payment['method'];
    status: Payment['status'];
  }): Promise<Payment> {
    const res = await this.request<Payment>('/clinic/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  static async updatePayment(id: string, payload: Partial<Payment>): Promise<Payment> {
    const res = await this.request<Payment>(`/clinic/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }

  // Notifications (REQ 16)
  static async getNotifications(): Promise<NotificationLog[]> {
    const res = await this.request<NotificationLog[]>('/clinic/notifications');
    return res.data;
  }

  static async createNotification(payload: {
    tutorId: string;
    animalId?: string;
    type: NotificationLog['type'];
    channel: NotificationLog['channel'];
    title: string;
    message: string;
  }): Promise<NotificationLog> {
    const res = await this.request<NotificationLog>('/clinic/notifications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 0);
    return res.data;
  }
}
