import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RbacService } from './rbac.service';
import { PERMISSIONS_KEY, RequiredPermission } from './permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private rbacService: RbacService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<RequiredPermission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) {
      return true;
    }

    const { user, headers } = context.switchToHttp().getRequest();
    const tenantId = headers['x-tenant-id'];

    if (!tenantId) {
      throw new ForbiddenException('Tenant ID is required for permission check');
    }

    for (const permission of requiredPermissions) {
      const hasPermission = await this.rbacService.checkPermission(
        user.sub,
        tenantId,
        permission.action,
        permission.resource,
      );
      if (!hasPermission) {
        throw new ForbiddenException(`Missing permission: ${permission.action} on ${permission.resource}`);
      }
    }

    return true;
  }
}
