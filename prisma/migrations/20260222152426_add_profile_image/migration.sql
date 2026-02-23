/*
  Warnings:

  - You are about to drop the column `resetOtp` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `resetOtpExpiry` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "resetOtp",
DROP COLUMN "resetOtpExpiry",
ADD COLUMN     "profileImage" TEXT,
ADD COLUMN     "profileImageId" TEXT,
ADD COLUMN     "resetPasswordOtp" TEXT,
ADD COLUMN     "resetPasswordOtpExpiry" TIMESTAMP(3);
