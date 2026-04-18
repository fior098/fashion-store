import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.order.findMany({ include: { user: true }, orderBy: { id: 'desc' } });
  }

  async findAllPaginated(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.order.findMany({ skip, take: limit, include: { user: true }, orderBy: { id: 'desc' } }),
      this.prisma.order.count(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { user: true } });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  findByUser(userId: number) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { user: true },
      orderBy: { id: 'desc' },
    });
  }

  create(dto: any) {
    return this.prisma.order.create({
      data: {
        userId: Number(dto.userId),
        total: Number(dto.total),
      },
      include: { user: true },
    });
  }

  async update(id: number, dto: UpdateOrderDto) {
    await this.findOne(id);
    const data: any = {};
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.total !== undefined) data.total = Number(dto.total);
    return this.prisma.order.update({ where: { id }, data, include: { user: true } });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.order.delete({ where: { id } });
  }
}