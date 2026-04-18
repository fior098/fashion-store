import { Controller, Get, Post, Body, Param, Render, ParseIntPipe, Res, UseGuards } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ProductService } from '../product/product.service';
import { Response } from 'express';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('reviews')
@UseGuards(RolesGuard)
export class ReviewController {
  constructor(
    private readonly reviewService: ReviewService,
    private readonly productService: ProductService,
  ) {}

  @Get()
  @Public()
  @Render('review/list')
  async list(@CurrentUser() user: any) {
    const reviews = await this.reviewService.findAll();
    return {
      title: 'Отзывы',
      activePage: 'reviews',
      user,
      reviews,
    };
  }

  @Get('add')
  @Roles('admin', 'user')
  @Render('review/add')
  async addForm(@CurrentUser() user: any) {
    const products = await this.productService.findAll();
    return {
      title: 'Добавить отзыв',
      activePage: 'reviews',
      user,
      products,
    };
  }

  @Post()
  @Roles('admin', 'user')
  async create(@Body() dto: CreateReviewDto, @CurrentUser() user: any, @Res() res: Response) {
    await this.reviewService.create({ ...dto, userId: user.id });
    res.redirect('/reviews');
  }

  @Get(':id/edit')
  @Roles('admin', 'user')
  @Render('review/edit')
  async editForm(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const review = await this.reviewService.findOne(id);

    if (user.role !== 'admin' && review.userId !== user.id) {
      throw new Error('Forbidden');
    }

    return {
      title: 'Редактировать отзыв',
      activePage: 'reviews',
      user,
      review,
    };
  }

  @Post(':id/edit')
  @Roles('admin', 'user')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateReviewDto, @Res() res: Response) {
    await this.reviewService.update(id, dto);
    res.redirect('/reviews');
  }

  @Post(':id/delete')
  @Roles('admin')
  async remove(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    await this.reviewService.remove(id);
    res.redirect('/reviews');
  }
}