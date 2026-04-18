import { Injectable, OnModuleInit, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { PrismaService } from '../prisma.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class AuthService implements OnModuleInit {
  private firebaseApp: admin.app.App;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  onModuleInit() {
    const serviceAccount = {
      projectId: this.configService.get('FIREBASE_PROJECT_ID'),
      privateKey: this.configService
        .get('FIREBASE_PRIVATE_KEY')
        ?.replace(/\\n/g, '\n'),
      clientEmail: this.configService.get('FIREBASE_CLIENT_EMAIL'),
    };

    this.firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }

  async verifyIdToken(token: string) {
    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      return decodedToken;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async findOrCreateUser(firebaseUser: admin.auth.DecodedIdToken) {
    let user = await this.prisma.user.findUnique({
      where: { email: firebaseUser.email },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: firebaseUser.email,
          name: firebaseUser.name || firebaseUser.email.split('@')[0],
          role: 'user',
        },
      });
    }

    return user;
  }

  async getUserById(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async updateUserRole(userId: number, role: string) {
    await this.invalidateUserCache(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });
  }

  async invalidateUserCache(userId: number) {
    const cacheKey = `auth:user:${userId}`;
    await this.cacheManager.del(cacheKey);
  }

  async logout(token: string) {
    if (!token) return;
    const cacheKey = `auth:token:${token}`;
    await this.cacheManager.del(cacheKey);
  }

  async getCachedUser(cacheKey: string) {
    return await this.cacheManager.get(cacheKey);
  }

  async setCachedUser(cacheKey: string, user: any, ttl: number = 3600000) {
    await this.cacheManager.set(cacheKey, user, ttl);
  }

  async deleteCachedUser(cacheKey: string) {
    await this.cacheManager.del(cacheKey);
  }
}