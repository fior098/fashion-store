import { ObjectType, Field, Int, Float } from '@nestjs/graphql';
import { CategoryType } from '../../category/entities/category.entity';
import { ReviewType } from '../../review/entities/review.entity';

@ObjectType()
export class ProductType {
  @Field(() => Int, { description: 'ID товара' })
  id: number;

  @Field({ description: 'Название товара' })
  title: string;

  @Field({ description: 'Артикул' })
  article: string;

  @Field({ nullable: true, description: 'Описание товара' })
  description?: string;

  @Field(() => Float, { description: 'Цена' })
  price: number;

  @Field({ nullable: true, description: 'URL изображения' })
  image?: string;

  @Field(() => Int, { description: 'ID категории' })
  categoryId: number;

  @Field(() => CategoryType, { description: 'Категория товара' })
  category?: CategoryType;

  @Field(() => [ReviewType], { description: 'Отзывы к товару' })
  reviews?: ReviewType[];

  @Field({ description: 'Дата создания' })
  createdAt: Date;

  @Field({ description: 'Дата обновления' })
  updatedAt: Date;
}