import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Subject } from 'rxjs';

@Injectable()
export class ProductService {
  private productEvents = new Subject<{ action: string; product: any }>();

  constructor(private prisma: PrismaService) {}

  get events$() {
    return this.productEvents.asObservable();
  }

  private mapProduct(product: any) {
    if (!product) return product;
    return { ...product, name: product.title };
  }

  async findAll() {
    const products = await this.prisma.product.findMany({ include: { category: true } });
    return products.map((p) => this.mapProduct(p));
  }

  async findAllPaginated(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.product.findMany({ skip, take: limit, include: { category: true }, orderBy: { id: 'desc' } }),
      this.prisma.product.count(),
    ]);
    return { data: data.map((p) => this.mapProduct(p)), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, reviews: { include: { user: true } } },
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return {
      ...this.mapProduct(product),
      reviews: product.reviews.map((r) => ({ ...r, text: r.content })),
    };
  }

  async create(dto: any) {
    const product = await this.prisma.product.create({
      data: {
        title: String(dto.title || dto.name),
        description: String(dto.description || ''),
        price: Number(dto.price),
        image: String(dto.image || ''),
        article: String(dto.article),
        category: { connect: { id: Number(dto.categoryId) } },
      },
      include: { category: true },
    });
    const mapped = this.mapProduct(product);
    this.productEvents.next({ action: 'created', product: mapped });
    return mapped;
  }

  async update(id: number, dto: any) {
    await this.findOne(id);
    const data: any = {};
    if (dto.title !== undefined) data.title = String(dto.title);
    if (dto.name !== undefined) data.title = String(dto.name);
    if (dto.description !== undefined) data.description = String(dto.description);
    if (dto.price !== undefined) data.price = Number(dto.price);
    if (dto.image !== undefined) data.image = String(dto.image);
    if (dto.categoryId !== undefined) data.category = { connect: { id: Number(dto.categoryId) } };
    const product = await this.prisma.product.update({ where: { id }, data, include: { category: true } });
    const mapped = this.mapProduct(product);
    this.productEvents.next({ action: 'updated', product: mapped });
    return mapped;
  }

  async remove(id: number) {
    await this.findOne(id);
    const product = await this.prisma.product.delete({ where: { id } });
    const mapped = this.mapProduct(product);
    this.productEvents.next({ action: 'deleted', product: mapped });
    return mapped;
  }

  findByCategory(categoryId: number) {
    return this.prisma.product.findMany({
      where: { categoryId },
      include: { category: true, reviews: true },
    });
  }

  async findOneRaw(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, reviews: true },
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }
}