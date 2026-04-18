import {
  Controller, Get, Post, Put, Delete, Body, Param,
  Query, Res, ParseIntPipe, HttpCode, UseInterceptors, UploadedFile, NotFoundException, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiConsumes, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ReviewResponseDto } from '../review/dto/review-response.dto';
import { StorageService } from '../storage/storage.service';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('api/products')
@UseGuards(RolesGuard)
export class ProductApiController {
  constructor(
    private readonly productService: ProductService,
    private readonly storageService: StorageService,
  ) {}

  @Get(':id/image')
  @Public()
  async getProductImage(@Param('id') id: string) {
    const product = await this.productService.findOne(+id);

    if (!product.image) {
      throw new NotFoundException('Product has no image');
    }

    const signedUrl = await this.storageService.getSignedUrl(product.image, 3600);
    return { url: signedUrl };
  }

  @Get()
  @Public()
  @UseInterceptors(CacheInterceptor)
  @ApiOperation({ summary: 'Список товаров с пагинацией' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Список товаров', type: ProductResponseDto, isArray: true })
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10, @Res() res: Response) {
    const result = await this.productService.findAllPaginated(+page, +limit);
    const links: string[] = [];
    if (result.page > 1) links.push(`</api/products?page=${result.page - 1}&limit=${result.limit}>; rel="prev"`);
    if (result.page < result.totalPages) links.push(`</api/products?page=${result.page + 1}&limit=${result.limit}>; rel="next"`);
    if (links.length) res.setHeader('Link', links.join(', '));
    res.json(result);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Получить товар по ID' })
  @ApiResponse({ status: 200, description: 'Товар найден', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Get(':id/reviews')
  @Public()
  @ApiOperation({ summary: 'Отзывы товара' })
  @ApiResponse({ status: 200, description: 'Список отзывов', type: ReviewResponseDto, isArray: true })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  async findReviews(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productService.findOne(id);
    return product.reviews;
  }

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Создать товар' })
  @ApiResponse({ status: 201, description: 'Товар создан', type: ProductResponseDto })
  @ApiResponse({ status: 400, description: 'Ошибка валидации' })
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Post('upload')
  @Roles('admin')
  @ApiOperation({ summary: 'Загрузить изображение товара' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|gif|webp)$/)) {
          return cb(new Error('Only image files are allowed'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    const url = await this.storageService.uploadFile(file);
    return { url };
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Обновить товар' })
  @ApiResponse({ status: 200, description: 'Товар обновлён', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) {
    return this.productService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('admin')
  @ApiOperation({ summary: 'Удалить товар' })
  @ApiResponse({ status: 204, description: 'Товар удалён' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.productService.remove(id);
  }
}