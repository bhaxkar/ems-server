export type OtpType = 'verify-email' | 'reset-password' | 'change-password';

export const otpConfig: Record<
  OtpType,
  { otpField: string; expiryField: string }
> = {
  'verify-email': {
    otpField: 'emailOtp',
    expiryField: 'emailOtpExpiry',
  },
  'reset-password': {
    otpField: 'resetPasswordOtp',
    expiryField: 'resetPasswordOtpExpiry',
  },
  'change-password': {
    otpField: 'changePasswordOtp',
    expiryField: 'changePasswordOtpExpiry',
  },
};