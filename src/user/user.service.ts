import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
  }

  async findAllPaginated(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.user.findMany({ skip, take: limit, select: { id: true, email: true, name: true, role: true, createdAt: true } }),
      this.prisma.user.count(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { orders: true, reviews: true } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  create(dto: any) {
    return this.prisma.user.create({
      data: {
        email: String(dto.email),
        name: String(dto.name),
        password: dto.password ? String(dto.password) : undefined,
        role: dto.role ? String(dto.role) : 'user',
      },
    });
  }

  async update(id: number, dto: any) {
    await this.findOne(id);
    const data: any = {};
    if (dto.email !== undefined) data.email = String(dto.email);
    if (dto.name !== undefined) data.name = String(dto.name);
    if (dto.role !== undefined) data.role = String(dto.role);
    return this.prisma.user.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.user.delete({ where: { id } });
  }
}