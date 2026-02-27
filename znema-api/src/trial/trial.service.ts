import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service"; // ✅ แนะนำใช้ relative

export type TrialMeResponse = {
  status: "unused" | "active" | "paused" | "expired";
  isTrialActive: boolean;
  alreadyUsed: boolean;
  trialUntil: string | null;
  minutesRemaining: number;
};

@Injectable()
export class TrialService {
  constructor(private prisma: PrismaService) {}

  private minutesFromSeconds(sec: number) {
    if (sec <= 0) return 0;
    return Math.max(0, Math.ceil(sec / 60));
  }

  async getMe(userId: string): Promise<TrialMeResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { trialStartedAt: true, trialUntil: true, trialRemainingSec: true, trialPausedAt: true },
    });
    if (!user) throw new NotFoundException("User not found");

    const now = Date.now();

    // ACTIVE
    if (user.trialUntil && user.trialUntil.getTime() > now) {
      const sec = Math.floor((user.trialUntil.getTime() - now) / 1000);
      return {
        status: "active",
        isTrialActive: true,
        alreadyUsed: !!user.trialStartedAt,
        trialUntil: user.trialUntil.toISOString(),
        minutesRemaining: this.minutesFromSeconds(sec),
      };
    }

    // PAUSED
    if (user.trialRemainingSec && user.trialRemainingSec > 0) {
      return {
        status: "paused",
        isTrialActive: false,
        alreadyUsed: !!user.trialStartedAt,
        trialUntil: null,
        minutesRemaining: this.minutesFromSeconds(user.trialRemainingSec),
      };
    }

    // EXPIRED (เคยเริ่มแล้ว แต่หมดแล้ว / ไม่มี remaining)
    if (user.trialStartedAt) {
      return {
        status: "expired",
        isTrialActive: false,
        alreadyUsed: true,
        trialUntil: user.trialUntil ? user.trialUntil.toISOString() : null,
        minutesRemaining: 0,
      };
    }

    // UNUSED
    return {
      status: "unused",
      isTrialActive: false,
      alreadyUsed: false,
      trialUntil: null,
      minutesRemaining: 0,
    };
  }

  /**
   * start = เริ่มครั้งแรก หรือ resume ถ้าเคย pause ไว้
   */
  async start(userId: string, durationMinutes = 60): Promise<TrialMeResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { trialStartedAt: true, trialUntil: true, trialRemainingSec: true },
    });
    if (!user) throw new NotFoundException("User not found");

    const now = Date.now();

    // ถ้า active อยู่แล้ว: คืนค่าเดิม
    if (user.trialUntil && user.trialUntil.getTime() > now) {
      return this.getMe(userId);
    }

    // ✅ ถ้าเคย pause และยังเหลือเวลา: resume ต่อ
    if (user.trialRemainingSec && user.trialRemainingSec > 0) {
      const until = new Date(now + user.trialRemainingSec * 1000);
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          trialUntil: until,
          trialRemainingSec: null,
          trialPausedAt: null,
        },
      });
      return this.getMe(userId);
    }

    // ถ้าเคยเริ่มแล้วและหมดแล้ว: ไม่ให้เริ่มใหม่
    if (user.trialStartedAt) {
      throw new ConflictException("Trial already used");
    }

    // ✅ เริ่มครั้งแรก
    const startedAt = new Date();
    const until = new Date(startedAt.getTime() + durationMinutes * 60 * 1000);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        trialStartedAt: startedAt,
        trialUntil: until,
        trialRemainingSec: null,
        trialPausedAt: null,
      },
    });

    return this.getMe(userId);
  }

  /**
   * pause = หยุดเวลา trial (global สำหรับ user นี้)
   */
  async pause(userId: string): Promise<TrialMeResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { trialUntil: true, trialStartedAt: true, trialRemainingSec: true },
    });
    if (!user) throw new NotFoundException("User not found");

    const now = Date.now();

    // ถ้าไม่เคยเริ่ม: ไม่มีอะไรให้ pause
    if (!user.trialStartedAt) {
      return this.getMe(userId);
    }

    // ถ้า paused อยู่แล้ว: คืนสถานะ
    if (user.trialRemainingSec && user.trialRemainingSec > 0) {
      return this.getMe(userId);
    }

    // ถ้าไม่ active แล้ว (หมดแล้ว): คืนสถานะ
    if (!user.trialUntil || user.trialUntil.getTime() <= now) {
      return this.getMe(userId);
    }

    // ✅ คำนวณเวลาที่เหลือ แล้วเก็บไว้
    const remainingSec = Math.max(0, Math.floor((user.trialUntil.getTime() - now) / 1000));

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        trialRemainingSec: remainingSec,
        trialPausedAt: new Date(),
        trialUntil: null, // สำคัญ: ตัด trialUntil เพื่อหยุดเวลา
      },
    });

    return this.getMe(userId);
  }
}
