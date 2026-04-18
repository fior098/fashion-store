import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UpdateReviewInput {
  @Field(() => Int, { description: 'ID отзыва' })
  id: number;

  @Field({ nullable: true, description: 'Текст отзыва' })
  content?: string;

  @Field(() => Int, { nullable: true, description: 'Рейтинг от 1 до 5' })
  rating?: number;
}