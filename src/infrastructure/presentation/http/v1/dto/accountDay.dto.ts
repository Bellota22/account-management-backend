import type { AccountDayItem } from '@application/models/index.js';
import type { AccountDayStatus } from '@domain/aggregates/index.js';
import type { MovementKind } from '@domain/entities/index.js';
import { ApiProperty } from '@nestjs/swagger';

export class MovementDto {
  @ApiProperty({
    description: 'CREDIT es un abono y DEBIT un cargo.',
    enum: ['CREDIT', 'DEBIT'],
    example: 'CREDIT',
  })
  kind: MovementKind;

  @ApiProperty({
    description:
      'Importe en centavos enteros de la moneda de la cuenta; 100 centavos equivalen a una unidad (S/ 1,00 en PEN). Siempre positivo.',
    example: 25000,
  })
  amountInCents: number;

  @ApiProperty({ example: 'Cobranza' })
  description: string;

  constructor(movement: AccountDayItem['movements'][number]) {
    this.kind = movement.kind;
    this.amountInCents = movement.amountInCents;
    this.description = movement.description;
  }
}

export class AccountDayDto {
  @ApiProperty({ example: '104020010' })
  accountNumber: string;

  @ApiProperty({ description: 'El día en formato YYYY-MM-DD.', example: '2026-11-16' })
  date: string;

  @ApiProperty({ description: 'Estado actual del día.', enum: ['OPEN', 'CLOSED'], example: 'OPEN' })
  status: AccountDayStatus;

  @ApiProperty({ description: 'Código ISO 4217 de la moneda.', example: 'PEN' })
  currency: string;

  @ApiProperty({
    description:
      'Saldo inicial en centavos enteros; puede ser negativo. 100 centavos equivalen a S/ 1,00 en PEN.',
    example: 100000,
  })
  openingBalanceInCents: number;

  @ApiProperty({ type: [MovementDto] })
  movements: MovementDto[];

  @ApiProperty({
    description:
      'Saldo inicial más abonos menos cargos, en centavos enteros (100 centavos = S/ 1,00 en PEN).',
    example: 125000,
  })
  calculatedClosingInCents: number;

  constructor(day: AccountDayItem) {
    this.accountNumber = day.accountNumber;
    this.date = day.date;
    this.status = day.status;
    this.currency = day.currency;
    this.openingBalanceInCents = day.openingBalanceInCents;
    this.movements = day.movements.map((movement) => new MovementDto(movement));
    this.calculatedClosingInCents = day.calculatedClosingInCents;
  }
}
