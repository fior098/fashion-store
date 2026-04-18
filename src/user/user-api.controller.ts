import { Controller, Get, Post, Put, Delete, Body, Param, Query, Res, ParseIntPipe, HttpCode, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { OrderResponseDto } from '../order/dto/order-response.dto';
import { ReviewResponseDto } from '../review/dto/review-response.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('api/users')
@UseGuards(RolesGuard)
export class UserApiController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Список пользователей с пагинацией' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Список пользователей', type: UserResponseDto, isArray: true })
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10, @Res() res: Response) {
    const result = await this.userService.findAllPaginated(+page, +limit);
    const links: string[] = [];
    if (result.page > 1) links.push(`</api/users?page=${result.page - 1}&limit=${result.limit}>; rel="prev"`);
    if (result.page < result.totalPages) links.push(`</api/users?page=${result.page + 1}&limit=${result.limit}>; rel="next"`);
    if (links.length) res.setHeader('Link', links.join(', '));
    res.json(result);
  }

  @Get('me')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Получить текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь найден', type: UserResponseDto })
  getCurrentUser(@CurrentUser() user: any) {
    return this.userService.findOne(user.id);
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Получить пользователя по ID' })
  @ApiResponse({ status: 200, description: 'Пользователь найден', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Get(':id/orders')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Заказы пользователя' })
  @ApiResponse({ status: 200, description: 'Список заказов', type: OrderResponseDto, isArray: true })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async findOrders(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    if (user.role !== 'admin' && user.id !== id) {
      throw new Error('Forbidden');
    }
    const foundUser = await this.userService.findOne(id);
    return foundUser.orders;
  }

  @Get(':id/reviews')
  @Public()
  @ApiOperation({ summary: 'Отзывы пользователя' })
  @ApiResponse({ status: 200, description: 'Список отзывов', type: ReviewResponseDto, isArray: true })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async findReviews(@Param('id', ParseIntPipe) id: number) {
    const user = await this.userService.findOne(id);
    return user.reviews;
  }

  @Post()
  @Public()
  @ApiOperation({ summary: 'Создать пользователя' })
  @ApiResponse({ status: 201, description: 'Пользователь создан', type: UserResponseDto })
  @ApiResponse({ status: 400, description: 'Ошибка валидации' })
  create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

  @Put(':id')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Обновить пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь обновлён', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto, @CurrentUser() user: any) {
    if (user.role !== 'admin' && user.id !== id) {
      throw new Error('Forbidden');
    }
    return this.userService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('admin')
  @ApiOperation({ summary: 'Удалить пользователя' })
  @ApiResponse({ status: 204, description: 'Пользователь удалён' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.userService.remove(id);
  }
}