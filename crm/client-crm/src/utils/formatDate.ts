const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatDate(iso: string): string {
  const date = new Date(iso)
  return isNaN(date.getTime()) ? iso : formatter.format(date)
}

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}
