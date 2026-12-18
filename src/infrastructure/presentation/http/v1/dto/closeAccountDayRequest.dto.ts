import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Matches } from 'class-validator';

export class CloseAccountDayRequestDto {
  @ApiProperty({
    description:
      'Saldo final informado por el banco, en centavos enteros; puede ser cero o negativo.',
    example: 125000,
  })
  @IsInt()
  bankBalanceInCents!: number;

  @ApiProperty({ description: 'Moneda del saldo informado, en formato ISO 4217.', example: 'PEN' })
  @Matches(/^[A-Z]{3}$/)
  currency!: string;
}
