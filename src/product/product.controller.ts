import {
  Controller, Get, Post, Body, Param,
  Render, ParseIntPipe, Res, Sse, MessageEvent, UseInterceptors, UploadedFile, UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductService } from './product.service';
import { CategoryService } from '../category/category.service';
import { StorageService } from '../storage/storage.service';
import { Observable, map } from 'rxjs';
import { Response } from 'express';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('products')
@UseGuards(RolesGuard)
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly categoryService: CategoryService,
    private readonly storageService: StorageService,
  ) {}

  @Sse('events')
  @Public()
  sseEvents(): Observable<MessageEvent> {
    return this.productService.events$.pipe(
      map((data) => ({ data: JSON.stringify(data) } as MessageEvent)),
    );
  }

  @Get()
  @Public()
  @Render('product/list')
  async listProducts(@CurrentUser() user: any) {
    const products = await this.productService.findAll();
    const productsWithUrls = await Promise.all(
      products.map(async (product) => ({
        ...product,
        imageUrl: product.image
          ? await this.storageService.getSignedUrl(product.image, 3600)
          : null,
      }))
    );

    return {
      title: 'Каталог товаров',
      activePage: 'products',
      user,
      products: productsWithUrls,
    };
  }

  @Get('add')
  @Roles('admin')
  @Render('product/add')
  async addForm(@CurrentUser() user: any) {
    const categories = await this.categoryService.findAll();
    return {
      title: 'Добавить товар',
      activePage: 'products',
      user,
      categories,
    };
  }

  @Post()
  @Roles('admin')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|gif|webp)$/)) {
          return cb(null, false);
        }
        cb(null, true);
      },
    }),
  )
  async create(
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    let imageKey = body.image || '';
    if (file) {
      imageKey = await this.storageService.uploadFile(file);
    }

    await this.productService.create({
      name: body.name,
      article: body.article,
      description: body.description,
      price: Number(body.price),
      image: imageKey,
      categoryId: Number(body.categoryId),
    });

    res.redirect('/products');
  }

  @Get(':id')
  @Public()
  @Render('product/detail')
  async detail(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const product = await this.productService.findOne(id);
    const imageUrl = product.image
      ? await this.storageService.getSignedUrl(product.image, 3600)
      : null;

    return {
      title: product?.name || 'Товар',
      activePage: 'products',
      user,
      product: { ...product, imageUrl },
    };
  }

  @Get(':id/edit')
  @Roles('admin')
  @Render('product/edit')
  async editForm(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const product = await this.productService.findOne(id);
    const categories = await this.categoryService.findAll();
    const imageUrl = product.image
      ? await this.storageService.getSignedUrl(product.image, 3600)
      : null;

    return {
      title: 'Редактировать товар',
      activePage: 'products',
      user,
      product: { ...product, imageUrl },
      categories,
    };
  }

  @Post(':id/edit')
  @Roles('admin')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|gif|webp)$/)) {
          return cb(null, false);
        }
        cb(null, true);
      },
    }),
  )
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    let imageKey = body.image;
    if (file) {
      imageKey = await this.storageService.uploadFile(file);
    }

    await this.productService.update(id, {
      name: body.name,
      description: body.description,
      price: Number(body.price),
      image: imageKey,
      categoryId: Number(body.categoryId),
    });

    res.redirect('/products/' + id);
  }

  @Post(':id/delete')
  @Roles('admin')
  async remove(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    await this.productService.remove(id);
    res.redirect('/products');
  }
}