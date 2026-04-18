import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, HttpCode, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Orders')
@ApiBearerAuth()
@Controller('api/orders')
@UseGuards(RolesGuard)
export class OrderApiController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Список всех заказов' })
  @ApiResponse({ status: 200, description: 'Список заказов', type: OrderResponseDto, isArray: true })
  findAll(@CurrentUser() user: any) {
    if (user.role === 'admin') {
      return this.orderService.findAll();
    }
    return this.orderService.findByUser(user.id);
  }

  @Get(':id')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Получить заказ по ID' })
  @ApiResponse({ status: 200, description: 'Заказ найден', type: OrderResponseDto })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }

  @Post()
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Создать заказ' })
  @ApiResponse({ status: 201, description: 'Заказ создан', type: OrderResponseDto })
  @ApiResponse({ status: 400, description: 'Ошибка валидации' })
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: any) {
    return this.orderService.create({ ...dto, userId: user.id });
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Обновить заказ' })
  @ApiResponse({ status: 200, description: 'Заказ обновлён', type: OrderResponseDto })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOrderDto) {
    return this.orderService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('admin')
  @ApiOperation({ summary: 'Удалить заказ' })
  @ApiResponse({ status: 204, description: 'Заказ удалён' })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.orderService.remove(id);
  }
}