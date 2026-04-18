import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  userId: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  total: number;
}