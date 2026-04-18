import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Футболки' })
  name: string;

  @ApiProperty({ example: 'Летние футболки', required: false })
  description?: string;
}