import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async sendOtpEmailForResetPassword(to: string, otp: string) {
    await this.transporter.sendMail({
      from: `"EMS Support" <${process.env.MAIL_USER}>`,
      to,
      subject: 'Password Reset OTP',
      html: `
        <div style="font-family: Arial; padding:20px">
          <h2>Password Reset</h2>
          <p>Your OTP is:</p>
          <h1 style="color:#007bff">${otp}</h1>
          <p>This OTP will expire in 10 minutes.</p>
        </div>
      `,
    });
  }

  async sendOtpEmailForEmailVerification(to: string, otp: string) {
    await this.transporter.sendMail({
      from: `"EMS Support" <${process.env.MAIL_USER}>`,
      to,
      subject: 'OTP For Email Verification',
      html: `
        <div style="font-family: Arial; padding:20px">
          <h2>Verify Your Email</h2>
          <p>Your OTP is:</p>
          <h1 style="color:#007bff">${otp}</h1>
          <p>This OTP will expire in 10 minutes.</p>
        </div>
      `,
    });
  }

  async sendOtpEmailForPasswordChange(to: string, otp: string) {
    await this.transporter.sendMail({
      from: `"EMS Support" <${process.env.MAIL_USER}>`,
      to,
      subject: 'OTP For Password Change',
      html: `
        <div style="font-family: Arial; padding:20px">
          <h2>Verify Your Email</h2>
          <p>Your OTP is:</p>
          <h1 style="color:#007bff">${otp}</h1>
          <p>This OTP will expire in 10 minutes.</p>
        </div>
      `,
    });

  }
}