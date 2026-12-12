import { describe, expect, it } from 'vitest'

import {
  formatPrice,
  formatDate,
  formatTime,
  isPastEvent,
} from '../utils/formatters'

describe('formatters', () => {
  it('formats string prices as INR', () => {
  expect(formatPrice('499.00')).toBe('₹499.00')
})

it('formats numeric prices with decimal values', () => {
  expect(formatPrice(1499.5)).toBe('₹1,499.50')
})

it('formats zero-priced tickets', () => {
  expect(formatPrice(0)).toBe('₹0.00')
})

  it('formats an event date', () => {
    expect(
      formatDate('2026-12-25T12:00:00'),
    ).toContain('2026')
  })

  it('formats an event time', () => {
    expect(
      formatTime('2026-12-25T12:30:00'),
    ).toMatch(/12:30/)
  })

  it('identifies past events', () => {
    expect(
      isPastEvent('2020-01-01T10:00:00Z'),
    ).toBe(true)
  })

  it('identifies future events', () => {
    const future = new Date(
      Date.now() + 86400000,
    ).toISOString()

    expect(isPastEvent(future)).toBe(false)
  })
})