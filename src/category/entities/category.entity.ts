import { ObjectType, Field, Int } from '@nestjs/graphql';
import { ProductType } from '../../product/entities/product.entity';

@ObjectType()
export class CategoryType {
  @Field(() => Int, { description: 'ID категории' })
  id: number;

  @Field({ description: 'Название категории' })
  name: string;

  @Field({ nullable: true, description: 'Описание категории' })
  description?: string;

  @Field(() => [ProductType], { description: 'Товары в категории' })
  products?: ProductType[];
}