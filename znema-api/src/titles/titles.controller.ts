import { Controller, Get, Param, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('titles')
export class TitlesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async list(
    @Query('q') q?: string,
    @Query('zone') zone?: string,
    @Query('category') category?: string,
  ) {
    return this.prisma.title.findMany({
      where: {
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(zone ? { zone } : {}),
        ...(category ? { category } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async detail(@Param('id') id: string) {
    return this.prisma.title.findUnique({ where: { id } });
  }
}
