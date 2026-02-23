-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailOtp" TEXT,
ADD COLUMN     "emailOtpExpiry" TIMESTAMP(3),
ADD COLUMN     "resetAllowed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "resetExpiresAt" TIMESTAMP(3),
ALTER COLUMN "isActive" SET DEFAULT false;
