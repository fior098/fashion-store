import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class UpdateProductInput {
  @Field(() => Int, { description: 'ID товара' })
  id: number;

  @Field({ nullable: true, description: 'Название товара' })
  title?: string;

  @Field({ nullable: true, description: 'Артикул товара' })
  article?: string;

  @Field({ nullable: true, description: 'Описание товара' })
  description?: string;

  @Field(() => Float, { nullable: true, description: 'Цена товара' })
  price?: number;

  @Field({ nullable: true, description: 'URL изображения' })
  image?: string;

  @Field(() => Int, { nullable: true, description: 'ID категории' })
  categoryId?: number;
}