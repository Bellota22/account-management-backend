import { GetAccountDay } from '@application/usecases/index.js';
import { Controller, Get, Param, Version } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import {
  AccountDayDto,
  AccountDayParamsDto,
  ErrorResponseDto,
  ValidationErrorResponseDto,
} from './dto/index.js';

/** The day of an account. Example endpoint: GET /v1/account-days/104020010/2026-11-16 */
@ApiTags('Account days')
@Controller('account-days')
export class GetAccountDayController {
  constructor(private readonly _getAccountDay: GetAccountDay) {}

  @Version('1')
  @Get(':accountNumber/:date')
  @ApiOperation({
    summary: 'Consultar el día de una cuenta',
    description:
      'Devuelve el estado, la moneda, el saldo inicial, los movimientos y el saldo calculado del día.',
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
  @ApiOkResponse({ description: 'Día encontrado.', type: AccountDayDto })
  @ApiBadRequestResponse({
    description: 'El día de la cuenta no existe (DAY_NOT_FOUND).',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description: 'Parámetros con formato inválido.',
    type: ValidationErrorResponseDto,
  })
  async get(@Param() params: AccountDayParamsDto): Promise<AccountDayDto> {
    return new AccountDayDto(
      await this._getAccountDay.execute({
        accountNumber: params.accountNumber,
        date: params.date,
      }),
    );
  }
}
