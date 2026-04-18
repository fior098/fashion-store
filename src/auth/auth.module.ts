import { Module, DynamicModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { FirebaseAuthStrategy } from './firebase-auth.strategy';
import { FirebaseAuthGuard } from './firebase-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { AuthController } from './auth.controller';
import { PrismaService } from '../prisma.service';

@Module({})
export class AuthModule {
  static forRoot(): DynamicModule {
    return {
      module: AuthModule,
      imports: [
        ConfigModule,
        PassportModule.register({ defaultStrategy: 'firebase-jwt' }),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        FirebaseAuthStrategy,
        FirebaseAuthGuard,
        RolesGuard,
        PrismaService,
      ],
      exports: [AuthService, FirebaseAuthGuard, RolesGuard, PassportModule],
    };
  }
}