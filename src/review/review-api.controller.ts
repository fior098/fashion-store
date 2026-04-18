import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, HttpCode, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ReviewResponseDto } from './dto/review-response.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Reviews')
@ApiBearerAuth()
@Controller('api/reviews')
@UseGuards(RolesGuard)
export class ReviewApiController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Список всех отзывов' })
  @ApiResponse({ status: 200, description: 'Список отзывов', type: ReviewResponseDto, isArray: true })
  findAll() {
    return this.reviewService.findAll();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Получить отзыв по ID' })
  @ApiResponse({ status: 200, description: 'Отзыв найден', type: ReviewResponseDto })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reviewService.findOne(id);
  }

  @Post()
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Создать отзыв' })
  @ApiResponse({ status: 201, description: 'Отзыв создан', type: ReviewResponseDto })
  @ApiResponse({ status: 400, description: 'Ошибка валидации' })
  create(@Body() dto: CreateReviewDto, @CurrentUser() user: any) {
    return this.reviewService.create({ ...dto, userId: user.id });
  }

  @Put(':id')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Обновить отзыв' })
  @ApiResponse({ status: 200, description: 'Отзыв обновлён', type: ReviewResponseDto })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateReviewDto) {
    return this.reviewService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('admin')
  @ApiOperation({ summary: 'Удалить отзыв' })
  @ApiResponse({ status: 204, description: 'Отзыв удалён' })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.reviewService.remove(id);
  }
}