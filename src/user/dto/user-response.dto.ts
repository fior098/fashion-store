import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'ivan@example.com' })
  email: string;

  @ApiProperty({ example: 'Иван Петров' })
  name: string;

  @ApiProperty({ example: 'user' })
  role: string;

  @ApiProperty()
  createdAt: Date;
}