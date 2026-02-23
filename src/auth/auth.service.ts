import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from 'src/mail/mail.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';
import { OtpService } from 'src/otp/otp.service';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private otpService: OtpService,
        private mailService: MailService,
    ) { }

    private async generateToken(user: User) {
        const payload = {
            userId: user.id,
            email: user.email,
            role: user.role,
        };

        const token = await this.jwtService.signAsync(payload);

        return token;
    }

    async registerMember(dto: RegisterDto) {
        return this.createUser(dto, 'MEMBER');
    }

    async registerAdmin(dto: RegisterDto) {
        return this.createUser(dto, 'ADMIN');
    }

    private async createUser(dto: RegisterDto, role: 'ADMIN' | 'MEMBER') {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (existing) {
            throw new ConflictException('Email already exists');
        }

        const hashed = await bcrypt.hash(dto.password, 10);

        // const result = await this.prisma.$transaction(async (tx) => {
        //     const user = await tx.user.create({
        //         data: {
        //             name: dto.name,
        //             email: dto.email,
        //             password: hashed,
        //             role,
        //             isActive: false,
        //         },
        //     });

        //     const otp = await this.otpService.setOtpForUser(
        //         dto.email,
        //         'email'
        //     );

        //     await this.mailService.sendOtpEmailForEmailVerification(
        //         dto.email,
        //         otp
        //     );

        //     return user;
        // });

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                email: dto.email,
                password: hashed,
                role,
                isActive: false,
            },
        });

        const otp = await this.otpService.setOtpForUser(dto.email, 'verify-email',);

        await this.mailService.sendOtpEmailForEmailVerification(
            dto.email,
            otp,
        );

        return {
            message: 'Registration successful. OTP sent to email.',
            data: {
                name: user.name,
                email: user.email,
                role: user.role,
            }
        };
    }

    async verifyEmailOtp(email: string, otp: string) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid or expired OTP');
        }

        if (user.isActive) {
            throw new BadRequestException('Email already verified');
        }

        await this.otpService.verifyOtp(email, otp, 'verify-email',);

        await this.otpService.clearOtp(email, 'verify-email',);

        await this.prisma.user.update({
            where: { email },
            data: {
                isActive: true,
            },
        });

        return { message: 'Email verified successfully.' };
    }

    async resendVerifyEmailOtp(email: string) {
        const otp = await this.otpService.resendOtp(email, 'verify-email');

        await this.mailService.sendOtpEmailForEmailVerification(email, otp);

        return {
            message: 'Email verification OTP resent successfully'
        }
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(dto.password, user.password);

        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const token = await this.generateToken(user);

        return {
            message: "User logged in sucessfully",
            data: {
                name: user.name,
                email: user.email,
                role: user.role,
                accessToken: token,
            }
        }
    }

    async sendResetPasswordOtp(email: string) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const otp = await this.otpService.setOtpForUser(email, 'reset-password');

        await this.mailService.sendOtpEmailForResetPassword(email, otp);

        return { message: 'OTP sent successfully' };
    }

    async verifyResetPasswordOtp(email: string, otp: string) {
        await this.otpService.verifyOtp(email, otp, 'reset-password');

        await this.otpService.clearOtp(email, 'reset-password');

        await this.prisma.user.update({
            where: { email },
            data: {
                resetAllowed: true,
                resetExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
            },
        });

        return { message: 'OTP verified successfully' };
    }

    async resetPassword(
        email: string,
        newPassword: string,
        confirmPassword: string,
    ) {
        if (newPassword !== confirmPassword) {
            throw new ConflictException('Passwords do not match');
        }

        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (
            !user.resetAllowed ||
            !user.resetExpiresAt ||
            user.resetExpiresAt < new Date()
        ) {
            await this.prisma.user.update({
                where: { email },
                data: {
                    resetAllowed: false,
                    resetExpiresAt: null,
                },
            });

            throw new UnauthorizedException('Reset session expired');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await this.prisma.user.update({
            where: { email },
            data: {
                password: hashedPassword,
                resetAllowed: false,
                resetExpiresAt: null,
            },
        });

        return { message: 'Password updated successfully' };
    }

    async resendResetPasswordOtp(email: string) {
        const otp = await this.otpService.resendOtp(email, 'reset-password');

        await this.mailService.sendOtpEmailForResetPassword(email, otp);

        return {
            message: 'Password reset OTP resent successfully'
        }
    }

    async requestChangePassword(
        userId: number,
        currentPassword: string,
        newPassword: string,
    ) {
        if (!currentPassword || !newPassword) {
            throw new BadRequestException('All fields are required');
        }

        if (currentPassword === newPassword) {
            throw new ConflictException(
                'New password must be different from current password',
            );
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password,
        );

        if (!isMatch) {
            throw new UnauthorizedException('Current password is incorrect');
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        await this.prisma.user.update({
            where: { id: userId },
            data: {
                changePasswordTemp: hashedNewPassword,
                changePasswordExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
            },
        });

        const otp = await this.otpService.setOtpForUser(user.email, 'change-password');

        await this.mailService.sendOtpEmailForPasswordChange(user.email, otp);

        return {
            message: 'OTP sent to your email for confirmation',
        };
    }

    async confirmChangePassword(
        userId: number,
        otp: string,
    ) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (!user.changePasswordTemp) {
            throw new UnauthorizedException('Change password session expired');
        }

        await this.otpService.verifyOtp(user.email, otp, 'change-password');
        await this.otpService.clearOtp(user.email, 'change-password');

        await this.prisma.user.update({
            where: { id: userId },
            data: {
                password: user.changePasswordTemp,
                changePasswordTemp: null,
                changePasswordExpiresAt: null,
            },
        });

        return {
            message: 'Password changed successfully',
        };
    }

    async resendChangePasswordOtp(userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const otp = await this.otpService.resendOtp(
            user.email,
            'change-password',
        );

        await this.mailService.sendOtpEmailForPasswordChange(
            user.email,
            otp,
        );

        return {
            message: 'Change password OTP resent successfully',
        };
    }

}