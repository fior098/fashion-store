import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UpdateCategoryInput {
  @Field(() => Int, { description: 'ID категории' })
  id: number;

  @Field({ nullable: true, description: 'Название категории' })
  name?: string;

  @Field({ nullable: true, description: 'Описание категории' })
  description?: string;
}