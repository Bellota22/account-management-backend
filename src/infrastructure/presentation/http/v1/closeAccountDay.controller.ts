import { CloseAccountDay } from '@application/usecases/index.js';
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
  CloseAccountDayRequestDto,
  ErrorResponseDto,
  ValidationErrorResponseDto,
} from './dto/index.js';

/** Closes the day against the bank's informed balance. Example endpoint: POST /v1/account-days/104020010/2026-11-16/closings */
@ApiTags('Account days')
@Controller('account-days')
export class CloseAccountDayController {
  constructor(private readonly _closeAccountDay: CloseAccountDay) {}

  @Version('1')
  @Post(':accountNumber/:date/closings')
  @ApiOperation({
    summary: 'Cerrar el día con el saldo del banco',
    description:
      'Cierra el día solamente si el saldo informado por el banco coincide con el calculado ' +
      '(saldo inicial más abonos menos cargos). Responde 201 sin cuerpo. Si no coincide, responde 400 ' +
      'e informa cuánto falta o sobra sin cambiar el estado a CLOSED.',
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
  @ApiBody({ type: CloseAccountDayRequestDto })
  @ApiCreatedResponse({ description: 'Día cerrado y guardado; su estado pasa a CLOSED.' })
  @ApiBadRequestResponse({
    description:
      'El saldo no coincide (CLOSING_BALANCE_MISMATCH), el día ya está cerrado (DAY_CLOSED), ' +
      'no existe (DAY_NOT_FOUND) o la moneda es distinta (CURRENCY_MISMATCH).',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description: 'Cuerpo o parámetros con formato inválido.',
    type: ValidationErrorResponseDto,
  })
  async close(
    @Param() params: AccountDayParamsDto,
    @Body() body: CloseAccountDayRequestDto,
  ): Promise<void> {
    await this._closeAccountDay.execute({
      accountNumber: params.accountNumber,
      date: params.date,
      bankBalanceInCents: body.bankBalanceInCents,
      currency: body.currency,
    });
  }
}
