import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class IamService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) throw new ConflictException('Email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        settings: {
          create: {} // Create default settings
        }
      },
    });

    const token = uuidv4();
    await this.prisma.verificationToken.create({
      data: {
        email: user.email,
        token,
        type: 'EMAIL_VERIFICATION',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
      },
    });

    await this.mailService.sendVerificationEmail(user.email, token);

    return this.generateTokens(user.id, user.email);
  }

  async login(dto: LoginDto, metadata?: { ip?: string; ua?: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.generateTokens(user.id, user.email);
    
    // Store refresh token
    const refreshTokenHash = await bcrypt.hash(tokens.refresh_token, 10);
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        refreshTokenHash,
        ipAddress: metadata?.ip,
        userAgent: metadata?.ua,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return tokens;
  }

  async refreshToken(token: string) {
    try {
      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user) throw new UnauthorizedException();

      const storedToken = await this.prisma.refreshToken.findFirst({
        where: {
          userId: user.id,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
      });

      if (!storedToken) throw new UnauthorizedException('Token expired or revoked');

      return this.generateTokens(user.id, user.email);
    } catch (e) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async verifyEmail(token: string) {
    const vt = await this.prisma.verificationToken.findFirst({
      where: { token, type: 'EMAIL_VERIFICATION', expiresAt: { gt: new Date() } },
    });

    if (!vt) throw new BadRequestException('Invalid or expired token');

    await this.prisma.user.update({
      where: { email: vt.email },
      data: { emailVerified: true },
    });

    await this.prisma.verificationToken.delete({ where: { id: vt.id } });

    return { message: 'Email verified successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return { message: 'If email exists, reset link sent' };

    const token = uuidv4();
    await this.prisma.verificationToken.create({
      data: {
        email,
        token,
        type: 'PASSWORD_RESET',
        expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1h
      },
    });

    await this.mailService.sendPasswordResetEmail(email, token);
    return { message: 'Reset link sent' };
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };
    return {
      access_token: await this.jwtService.signAsync(payload, { expiresIn: '15m' }),
      refresh_token: await this.jwtService.signAsync(payload, { expiresIn: '7d' }),
    };
  }
}
