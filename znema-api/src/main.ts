import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser'; // ✨ 1. นำเข้า cookie-parser

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✨ 2. เรียกใช้งาน cookie-parser
  app.use(cookieParser()); 

  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true, // ✨ 3. เปลี่ยนตรงนี้เป็น true เพื่ออนุญาตให้รับ Cookie ข้ามพอร์ตได้
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();