import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';

/** Which day of which account the URL talks about. */
export class AccountDayParamsDto {
  @ApiProperty({ description: 'Número de cuenta, de 6 a 20 dígitos.', example: '104020010' })
  @Matches(/^\d{6,20}$/)
  accountNumber!: string;

  @ApiProperty({ description: 'El día, YYYY-MM-DD.', example: '2026-11-16' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string;
}
