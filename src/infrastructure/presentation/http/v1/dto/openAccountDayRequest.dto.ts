import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Matches } from 'class-validator';

export class OpenAccountDayRequestDto {
  @ApiProperty({ description: 'Número de cuenta, de 6 a 20 dígitos.', example: '104020010' })
  @Matches(/^\d{6,20}$/)
  accountNumber!: string;

  @ApiProperty({ description: 'El día, YYYY-MM-DD.', example: '2026-11-16' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string;

  @ApiProperty({
    description:
      'Saldo inicial en centavos enteros; puede ser negativo. 100 centavos equivalen a S/ 1,00 en PEN.',
    example: 100000,
  })
  @IsInt()
  openingBalanceInCents!: number;

  @ApiProperty({ description: 'Moneda de la cuenta en formato ISO 4217.', example: 'PEN' })
  @Matches(/^[A-Z]{3}$/)
  currency!: string;
}
