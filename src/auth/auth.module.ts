import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailModule } from '../mail/mail.module';
import { OtpModule } from 'src/otp/otp.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      global: true,
      useFactory: (configService: ConfigService) => ({
        secret : configService.get<string>("JWT_SECRET"),
        signOptions: {
          expiresIn: Number(configService.get<string>("JWT_EXPIRES_IN")),
        },
      }),
    }),
    MailModule,
    OtpModule
  ],
  providers: [AuthService],
  controllers: [AuthController]
})
export class AuthModule {}
