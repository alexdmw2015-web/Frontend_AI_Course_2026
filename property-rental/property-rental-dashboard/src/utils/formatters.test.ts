import { formatCurrency } from './formatCurrency'
import { formatDate, formatDateTime } from './formatDate'

describe('formatCurrency', () => {
  it('formats USD amounts without decimal places', () => {
    expect(formatCurrency(2400)).toBe('$2,400')
    expect(formatCurrency(5200)).toBe('$5,200')
  })
})

describe('formatDate', () => {
  it('formats ISO dates in a readable short form', () => {
    expect(formatDate('2026-05-28T14:30:00.000Z')).toMatch(/May 28, 2026/)
  })
})

describe('formatDateTime', () => {
  it('includes time in the formatted output', () => {
    const formatted = formatDateTime('2026-05-28T14:30:00.000Z')
    expect(formatted).toMatch(/May 28, 2026/)
    expect(formatted).toMatch(/\d{1,2}:\d{2}/)
  })
})
