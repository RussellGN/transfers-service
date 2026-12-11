export function parseAmountCents(value: string) {
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(value.trim())
  if (!match) return null

  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
  return cents >= 1_000 && cents <= 100_000 ? cents : null
}

export function feeCents(amountCents: number) {
  // Match Decimal ROUND_HALF_UP at 3%, with a minimum fee of $2.
  return Math.max(200, Math.floor((amountCents * 3 + 50) / 100))
}
