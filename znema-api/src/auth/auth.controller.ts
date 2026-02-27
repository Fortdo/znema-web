import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express'; // นำเข้า Response
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
// ... import อื่นๆ

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, accessToken } = await this.auth.login(dto.email, dto.password);
    
    // ตั้งค่า HttpOnly Cookie
    res.cookie('access_token', accessToken, {
      httpOnly: true, // ป้องกันการอ่านผ่าน JavaScript (กัน XSS)
      secure: process.env.NODE_ENV === 'production', // บังคับส่งผ่าน HTTPS เท่านั้นเมื่อขึ้น Production
      sameSite: 'lax', // ป้องกันการโจมตีแบบ CSRF
      maxAge: 1000 * 60 * 60 * 24 * 7, // อายุ cookie 7 วัน
    });

    // ส่งแค่ข้อมูล user กลับไป (ไม่ส่ง Token ใน body แล้ว)
    return { user };
  }
}