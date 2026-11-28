import { asyncHandler } from '../../utils/asyncHandler';
import { getAuthUser } from '../../middlewares/auth';
import * as adminService from './admin.service';
import type { AdminUsersQuery, UpdateRoleInput } from './admin.schemas';

export const listUsers = asyncHandler(async (req, res) => {
  res.json(await adminService.listUsers(req.query as unknown as AdminUsersQuery));
});

export const updateRole = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserRole(
    req.params.id,
    getAuthUser(req).id,
    req.body as UpdateRoleInput,
  );
  res.json(user);
});
