import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserResolver } from './user.resolver';
import { PrismaService } from '../prisma.service';
import { ReviewModule } from '../review/review.module';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [ReviewModule, OrderModule],
  controllers: [UserController],
  providers: [UserService, UserResolver, PrismaService],
  exports: [UserService],
})
export class UserModule {}
