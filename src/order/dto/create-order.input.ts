import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class CreateOrderInput {
  @Field(() => Int, { description: 'ID пользователя' })
  userId: number;

  @Field(() => Float, { description: 'Сумма заказа' })
  total: number;
}