import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateCategoryInput {
  @Field({ description: 'Название категории' })
  name: string;

  @Field({ nullable: true, description: 'Описание категории' })
  description?: string;
}