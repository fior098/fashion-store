import { Controller, Get, Param, Render, ParseIntPipe, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('orders')
@UseGuards(RolesGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @Roles('admin', 'user')
  @Render('order/list')
  async list(@CurrentUser() user: any) {
    const orders = user.role === 'admin'
      ? await this.orderService.findAll()
      : await this.orderService.findByUser(user.id);

    return {
      title: 'Заказы',
      activePage: 'orders',
      user,
      orders,
    };
  }

  @Get(':id')
  @Roles('admin', 'user')
  @Render('order/detail')
  async detail(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const order = await this.orderService.findOne(id);

    if (user.role !== 'admin' && order.userId !== user.id) {
      throw new Error('Forbidden');
    }

    return {
      title: 'Заказ #' + id,
      activePage: 'orders',
      user,
      order,
    };
  }
}