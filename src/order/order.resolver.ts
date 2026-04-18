import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { OrderType } from './entities/order.entity';
import { CreateOrderInput } from './dto/create-order.input';
import { OrderService } from './order.service';

@Resolver(() => OrderType)
export class OrderResolver {
  constructor(private readonly orderService: OrderService) {}

  @Query(() => [OrderType], { name: 'orders', description: 'Получить список заказов' })
  findAll(
    @Args('page', { type: () => Int, defaultValue: 1, description: 'Номер страницы' }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 10, description: 'Количество на страницу' }) limit: number,
  ) {
    return this.orderService.findAllPaginated(page, limit).then(r => r.data);
  }

  @Query(() => OrderType, { name: 'order', description: 'Получить заказ по ID' })
  findOne(@Args('id', { type: () => Int, description: 'ID заказа' }) id: number) {
    return this.orderService.findOne(id);
  }

  @Mutation(() => OrderType, { description: 'Создать заказ' })
  createOrder(@Args('input') input: CreateOrderInput) {
    return this.orderService.create({
      userId: input.userId,
      total: input.total,
    });
  }

  @Mutation(() => OrderType, { description: 'Подтвердить заказ' })
  confirmOrder(@Args('id', { type: () => Int, description: 'ID заказа' }) id: number) {
    return this.orderService.update(id, { status: 'confirmed' });
  }

  @Mutation(() => OrderType, { description: 'Отменить заказ' })
  cancelOrder(@Args('id', { type: () => Int, description: 'ID заказа' }) id: number) {
    return this.orderService.update(id, { status: 'cancelled' });
  }

  @Mutation(() => OrderType, { description: 'Завершить заказ' })
  completeOrder(@Args('id', { type: () => Int, description: 'ID заказа' }) id: number) {
    return this.orderService.update(id, { status: 'completed' });
  }

  @Mutation(() => OrderType, { description: 'Удалить заказ' })
  removeOrder(@Args('id', { type: () => Int, description: 'ID заказа' }) id: number) {
    return this.orderService.remove(id);
  }
}