import assert from 'node:assert/strict'
import { test } from 'node:test'
import { feeCents, parseAmountCents } from '../src/money.ts'

test('accepts USD amounts at the limits and normalizes them to cents', () => {
  assert.equal(parseAmountCents('10'), 1_000)
  assert.equal(parseAmountCents(' 100.5 '), 10_050)
  assert.equal(parseAmountCents('1000.00'), 100_000)
})

test('rejects missing, out-of-range, and over-precision amounts', () => {
  for (const amount of ['', '9.99', '1000.01', '-100', '10.001', 'abc', 'NaN', 'Infinity']) {
    assert.equal(parseAmountCents(amount), null, amount)
  }
})

test('previews the backend minimum, half-up rounding, and maximum transfer', () => {
  const cases = [
    [1_000, 200, 1_200],
    [6_667, 200, 6_867],
    [6_683, 200, 6_883],
    [6_684, 201, 6_885],
    [10_050, 302, 10_352],
    [12_050, 362, 12_412],
    [100_000, 3_000, 103_000],
  ]

  for (const [amount, fee, total] of cases) {
    assert.equal(feeCents(amount), fee)
    assert.equal(amount + feeCents(amount), total)
  }
})
