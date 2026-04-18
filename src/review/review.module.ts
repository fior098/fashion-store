import { Module, forwardRef } from '@nestjs/common';
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';
import { ReviewResolver } from './review.resolver';
import { PrismaService } from '../prisma.service';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [forwardRef(() => ProductModule)],
  controllers: [ReviewController],
  providers: [ReviewService, ReviewResolver, PrismaService],
  exports: [ReviewService],
})
export class ReviewModule {}
