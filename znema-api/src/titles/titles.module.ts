import { Module } from '@nestjs/common';
import { TitlesController } from './titles.controller';

@Module({
  controllers: [TitlesController],
})
export class TitlesModule {}
