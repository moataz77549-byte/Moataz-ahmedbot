import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { IamService } from './iam.service';
import { IamController } from './iam.controller';
import { PrismaService } from '../../common/prisma.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { MailService } from '../mail/mail.service';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '1d') as any },
      }),
    }),
  ],
  controllers: [IamController],
  providers: [IamService, PrismaService, JwtStrategy, MailService],
  exports: [IamService, JwtStrategy, PassportModule],
})
export class IamModule {}
