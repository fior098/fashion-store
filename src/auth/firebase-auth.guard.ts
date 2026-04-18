import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
  Inject
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class FirebaseAuthGuard extends AuthGuard('firebase-jwt') {
  constructor(
    private reflector: Reflector,
    private authService: AuthService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.get<boolean>('isPublic', context.getHandler());
    const request = context.switchToHttp().getRequest();
    const cookieToken = this.extractTokenFromCookie(request);

    if (cookieToken) {
      try {
        const cacheKey = `auth:token:${cookieToken}`;
        let user = await this.cacheManager.get(cacheKey);

        if (!user) {
          const firebaseUser = await this.authService.verifyIdToken(cookieToken);
          user = await this.authService.findOrCreateUser(firebaseUser);

          await this.cacheManager.set(cacheKey, user, 3600000);
        }

        request.user = user;
        return true;
      } catch (e) {
        await this.cacheManager.del(`auth:token:${cookieToken}`);
        if (isPublic) return true;
      }
    }

    if (isPublic) {
      try {
        return super.canActivate(context) as Promise<boolean>;
      } catch {
        return true;
      }
    }

    return super.canActivate(context) as Promise<boolean>;
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const isPublic = this.reflector.get<boolean>('isPublic', context.getHandler());
    if (err || !user) {
      if (isPublic) {
        return null;
      }
      throw err || new UnauthorizedException('Authentication required');
    }
    return user;
  }

  private extractTokenFromCookie(request: any): string | null {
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