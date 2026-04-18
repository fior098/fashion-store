import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderApiController } from './order-api.controller';
import { OrderService } from './order.service';
import { OrderResolver } from './order.resolver';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [OrderController, OrderApiController],
  providers: [OrderService, OrderResolver, PrismaService],
  exports: [OrderService],
})
export class OrderModule {}