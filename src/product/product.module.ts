import { Module, forwardRef } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductApiController } from './product-api.controller';
import { ProductService } from './product.service';
import { ProductResolver } from './product.resolver';
import { PrismaService } from '../prisma.service';
import { ReviewModule } from '../review/review.module';
import { CategoryModule } from '../category/category.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [forwardRef(() => ReviewModule), forwardRef(() => CategoryModule), StorageModule],
  controllers: [ProductController, ProductApiController],
  providers: [ProductService, ProductResolver, PrismaService],
  exports: [ProductService],
})
export class ProductModule {}