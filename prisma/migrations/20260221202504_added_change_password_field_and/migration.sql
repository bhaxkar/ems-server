-- AlterTable
ALTER TABLE "User" ADD COLUMN     "changePasswordExpiresAt" TIMESTAMP(3),
ADD COLUMN     "changePasswordOtp" TEXT,
ADD COLUMN     "changePasswordOtpExpiry" TIMESTAMP(3),
ADD COLUMN     "changePasswordTemp" TEXT;
