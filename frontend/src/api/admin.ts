import { api } from './client';
import type { AssignableRole, Paginated, User, UserRole } from '../types';

/** Usuario tal como lo ve el admin en el módulo de roles. */
export interface AdminUser extends Pick<
  User,
  | '_id'
  | 'name'
  | 'email'
  | 'role'
  | 'company'
  | 'position'
  | 'industry'
  | 'avatarUrl'
  | 'createdAt'
> {
  eventsCount: number;
}

export interface AdminUsersFilters {
  search?: string;
  role?: UserRole;
  page?: number;
  limit?: number;
}

export const adminApi = {
  listUsers: (filters: AdminUsersFilters) =>
    api.get<Paginated<AdminUser>>('/admin/users', { params: filters }).then((res) => res.data),

  updateRole: (userId: string, role: AssignableRole) =>
    api.patch<User>(`/admin/users/${userId}/role`, { role }).then((res) => res.data),
};
