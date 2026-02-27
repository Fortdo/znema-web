import { Body, Controller, Get, Param, Put, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { IsNumber, Min } from 'class-validator';

class SetProgressDto {
  @IsNumber() @Min(0) currentTime: number;
  @IsNumber() @Min(0) duration: number;
}

@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async list(@Req() req: any) {
    const userId = req.user.id;
    return this.prisma.watchProgress.findMany({
      where: { userId },
      include: { title: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  @Put(':titleId')
  async set(@Req() req: any, @Param('titleId') titleId: string, @Body() dto: SetProgressDto) {
    const userId = req.user.id;
    return this.prisma.watchProgress.upsert({
      where: { userId_titleId: { userId, titleId } },
      update: { currentTime: dto.currentTime, duration: dto.duration },
      create: { userId, titleId, currentTime: dto.currentTime, duration: dto.duration },
    });
  }
}
