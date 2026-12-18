import { AccountDaysModule } from '@infrastructure/modules/accountDays.module.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const DAY = '/v1/account-days/104020010/2026-11-16';
const URL = `${DAY}/closings`;
const BALANCE = { bankBalanceInCents: 100_000, currency: 'PEN' };

describe('POST /v1/account-days/:accountNumber/:date/closings', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer() as Parameters<typeof request>[0]);

  beforeEach(async () => {
    const module = await Test.createTestingModule({ imports: [AccountDaysModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
    await http()
      .post('/v1/account-days')
      .send({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalanceInCents: 100_000,
        currency: 'PEN',
      })
      .expect(201);
  });

  afterEach(async () => {
    await app.close();
  });

  it('answers 201 and exposes the closed day on the next read', async () => {
    await http().post(URL).send(BALANCE).expect(201);
    const response = await http().get(DAY).expect(200);
    expect(response.body).toMatchObject({ status: 'CLOSED' });
  });

  it('reports a shortfall without closing the day', async () => {
    const response = await http()
      .post(URL)
      .send({ ...BALANCE, bankBalanceInCents: 99_000 })
      .expect(400);
    expect(response.body).toEqual({
      error: {
        code: 'CLOSING_BALANCE_MISMATCH',
        message: 'El saldo del banco no coincide con el saldo calculado.',
        details: ['Al banco le faltan 1000 centavos de PEN.'],
      },
    });
    const day = await http().get(DAY).expect(200);
    expect(day.body).toMatchObject({ status: 'OPEN' });
  });

  it.each([
    { ...BALANCE, bankBalanceInCents: 10.5 },
    { ...BALANCE, currency: 'pen' },
  ])('answers 422 for an invalid balance: %j', async (body) => {
    await http().post(URL).send(body).expect(422);
  });
});
