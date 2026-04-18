import { Resolver, Query, Mutation, Args, Int, ResolveField, Parent } from '@nestjs/graphql';
import { UserType } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { UserService } from './user.service';
import { ReviewType } from '../review/entities/review.entity';
import { OrderType } from '../order/entities/order.entity';
import { ReviewService } from '../review/review.service';
import { OrderService } from '../order/order.service';

@Resolver(() => UserType)
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly reviewService: ReviewService,
    private readonly orderService: OrderService,
  ) {}

  @Query(() => [UserType], { name: 'users', description: 'Получить список пользователей' })
  findAll(
    @Args('page', { type: () => Int, defaultValue: 1, description: 'Номер страницы' }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 10, description: 'Количество на страницу' }) limit: number,
  ) {
    return this.userService.findAllPaginated(page, limit).then(r => r.data);
  }

  @Query(() => UserType, { name: 'user', description: 'Получить пользователя по ID' })
  findOne(@Args('id', { type: () => Int, description: 'ID пользователя' }) id: number) {
    return this.userService.findOne(id);
  }

  @Mutation(() => UserType, { description: 'Создать пользователя' })
  createUser(@Args('input') input: CreateUserInput) {
    return this.userService.create(input as any);
  }

  @Mutation(() => UserType, { description: 'Обновить пользователя' })
  updateUser(@Args('input') input: UpdateUserInput) {
    const { id, ...data } = input;
    return this.userService.update(id, data as any);
  }

  @Mutation(() => UserType, { description: 'Удалить пользователя' })
  removeUser(@Args('id', { type: () => Int, description: 'ID пользователя' }) id: number) {
    return this.userService.remove(id);
  }

  @ResolveField(() => [ReviewType], { description: 'Отзывы пользователя' })
  reviews(@Parent() user: UserType) {
    return this.reviewService.findByUser(user.id);
  }

  @ResolveField(() => [OrderType], { description: 'Заказы пользователя' })
  orders(@Parent() user: UserType) {
    return this.orderService.findByUser(user.id);
  }
}