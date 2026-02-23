import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Roles } from './roles.decorator';
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from './guards/roles/roles.guard';
import { Role } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register/member')
  registerMember(@Body() dto: RegisterDto) {
    return this.authService.registerMember(dto);
  }

  @Post('register/admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  registerAdmin(@Body() dto: RegisterDto) {
    return this.authService.registerAdmin(dto);
  }

  @Post('email-verification/verify')
  verifyEmail(
    @Body('email') email: string,
    @Body('otp') otp: string,
  ) {
    return this.authService.verifyEmailOtp(email, otp);
  }

  @Post('email-verification/resend-otp')
  resendEmailOtp(@Body('email') email: string) {
    return this.authService.resendVerifyEmailOtp(email);
  }

  @Post('forgot-password/request')
  requestForgotPassword(@Body('email') email: string) {
    return this.authService.sendResetPasswordOtp(email);
  }

  @Post('forgot-password/verify')
  verifyForgotPasswordOtp(
    @Body('email') email: string,
    @Body('otp') otp: string,
  ) {
    return this.authService.verifyResetPasswordOtp(email, otp);
  }

  @Post('forgot-password/reset')
  resetForgotPassword(
    @Body('email') email: string,
    @Body('newPassword') newPassword: string,
    @Body('confirmPassword') confirmPassword: string,
  ) {
    return this.authService.resetPassword(
      email,
      newPassword,
      confirmPassword,
    );
  }

  @Post('forgot-password/resend-otp')
  resendForgotPasswordOtp(@Body('email') email: string) {
    return this.authService.resendResetPasswordOtp(email);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password/request')
  requestChangePassword(
    @Req() req,
    @Body('currentPassword') currentPassword: string,
    @Body('newPassword') newPassword: string,
  ) {
    return this.authService.requestChangePassword(
      req.user.userId,
      currentPassword,
      newPassword,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password/confirm')
  confirmChangePassword(
    @Req() req,
    @Body('otp') otp: string,
  ) {
    return this.authService.confirmChangePassword(
      req.user.userId,
      otp,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password/resend-otp')
  resendChangePasswordOtp(@Req() req) {
    return this.authService.resendChangePasswordOtp(
      req.user.userId,
    );
  }
}