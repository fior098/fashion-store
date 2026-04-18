import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class OrderType {
  @Field(() => Int, { description: 'ID заказа' })
  id: number;

  @Field(() => Int, { description: 'ID пользователя' })
  userId: number;

  @Field(() => Float, { description: 'Сумма заказа' })
  total: number;

  @Field({ description: 'Статус заказа' })
  status: string;

  @Field({ description: 'Дата создания' })
  createdAt: Date;

  @Field({ description: 'Дата обновления' })
  updatedAt: Date;
}