import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@UseGuards(JwtAuthGuard)
@Controller('my-list')
export class MyListController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async get(@Req() req: any) {
    const userId = req.user.id;
    const items = await this.prisma.myListItem.findMany({
      where: { userId },
      include: { title: true },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((x) => x.title);
  }

  @Post(':titleId')
  async add(@Req() req: any, @Param('titleId') titleId: string) {
    const userId = req.user.id;
    await this.prisma.myListItem.upsert({
      where: { userId_titleId: { userId, titleId } },
      update: {},
      create: { userId, titleId },
    });
    return { ok: true };
  }

  @Delete(':titleId')
  async remove(@Req() req: any, @Param('titleId') titleId: string) {
    const userId = req.user.id;
    await this.prisma.myListItem.deleteMany({ where: { userId, titleId } });
    return { ok: true };
  }
}
