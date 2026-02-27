import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/module';
import { TitlesModule } from './titles/titles.module';
import { MyListModule } from './my-list/my-list.module';
import { ProgressModule } from './progress/progress.module';
import { TrialModule } from './trial/trial.module';

@Module({
  imports: [PrismaModule, AuthModule, TitlesModule, MyListModule, ProgressModule, TrialModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
