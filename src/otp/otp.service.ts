import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto'
import * as bcrypt from 'bcrypt'
import { OtpType, otpConfig } from './types/otp-types';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OtpService {
    constructor(
        private prisma: PrismaService,
    ) { }

    private generateOTP(): string {
        return crypto.randomInt(100000, 1000000).toString();
    }

    async setOtpForUser(email: string, otpType: OtpType) {

        const { otpField, expiryField } = otpConfig[otpType];

        const otp = this.generateOTP();
        const hashedOtp = await bcrypt.hash(otp, 10);

        const expiry = new Date();
        expiry.setMinutes(expiry.getMinutes() + 10);

        await this.prisma.user.update({
            where: { email },
            data: {
                [otpField]: hashedOtp,
                [expiryField]: expiry,
            },
        })

        return otp;
    }

    async verifyOtp(email: string, otp: string, otpType: OtpType) {
        const { otpField, expiryField } = otpConfig[otpType];

        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid or expired OTP');
        }

        const storedOtp = user[otpField] as string | null;
        const expiry = user[expiryField] as Date | null;

        if (!storedOtp || !expiry || expiry < new Date()) {
            await this.prisma.user.update({
                where: { email },
                data: {
                    [otpField]: null,
                    [expiryField]: null,
                },
            });

            throw new UnauthorizedException('Invalid or expired OTP');
        }

        const isMatch = await bcrypt.compare(otp, storedOtp);

        if (!isMatch) {
            throw new UnauthorizedException('Invalid OTP');
        }

        return true;
    }

    async clearOtp(email: string, otpType: OtpType): Promise<void> {
        const { otpField, expiryField } = otpConfig[otpType];

        await this.prisma.user.update({
            where: { email },
            data: {
                [otpField]: null,
                [expiryField]: null,
            },
        });
    }

    async resendOtp(
        email: string,
        type: OtpType,
    ) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (type === 'verify-email' && user.isActive) {
            throw new BadRequestException('Email already verified');
        }

        if (type === 'reset-password' && !user.isActive) {
            throw new BadRequestException('Email not verified');
        }

        if (type === 'change-password' && !user.isActive) {
            throw new BadRequestException('Email not verified');
        }

        const otp = await this.setOtpForUser(email, type);

        return otp;
    }
}