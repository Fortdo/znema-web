import { Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { TrialService } from "./trial.service";
import { JwtAuthGuard } from "../auth/jwt.guard";

type ReqWithUser = Request & { user?: any };

@Controller("trial")
@UseGuards(JwtAuthGuard)
export class TrialController {
  constructor(private trial: TrialService) {}

  private getUserId(req: ReqWithUser) {
    // ปรับให้ตรง payload ของคุณได้ แต่ส่วนใหญ่จะมี sub
    const id = (req.user as any)?.sub ?? (req.user as any)?.id;
    if (!id) throw new Error("Missing req.user id");
    return id as string;
  }

  @Get("me")
  me(@Req() req: ReqWithUser) {
    return this.trial.getMe(this.getUserId(req));
  }

  @Post("start")
  start(@Req() req: ReqWithUser) {
    return this.trial.start(this.getUserId(req), 60);
  }

  // ✅ อันนี้เพิ่มใหม่
  @Post("pause")
  pause(@Req() req: ReqWithUser) {
    return this.trial.pause(this.getUserId(req));
  }
}
