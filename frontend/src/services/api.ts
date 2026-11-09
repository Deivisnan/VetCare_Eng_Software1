const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export class ApiService {
  private static async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `Erro na requisição HTTP: ${response.status}`);
    }
    return data;
  }

  // Health check
  static async checkHealth(): Promise<boolean> {
    try {
      const res = await this.request<{ status: string }>('/health');
      return res.status === 'online';
    } catch {
      return false;
    }
  }

  // Tutors
  static async getTutors(search?: string) {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request<{ success: boolean; data: any[] }>(`/tutors${q}`);
  }

  static async createTutor(tutorData: any) {
    return this.request<{ success: boolean; data: any }>('/tutors', {
      method: 'POST',
      body: JSON.stringify(tutorData),
    });
  }

  // Animals
  static async getAnimals(tutorId?: string, search?: string) {
    const params = new URLSearchParams();
    if (tutorId) params.append('tutorId', tutorId);
    if (search) params.append('search', search);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ success: boolean; data: any[] }>(`/animals${query}`);
  }

  static async createAnimal(animalData: any) {
    return this.request<{ success: boolean; data: any }>('/animals', {
      method: 'POST',
      body: JSON.stringify(animalData),
    });
  }

  // Veterinarians
  static async getVeterinarians() {
    return this.request<{ success: boolean; data: any[] }>('/vets');
  }

  // Appointments
  static async getAppointments(filters?: { date?: string; vetId?: string; status?: string }) {
    const params = new URLSearchParams();
    if (filters?.date) params.append('date', filters.date);
    if (filters?.vetId) params.append('vetId', filters.vetId);
    if (filters?.status) params.append('status', filters.status);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ success: boolean; data: any[] }>(`/appointments${query}`);
  }

  static async createAppointment(appointmentData: any) {
    return this.request<{ success: boolean; data: any }>('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    });
  }

  static async cancelAppointment(id: string, reason: string) {
    return this.request<{ success: boolean; data: any }>(`/appointments/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // Auth
  static async login(email: string) {
    return this.request<{ success: boolean; data: { user: any; token: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }
}

