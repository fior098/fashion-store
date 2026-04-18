import { Controller, Get, Post, Body, Param, Render, ParseIntPipe, Res, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Response } from 'express';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('categories')
@UseGuards(RolesGuard)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Public()
  @Render('category/list')
  async list(@CurrentUser() user: any) {
    const categories = await this.categoryService.findAll();
    return {
      title: 'Категории',
      activePage: 'categories',
      user,
      categories,
    };
  }

  @Get('add')
  @Roles('admin')
  @Render('category/add')
  addForm(@CurrentUser() user: any) {
    return {
      title: 'Добавить категорию',
      activePage: 'categories',
      user,
    };
  }

  @Post()
  @Roles('admin')
  async create(@Body() dto: CreateCategoryDto, @Res() res: Response) {
    await this.categoryService.create(dto);
    res.redirect('/categories');
  }

  @Get(':id/edit')
  @Roles('admin')
  @Render('category/edit')
  async editForm(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const category = await this.categoryService.findOne(id);
    return {
      title: 'Редактировать категорию',
      activePage: 'categories',
      user,
      category,
    };
  }

  @Post(':id/edit')
  @Roles('admin')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto, @Res() res: Response) {
    await this.categoryService.update(id, dto);
    res.redirect('/categories');
  }

  @Post(':id/delete')
  @Roles('admin')
  async remove(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    await this.categoryService.remove(id);
    res.redirect('/categories');
  }
}