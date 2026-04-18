import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  private mapReview(review: any) {
    if (!review) return review;
    return {
      ...review,
      text: review.content,
      product: review.product ? { ...review.product, name: review.product.title } : review.product,
    };
  }

  async findAll() {
    const reviews = await this.prisma.review.findMany({ include: { user: true, product: true } });
    return reviews.map((r) => this.mapReview(r));
  }

  async findAllPaginated(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.review.findMany({ skip, take: limit, include: { user: true, product: true }, orderBy: { id: 'desc' } }),
      this.prisma.review.count(),
    ]);
    return { data: data.map((r) => this.mapReview(r)), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const review = await this.prisma.review.findUnique({ where: { id }, include: { user: true, product: true } });
    if (!review) throw new NotFoundException(`Review ${id} not found`);
    return this.mapReview(review);
  }

  async findByProduct(productId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { productId },
      include: { user: true, product: true },
      orderBy: { id: 'desc' },
    });
    return reviews.map((r) => this.mapReview(r));
  }

  async findByUser(userId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { userId },
      include: { user: true, product: true },
      orderBy: { id: 'desc' },
    });
    return reviews.map((r) => this.mapReview(r));
  }

  async create(dto: any) {
    const review = await this.prisma.review.create({
      data: {
        rating: Number(dto.rating),
        content: String(dto.content || dto.text),
        user: { connect: { id: Number(dto.userId) } },
        product: { connect: { id: Number(dto.productId) } },
      },
      include: { user: true, product: true },
    });
    return this.mapReview(review);
  }

  async update(id: number, dto: any) {
    await this.findOne(id);
    const data: any = {};
    if (dto.rating !== undefined) data.rating = Number(dto.rating);
    if (dto.content !== undefined) data.content = String(dto.content);
    if (dto.text !== undefined) data.content = String(dto.text);
    const review = await this.prisma.review.update({ where: { id }, data, include: { user: true, product: true } });
    return this.mapReview(review);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.review.delete({ where: { id } });
  }
}