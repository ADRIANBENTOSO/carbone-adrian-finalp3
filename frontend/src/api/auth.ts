import { api } from './client';
import type { AuthResponse, User } from '../types';

/** El registro público siempre crea un participante (los organizadores los asigna el admin). */
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  company?: string;
  position?: string;
  industry?: string;
  interests?: string[];
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }).then((res) => res.data),

  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>('/auth/register', payload).then((res) => res.data),

  me: () => api.get<User>('/auth/me').then((res) => res.data),
};
