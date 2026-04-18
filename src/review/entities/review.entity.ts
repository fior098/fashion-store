import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class ReviewType {
  @Field(() => Int, { description: 'ID отзыва' })
  id: number;

  @Field({ description: 'Текст отзыва' })
  content: string;

  @Field(() => Int, { description: 'Рейтинг от 1 до 5' })
  rating: number;

  @Field(() => Int, { description: 'ID пользователя' })
  userId: number;

  @Field(() => Int, { description: 'ID товара' })
  productId: number;

  @Field({ description: 'Дата создания' })
  createdAt: Date;
}