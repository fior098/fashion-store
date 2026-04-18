import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateUserInput {
  @Field({ description: 'Email пользователя' })
  email: string;

  @Field({ description: 'Имя пользователя' })
  name: string;

  @Field({ nullable: true, description: 'Пароль пользователя' })
  password?: string;
}