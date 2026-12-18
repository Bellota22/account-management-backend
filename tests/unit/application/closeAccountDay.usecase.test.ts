import { CloseAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Money } from '@domain/value-objects/index.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';

const DAY = { accountNumber: '104020010', date: '2026-11-16' };
const COMMAND = { ...DAY, bankBalanceInCents: -500, currency: 'PEN' };

describe('CloseAccountDay', () => {
  it('persists the closing of an overdrawn account', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository([
      AccountDay.open({ ...DAY, openingBalance: Money.of(-500, 'PEN') }),
    ]);

    await new CloseAccountDay({ accountDayRepository }).execute(COMMAND);

    const stored = await accountDayRepository.find(DAY.accountNumber, DAY.date);
    expect(stored?.status).toBe('CLOSED');
  });

  it('rejects a missing day', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository();
    await expect(
      new CloseAccountDay({ accountDayRepository }).execute(COMMAND),
    ).rejects.toMatchObject({
      code: 'DAY_NOT_FOUND',
    });
  });
});
