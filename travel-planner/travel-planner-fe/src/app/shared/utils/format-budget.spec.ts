import { formatBudget } from './format-budget';

describe('formatBudget', () => {
  it('formats USD amounts without fractional digits', () => {
    expect(formatBudget(1234.56)).toBe('$1,235');
  });

  it('formats zero as USD', () => {
    expect(formatBudget(0)).toBe('$0');
  });
});
