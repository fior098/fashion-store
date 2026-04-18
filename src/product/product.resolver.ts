import { Resolver, Query, Mutation, Args, Int, ResolveField, Parent } from '@nestjs/graphql';
import { ProductType } from './entities/product.entity';
import { CreateProductInput } from './dto/create-product.input';
import { UpdateProductInput } from './dto/update-product.input';
import { ProductService } from './product.service';
import { ReviewType } from '../review/entities/review.entity';
import { ReviewService } from '../review/review.service';
import { CategoryType } from '../category/entities/category.entity';
import { CategoryService } from '../category/category.service';

@Resolver(() => ProductType)
export class ProductResolver {
  constructor(
    private readonly productService: ProductService,
    private readonly reviewService: ReviewService,
    private readonly categoryService: CategoryService,
  ) {}

  @Query(() => [ProductType], { name: 'products', description: 'Получить список товаров' })
  findAll(
    @Args('page', { type: () => Int, defaultValue: 1, description: 'Номер страницы' }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 10, description: 'Количество на страницу' }) limit: number,
  ) {
    return this.productService.findAllPaginated(page, limit).then(r => r.data);
  }

  @Query(() => ProductType, { name: 'product', description: 'Получить товар по ID' })
  findOne(@Args('id', { type: () => Int, description: 'ID товара' }) id: number) {
    return this.productService.findOne(id);
  }

  @Mutation(() => ProductType, { description: 'Создать товар' })
  createProduct(@Args('input') input: CreateProductInput) {
    return this.productService.create({
      title: input.title,
      article: input.article,
      description: input.description,
      price: input.price,
      image: input.image,
      categoryId: input.categoryId,
    });
  }

  @Mutation(() => ProductType, { description: 'Обновить товар' })
  updateProduct(@Args('input') input: UpdateProductInput) {
    const { id, ...data } = input;
    return this.productService.update(id, data);
  }

  @Mutation(() => ProductType, { description: 'Удалить товар' })
  removeProduct(@Args('id', { type: () => Int, description: 'ID товара' }) id: number) {
    return this.productService.remove(id);
  }

  @ResolveField(() => [ReviewType], { description: 'Отзывы к товару' })
  reviews(@Parent() product: ProductType) {
    return this.reviewService.findByProduct(product.id);
  }

  @ResolveField(() => CategoryType, { description: 'Категория товара' })
  category(@Parent() product: ProductType) {
    return this.categoryService.findOne(product.categoryId);
  }
}