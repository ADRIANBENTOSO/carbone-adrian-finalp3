import { Router } from 'express';
import { authenticate, requireRole } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { idParamsSchema } from '../../utils/validation';
import * as adminController from './admin.controller';
import { adminUsersQuerySchema, updateRoleSchema } from './admin.schemas';

const router = Router();
const adminOnly = [authenticate, requireRole('admin')];

// Módulo de roles (solo admin): listar usuarios y asignar organizador / participante
router.get(
  '/admin/users',
  ...adminOnly,
  validate({ query: adminUsersQuerySchema }),
  adminController.listUsers,
);
router.patch(
  '/admin/users/:id/role',
  ...adminOnly,
  validate({ params: idParamsSchema, body: updateRoleSchema }),
  adminController.updateRole,
);

export default router;
