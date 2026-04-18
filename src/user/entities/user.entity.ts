import { ObjectType, Field, Int } from '@nestjs/graphql';
import { ReviewType } from '../../review/entities/review.entity';
import { OrderType } from '../../order/entities/order.entity';

@ObjectType()
export class UserType {
  @Field(() => Int, { description: 'ID пользователя' })
  id: number;

  @Field({ description: 'Email пользователя' })
  email: string;

  @Field({ description: 'Имя пользователя' })
  name: string;

  @Field({ description: 'Роль пользователя' })
  role: string;

  @Field({ description: 'Дата регистрации' })
  createdAt: Date;

  @Field(() => [ReviewType], { description: 'Отзывы пользователя' })
  reviews?: ReviewType[];

  @Field(() => [OrderType], { description: 'Заказы пользователя' })
  orders?: OrderType[];
}