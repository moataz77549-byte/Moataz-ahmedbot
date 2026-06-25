import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class RbacService {
  constructor(private prisma: PrismaService) {}

  async createRole(name: string, description?: string, permissionIds: string[] = []) {
    const existing = await this.prisma.role.findUnique({ where: { name } });
    if (existing) throw new ConflictException('Role already exists');

    return this.prisma.role.create({
      data: {
        name,
        description,
        permissions: {
          connect: permissionIds.map(id => ({ id })),
        },
      },
      include: { permissions: true },
    });
  }

  async getRoles() {
    return this.prisma.role.findMany({
      include: { permissions: true },
    });
  }

  async assignRoleToUser(userId: string, tenantId: string, roleId: string) {
    return this.prisma.tenantUser.update({
      where: {
        tenantId_userId: { tenantId, userId },
      },
      data: { roleId },
    });
  }

  async checkPermission(userId: string, tenantId: string, action: string, resource: string): Promise<boolean> {
    const tenantUser = await this.prisma.tenantUser.findUnique({
      where: { tenantId_userId: { tenantId, userId } },
      include: {
        role: {
          include: { permissions: true },
        },
      },
    });

    if (!tenantUser || !tenantUser.role) return false;

    return tenantUser.role.permissions.some(
      p => p.action === action && p.resource === resource
    );
  }
}
