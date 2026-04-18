import { Resolver, Query, Mutation, Args, Int, ResolveField, Parent } from '@nestjs/graphql';
import { CategoryType } from './entities/category.entity';
import { CreateCategoryInput } from './dto/create-category.input';
import { UpdateCategoryInput } from './dto/update-category.input';
import { CategoryService } from './category.service';
import { ProductType } from '../product/entities/product.entity';
import { ProductService } from '../product/product.service';

@Resolver(() => CategoryType)
export class CategoryResolver {
  constructor(
    private readonly categoryService: CategoryService,
    private readonly productService: ProductService,
  ) {}

  @Query(() => [CategoryType], { name: 'categories', description: 'Получить список категорий' })
  findAll() {
    return this.categoryService.findAll();
  }

  @Query(() => CategoryType, { name: 'category', description: 'Получить категорию по ID' })
  findOne(@Args('id', { type: () => Int, description: 'ID категории' }) id: number) {
    return this.categoryService.findOne(id);
  }

  @Mutation(() => CategoryType, { description: 'Создать категорию' })
  createCategory(@Args('input') input: CreateCategoryInput) {
    return this.categoryService.create({
      name: input.name,
      description: input.description,
    });
  }

  @Mutation(() => CategoryType, { description: 'Обновить категорию' })
  updateCategory(@Args('input') input: UpdateCategoryInput) {
    const { id, ...data } = input;
    return this.categoryService.update(id, data);
  }

  @Mutation(() => CategoryType, { description: 'Удалить категорию' })
  removeCategory(@Args('id', { type: () => Int, description: 'ID категории' }) id: number) {
    return this.categoryService.remove(id);
  }

  @ResolveField(() => [ProductType], { description: 'Товары в категории' })
  products(@Parent() category: CategoryType) {
    return this.productService.findByCategory(category.id);
  }
}