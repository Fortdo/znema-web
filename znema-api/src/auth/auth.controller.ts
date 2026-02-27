import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto'; // ✨ อย่าลืม import RegisterDto กลับมา
import { JwtAuthGuard } from './jwt.guard';       // ✨ อย่าลืม import Guard กลับมา

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  // ✨ 1. นำ Endpoint Register กลับมา และเพิ่มระบบ Cookie เข้าไปด้วย
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    // เรียก service สมัครสมาชิก
    const { user, accessToken } = await this.auth.register(dto.name, dto.email, dto.password);
    
    // ตั้งค่า Cookie ให้เลย สมัครเสร็จจะได้ล็อกอินอัตโนมัติ
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 วัน
    });

    return { user };
  }

  // โค้ด Login ของคุณ (เขียนไว้ดีมากครับ)
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, accessToken } = await this.auth.login(dto.email, dto.password);
    
    res.cookie('access_token', accessToken, {
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production', 
      sameSite: 'lax', 
      maxAge: 1000 * 60 * 60 * 24 * 7, 
    });

    return { user };
  }

  // ✨ 2. นำ Endpoint /me กลับมา เพื่อให้ระบบเช็คได้ว่าใครล็อกอินอยู่
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: any) {
    return { user: req.user };
  }
}