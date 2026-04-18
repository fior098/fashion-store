import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Футболка Лето' })
  name: string;

  @ApiProperty({ example: 'ART-001' })
  article: string;

  @ApiProperty({ example: 'Легкая хлопковая футболка', required: false })
  description?: string;

  @ApiProperty({ example: 1999.99 })
  price: number;

  @ApiProperty({ example: '/images/1.jpg', required: false })
  image?: string;

  @ApiProperty({ example: 1 })
  categoryId: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}