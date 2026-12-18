import { ApiProperty } from '@nestjs/swagger';

export class ErrorDetailDto {
  @ApiProperty({
    description: 'Código del catálogo de errores de negocio.',
    example: 'DAY_NOT_FOUND',
  })
  code!: string;

  @ApiProperty({
    description: 'Mensaje de negocio para el usuario.',
    example: 'El día de la cuenta no existe.',
  })
  message!: string;

  @ApiProperty({
    description: 'Detalles del caso concreto que produjo el error.',
    type: [String],
    example: ['La cuenta 104020010 no tiene el día 2026-11-17.'],
  })
  details!: string[];
}

export class ErrorResponseDto {
  @ApiProperty({ type: ErrorDetailDto })
  error!: ErrorDetailDto;
}

export class ValidationErrorResponseDto {
  @ApiProperty({
    description: 'Errores de validación del formato de la solicitud.',
    type: [String],
    example: ['amountInCents must be an integer number'],
  })
  message!: string[];

  @ApiProperty({ example: 'Unprocessable Entity' })
  error!: string;

  @ApiProperty({ example: 422 })
  statusCode!: number;
}
