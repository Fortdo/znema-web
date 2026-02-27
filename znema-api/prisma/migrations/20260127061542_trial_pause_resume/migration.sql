-- AlterTable
ALTER TABLE "User" ADD COLUMN     "trialPausedAt" TIMESTAMP(3),
ADD COLUMN     "trialRemainingSec" INTEGER;
