import { z } from 'zod';
import { ASSIGNABLE_ROLES, USER_ROLES } from '../../constants/catalogs';
import { emptyToUndefined, paginationSchema } from '../../utils/validation';

/** GET /api/admin/users?search=&role=&page=&limit= */
export const adminUsersQuerySchema = paginationSchema.extend({
  search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  role: z.preprocess(emptyToUndefined, z.enum(USER_ROLES).optional()),
});

/** PATCH /api/admin/users/:id/role  { role: 'organizer' | 'participant' } */
export const updateRoleSchema = z.object({
  role: z.enum(ASSIGNABLE_ROLES, {
    error: 'El rol debe ser organizer o participant',
  }),
});

export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
