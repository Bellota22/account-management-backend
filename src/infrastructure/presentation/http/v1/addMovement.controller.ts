import { AddMovement } from '@application/usecases/index.js';
import { Body, Controller, Param, Post, Version } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import {
  AccountDayParamsDto,
  AddMovementRequestDto,
  ErrorResponseDto,
  ValidationErrorResponseDto,
} from './dto/index.js';

/** Creates a movement of the day of an account; it answers 201. Example endpoint: POST /v1/account-days/104020010/2026-11-16/movements */
@ApiTags('Account days')
@Controller('account-days')
export class AddMovementController {
  constructor(private readonly _addMovement: AddMovement) {}

  @Version('1')
  @Post(':accountNumber/:date/movements')
  @ApiOperation({
    summary: 'Agregar un movimiento al día',
    description:
      'Registra un abono (CREDIT) o un cargo (DEBIT). El importe va en centavos enteros y es positivo. ' +
      'Responde 201 sin cuerpo. Un día cerrado no admite movimientos.',
  })
  @ApiParam({
    name: 'accountNumber',
    description: 'Número de cuenta, de 6 a 20 dígitos.',
    example: '104020010',
  })
  @ApiParam({
    name: 'date',
    description: 'El día, YYYY-MM-DD.',
    example: '2026-11-16',
  })
  @ApiBody({ type: AddMovementRequestDto })
  @ApiCreatedResponse({ description: 'Movimiento guardado.' })
  @ApiBadRequestResponse({
    description:
      'Regla de negocio: día inexistente (DAY_NOT_FOUND), día cerrado (DAY_CLOSED), ' +
      'moneda distinta (CURRENCY_MISMATCH) u otra regla.',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description: 'Cuerpo o parámetros con formato inválido.',
    type: ValidationErrorResponseDto,
  })
  async add(
    @Param() params: AccountDayParamsDto,
    @Body() body: AddMovementRequestDto,
  ): Promise<void> {
    await this._addMovement.execute({
      accountNumber: params.accountNumber,
      date: params.date,
      kind: body.kind,
      amountInCents: body.amountInCents,
      currency: body.currency,
      description: body.description,
    });
  }
}
