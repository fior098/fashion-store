import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class CreateProductInput {
  @Field({ description: 'Название товара' })
  title: string;

  @Field({ description: 'Артикул товара' })
  article: string;

  @Field({ nullable: true, description: 'Описание товара' })
  description?: string;

  @Field(() => Float, { description: 'Цена товара' })
  price: number;

  @Field({ nullable: true, description: 'URL изображения' })
  image?: string;

  @Field(() => Int, { description: 'ID категории' })
  categoryId: number;
}