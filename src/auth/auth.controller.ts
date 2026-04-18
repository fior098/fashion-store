import { Controller, Get, Post, Body, Res, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { Response, Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('verify')
  @Public()
  async verifyToken(@Body('token') token: string) {
    try {
      const firebaseUser = await this.authService.verifyIdToken(token);
      const user = await this.authService.findOrCreateUser(firebaseUser);
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @Get('me')
  async getCurrentUser(@CurrentUser() user: any) {
    if (!user) {
      return { authenticated: false };
    }
    return { authenticated: true, user };
  }

  @Get('logout')
  @Public()
  async logout(@Req() req: Request, @Res() res: Response) {
    const cookieToken = this.extractTokenFromCookie(req);
    if (cookieToken) {
      await this.authService.logout(cookieToken);
    }
    res.clearCookie('firebaseToken');
    res.redirect('/');
  }

  private extractTokenFromCookie(request: Request): string | null {
    const cookieHeader = request.headers?.cookie;
    if (!cookieHeader) return null;

    const cookies = cookieHeader.split(';').reduce((acc: any, cookie: string) => {
      const [key, ...rest] = cookie.trim().split('=');
      acc[key] = rest.join('=');
      return acc;
    }, {});

    return cookies['firebaseToken'] || null;
  }
}