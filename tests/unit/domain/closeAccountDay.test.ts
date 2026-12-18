import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';

function dayWithMovements(): AccountDay {
  const day = AccountDay.open({
    accountNumber: '104020010',
    date: '2026-11-16',
    openingBalance: Money.of(100_000, 'PEN'),
  });
  day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
  day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));
  return day;
}

describe('Closing the day of an account', () => {
  it('closes at the calculated balance and refuses further changes', () => {
    const day = dayWithMovements();
    day.close(Money.of(115_000, 'PEN'));

    expect(day.status).toBe('CLOSED');
    const closed = expect.objectContaining({ code: 'DAY_CLOSED' }) as Error;
    expect(() => day.close(Money.zero('PEN'))).toThrow(closed);
    expect(() => day.addMovement(new Movement('DEBIT', Money.of(1, 'PEN'), 'Pago'))).toThrow(
      closed,
    );
    expect(day.movements).toHaveLength(2);
  });

  it.each([
    [114_000, 'Al banco le faltan 1000 centavos de PEN.'],
    [115_050, 'Al banco le sobran 50 centavos de PEN.'],
  ] as const)('reports the difference for %i and allows a retry', (cents, detail) => {
    const day = dayWithMovements();

    expect(() => day.close(Money.of(cents, 'PEN'))).toThrow(
      expect.objectContaining({ code: 'CLOSING_BALANCE_MISMATCH', details: [detail] }) as Error,
    );
    expect(day.status).toBe('OPEN');
    day.close(Money.of(115_000, 'PEN'));
    expect(day.status).toBe('CLOSED');
  });

  it('rejects an equal amount in another currency', () => {
    const day = dayWithMovements();
    expect(() => day.close(Money.of(115_000, 'USD'))).toThrow(
      expect.objectContaining({ code: 'CURRENCY_MISMATCH' }) as Error,
    );
    expect(day.status).toBe('OPEN');
  });
});
