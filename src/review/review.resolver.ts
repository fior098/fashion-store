import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { ReviewType } from './entities/review.entity';
import { CreateReviewInput } from './dto/create-review.input';
import { UpdateReviewInput } from './dto/update-review.input';
import { ReviewService } from './review.service';

@Resolver(() => ReviewType)
export class ReviewResolver {
  constructor(private readonly reviewService: ReviewService) {}

  @Query(() => [ReviewType], { name: 'reviews', description: 'Получить список отзывов' })
  findAll(
    @Args('page', { type: () => Int, defaultValue: 1, description: 'Номер страницы' }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 10, description: 'Количество на страницу' }) limit: number,
  ) {
    return this.reviewService.findAllPaginated(page, limit).then(r => r.data);
  }

  @Query(() => ReviewType, { name: 'review', description: 'Получить отзыв по ID' })
  findOne(@Args('id', { type: () => Int, description: 'ID отзыва' }) id: number) {
    return this.reviewService.findOne(id);
  }

  @Mutation(() => ReviewType, { description: 'Создать отзыв' })
  createReview(@Args('input') input: CreateReviewInput) {
    return this.reviewService.create({
      content: input.content,
      rating: input.rating,
      userId: input.userId,
      productId: input.productId,
    });
  }

  @Mutation(() => ReviewType, { description: 'Обновить отзыв' })
  updateReview(@Args('input') input: UpdateReviewInput) {
    const { id, ...data } = input;
    return this.reviewService.update(id, data);
  }

  @Mutation(() => ReviewType, { description: 'Удалить отзыв' })
  removeReview(@Args('id', { type: () => Int, description: 'ID отзыва' }) id: number) {
    return this.reviewService.remove(id);
  }
}