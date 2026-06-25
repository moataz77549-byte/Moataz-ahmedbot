import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class VaultService {
  private readonly algorithm = 'aes-256-cbc';
  private readonly key = crypto.scryptSync(process.env.VAULT_MASTER_KEY || 'default-secret', 'salt', 32);

  constructor(private prisma: PrismaService) {}

  async storeSecret(userId: string, key: string, value: string, description?: string) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    let encrypted = cipher.update(value, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return this.prisma.secretVault.create({
      data: {
        userId,
        key,
        encryptedValue: encrypted,
        iv: iv.toString('hex'),
        description,
      },
    });
  }

  async getSecret(userId: string, key: string) {
    const secret = await this.prisma.secretVault.findFirst({
      where: { userId, key },
    });

    if (!secret) return null;

    const iv = Buffer.from(secret.iv, 'hex');
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    let decrypted = decipher.update(secret.encryptedValue, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return {
      ...secret,
      value: decrypted,
    };
  }

  async listSecrets(userId: string) {
    return this.prisma.secretVault.findMany({
      where: { userId },
      select: {
        id: true,
        key: true,
        description: true,
        createdAt: true,
      },
    });
  }

  async deleteSecret(userId: string, id: string) {
    return this.prisma.secretVault.delete({
      where: { id, userId },
    });
  }


  async encrypt(value: string): Promise<string> {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    let encrypted = cipher.update(value, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  }

  async decrypt(encryptedValue: string): Promise<string> {
    const [ivHex, encrypted] = encryptedValue.split(':');
    if (!ivHex || !encrypted) return encryptedValue;
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

}
