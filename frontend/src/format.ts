const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export function formatUsd(amount: number | string) {
  return usd.format(Number(amount))
}

export function formatDate(value: string) {
  return dateTime.format(new Date(value))
}
