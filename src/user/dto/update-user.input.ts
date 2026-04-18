import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UpdateUserInput {
  @Field(() => Int, { description: 'ID пользователя' })
  id: number;

  @Field({ nullable: true, description: 'Email пользователя' })
  email?: string;

  @Field({ nullable: true, description: 'Имя пользователя' })
  name?: string;

  @Field({ nullable: true, description: 'Роль пользователя' })
  role?: string;
}