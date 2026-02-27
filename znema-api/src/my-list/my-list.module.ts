import { Module } from '@nestjs/common';
import { MyListController } from './my-list.controller';

@Module({
  controllers: [MyListController],
})
export class MyListModule {}
