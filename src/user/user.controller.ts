import { Controller, Get, Post, Body, Param, Render, ParseIntPipe, Res, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Response } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('users')
@UseGuards(RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @Roles('admin')
  @Render('user/list')
  async list(@CurrentUser() user: any) {
    const users = await this.userService.findAll();
    return {
      title: 'Пользователи',
      activePage: 'users',
      user,
      users,
    };
  }

  @Get('add')
  @Roles('admin')
  @Render('user/add')
  addForm(@CurrentUser() user: any) {
    return {
      title: 'Добавить пользователя',
      activePage: 'users',
      user,
    };
  }

  @Post()
  @Roles('admin')
  async create(@Body() dto: CreateUserDto, @Res() res: Response) {
    await this.userService.create(dto);
    res.redirect('/users');
  }

  @Get(':id/edit')
  @Roles('admin')
  @Render('user/edit')
  async editForm(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const editUser = await this.userService.findOne(id);
    return {
      title: 'Редактировать пользователя',
      activePage: 'users',
      user,
      editUser,
    };
  }

  @Post(':id/edit')
  @Roles('admin')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto, @Res() res: Response) {
    await this.userService.update(id, dto);
    res.redirect('/users');
  }

  @Post(':id/delete')
  @Roles('admin')
  async remove(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    await this.userService.remove(id);
    res.redirect('/users');
  }
}