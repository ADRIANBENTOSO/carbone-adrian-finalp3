import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { logger } from '../utils/logger';

/**
 * Cuenta de ADMINISTRADOR del sistema.
 * El admin tiene todos los permisos de organizador y es el único que puede
 * asignar el rol de organizador a un participante (módulo /admin/users).
 */
export const ADMIN_EMAIL = 'admin@admin.com';
export const ADMIN_PASSWORD = 'admin1234';
export const ADMIN_NAME = 'Administrador';

/**
 * Garantiza que el usuario admin exista en la base de datos (idempotente).
 *  - Si no existe, lo crea con la contraseña por defecto.
 *  - Si existe pero perdió el rol, se lo devuelve (no toca su contraseña ni su perfil).
 * Se ejecuta al iniciar el servidor y en el seed, así nunca falta un admin.
 */
export async function ensureAdmin(): Promise<'created' | 'updated' | 'ok'> {
  const existing = await User.findOne({ email: ADMIN_EMAIL });

  if (!existing) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
      position: 'Administrador de la plataforma',
      interests: [],
    });
    logger.info(`Usuario administrador creado: ${ADMIN_EMAIL}`);
    return 'created';
  }

  if (existing.role !== 'admin') {
    existing.role = 'admin';
    await existing.save();
    logger.info(`Se restableció el rol de administrador a ${ADMIN_EMAIL}`);
    return 'updated';
  }

  return 'ok';
}
