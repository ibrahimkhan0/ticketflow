import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { EventCard } from '../components/events/EventCard'
import type { Event } from '../types'

const sampleEvent: Event = {
  id: 1,
  event_code: 'EVT001',
  name: 'Technology Summit',
  venue: 'New Delhi',
  category: 'conference',
  starts_at: new Date(
    Date.now() + 86400000,
  ).toISOString(),
  ticket_price: '499.00',
  seats_available: 100,
}

describe('EventCard', () => {
  it('displays event information', () => {
    render(
      <EventCard event={sampleEvent} onBook={vi.fn()} />,
    )

    expect(
      screen.getByText('Technology Summit'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('New Delhi'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('100 seats available'),
    ).toBeInTheDocument()
  })

  it('calls the booking handler for available events', async () => {
    const onBook = vi.fn()

    render(
      <EventCard event={sampleEvent} onBook={onBook} />,
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Book now' }),
    )

    expect(onBook).toHaveBeenCalledWith(sampleEvent)
  })

  it('disables booking when the event is sold out', () => {
    render(
      <EventCard
        event={{ ...sampleEvent, seats_available: 0 }}
        onBook={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Sold out' }),
    ).toBeDisabled()
  })

  it('disables booking for past events', () => {
    render(
      <EventCard
        event={{
          ...sampleEvent,
          starts_at: '2020-01-01T10:00:00Z',
        }}
        onBook={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Event ended' }),
    ).toBeDisabled()
  })
})