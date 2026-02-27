import { Module } from "@nestjs/common";
import { TrialController } from "src/trial/trial.controller";
import { TrialService } from "src/trial/trial.service";
import { PrismaService } from "../prisma/prisma.service"; // ปรับ path ให้ตรงของคุณ

@Module({
  controllers: [TrialController],
  providers: [TrialService, PrismaService],
})
export class TrialModule {}
