import type { FilterQuery } from 'mongoose';
import { User, type IUser } from '../../models/User';
import { Event } from '../../models/Event';
import { forbidden, notFound } from '../../utils/AppError';
import { buildPage, getSkip } from '../../utils/pagination';
import { escapeRegex } from '../../utils/text';
import type { AdminUsersQuery, UpdateRoleInput } from './admin.schemas';

/** Campos que ve el admin en el listado de usuarios (incluye email, nunca el hash). */
const ADMIN_USER_FIELDS = 'name email role company position industry avatarUrl createdAt';

/**
 * Listado de usuarios para el módulo de roles (búsqueda por nombre/email/empresa y filtro por rol).
 * A cada organizador le agregamos cuántos eventos creó, para que el admin lo tenga en cuenta.
 */
export async function listUsers(query: AdminUsersQuery) {
  const filter: FilterQuery<IUser> = {};
  if (query.role) filter.role = query.role;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { company: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(ADMIN_USER_FIELDS)
      .sort({ role: 1, name: 1 })
      .skip(getSkip(query.page, query.limit))
      .limit(query.limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const counts = await Event.aggregate<{ _id: unknown; count: number }>([
    { $match: { organizer: { $in: users.map((user) => user._id) } } },
    { $group: { _id: '$organizer', count: { $sum: 1 } } },
  ]);
  const eventsByUser = new Map(counts.map((c) => [String(c._id), c.count]));

  const items = users.map((user) => ({
    ...user,
    eventsCount: eventsByUser.get(String(user._id)) ?? 0,
  }));

  return buildPage(items, total, query.page, query.limit);
}

/**
 * Cambia el rol de un usuario entre participante y organizador.
 * Reglas:
 *  - Solo el admin llega hasta acá (requireRole('admin') en la ruta).
 *  - No se puede modificar el rol de un administrador (ni el propio).
 *  - El cambio impacta en la próxima request del usuario: el middleware authenticate
 *    lee el rol desde la base, no desde el token.
 */
export async function updateUserRole(userId: string, adminId: string, { role }: UpdateRoleInput) {
  if (userId === adminId) {
    throw forbidden('No podés cambiar tu propio rol de administrador', 'CANNOT_CHANGE_OWN_ROLE');
  }

  const user = await User.findById(userId);
  if (!user) throw notFound('Usuario no encontrado', 'USER_NOT_FOUND');
  if (user.role === 'admin') {
    throw forbidden('No se puede cambiar el rol de un administrador', 'CANNOT_CHANGE_ADMIN');
  }

  if (user.role !== role) {
    user.role = role;
    await user.save();
  }
  return user.toJSON();
}
