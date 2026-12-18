import { OpenAccountDay } from '@application/usecases/index.js';
import { Body, Controller, Post, Version } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import {
  ErrorResponseDto,
  OpenAccountDayRequestDto,
  ValidationErrorResponseDto,
} from './dto/index.js';

/** Creates the day of an account; it answers 201. Example endpoint: POST /v1/account-days */
@ApiTags('Account days')
@Controller('account-days')
export class OpenAccountDayController {
  constructor(private readonly _openAccountDay: OpenAccountDay) {}

  @Version('1')
  @Post()
  @ApiOperation({
    summary: 'Abrir el día de una cuenta',
    description:
      'Crea el día con su saldo inicial y su moneda. El día empieza en estado OPEN. Responde 201 sin cuerpo.',
  })
  @ApiBody({ type: OpenAccountDayRequestDto })
  @ApiCreatedResponse({ description: 'Día abierto y guardado.' })
  @ApiBadRequestResponse({
    description: 'El día ya existe (DAY_ALREADY_EXISTS) u otra regla de negocio.',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description: 'Cuerpo con formato inválido.',
    type: ValidationErrorResponseDto,
  })
  async open(@Body() body: OpenAccountDayRequestDto): Promise<void> {
    await this._openAccountDay.execute({
      accountNumber: body.accountNumber,
      date: body.date,
      openingBalanceInCents: body.openingBalanceInCents,
      currency: body.currency,
    });
  }
}
