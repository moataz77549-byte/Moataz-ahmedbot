import { SetMetadata } from '@nestjs/common';

export interface RequiredPermission {
  action: string;
  resource: string;
}

export const PERMISSIONS_KEY = 'permissions';
export const CheckPermissions = (...permissions: RequiredPermission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
