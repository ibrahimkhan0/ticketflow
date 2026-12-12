import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { BookingCard } from '../components/bookings/BookingCard'
import type { BookingHistory } from '../types'

const booking: BookingHistory = {
  id: 1,
  user_id: 1,
  event_id: 1,
  tickets: 2,
  total_price: '998.00',
  booked_at: new Date().toISOString(),
  status: 'confirmed',
  event_name: 'Technology Summit',
  event_venue: 'New Delhi',
  event_starts_at: new Date(
    Date.now() + 86400000,
  ).toISOString(),
}

describe('BookingCard', () => {
  it('displays booking details', () => {
    render(
      <BookingCard booking={booking} onCancel={vi.fn()} />,
    )

    expect(
      screen.getByText('Technology Summit'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('2 tickets'),
    ).toBeInTheDocument()
  })

  it('displays the confirmed status', () => {
    render(
      <BookingCard booking={booking} onCancel={vi.fn()} />,
    )

    expect(
      screen.getByText('Confirmed'),
    ).toBeInTheDocument()
  })

  it('allows cancellation before the event starts', async () => {
    const onCancel = vi.fn()

    render(
      <BookingCard booking={booking} onCancel={onCancel} />,
    )

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Cancel booking',
      }),
    )

    expect(onCancel).toHaveBeenCalledWith(booking)
  })

  it('does not allow cancelled bookings to be cancelled again', () => {
    render(
      <BookingCard
        booking={{ ...booking, status: 'cancelled' }}
        onCancel={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Cancelled'),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', {
        name: 'Cancel booking',
      }),
    ).not.toBeInTheDocument()
  })

  it('does not allow cancellation after the event starts', () => {
    render(
      <BookingCard
        booking={{
          ...booking,
          event_starts_at: '2020-01-01T10:00:00Z',
        }}
        onCancel={vi.fn()}
      />,
    )

    expect(
      screen.queryByRole('button', {
        name: 'Cancel booking',
      }),
    ).not.toBeInTheDocument()
  })
})