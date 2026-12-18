import { MOVEMENT_KINDS, type MovementKind } from '@domain/entities/index.js';
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsNotEmpty, IsString, Matches, MaxLength, Min } from 'class-validator';

export class AddMovementRequestDto {
  @ApiProperty({
    description: 'Tipo de movimiento: CREDIT es un abono y DEBIT un cargo.',
    enum: MOVEMENT_KINDS,
    example: 'CREDIT',
  })
  @IsIn(MOVEMENT_KINDS)
  kind!: MovementKind;

  @ApiProperty({
    description:
      'Importe en centavos enteros; 100 centavos equivalen a S/ 1,00 en PEN. Ej.: 25000 = S/ 250,00. Siempre positivo.',
    example: 25000,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  amountInCents!: number;

  @ApiProperty({
    description: 'Moneda del movimiento en formato ISO 4217; PEN es el sol peruano.',
    example: 'PEN',
  })
  @Matches(/^[A-Z]{3}$/)
  currency!: string;

  @ApiProperty({
    description: 'Descripción del movimiento.',
    example: 'Cobranza',
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  description!: string;
}
