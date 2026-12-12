import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { EventForm } from '../components/admin/EventForm'
import type { Event } from '../types'

const sampleEvent: Event = {
  id: 1,
  event_code: 'EVT001',
  name: 'Technology Summit',
  venue: 'New Delhi',
  category: 'conference',
  starts_at: new Date(Date.now() + 86400000).toISOString(),
  ticket_price: '499.00',
  seats_available: 100,
}

describe('EventForm', () => {
  it('displays the fields required to create an event', () => {
    render(
      <EventForm
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Event code')).toBeInTheDocument()
    expect(screen.getByLabelText('Event name')).toBeInTheDocument()
    expect(screen.getByLabelText('Venue')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(screen.getByLabelText('Date and time')).toBeInTheDocument()
    expect(screen.getByLabelText('Ticket price')).toBeInTheDocument()
    expect(screen.getByLabelText('Available seats')).toBeInTheDocument()
  })

  it('prefills existing event information when editing', () => {
    render(
      <EventForm
        event={sampleEvent}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Event name')).toHaveValue(
      'Technology Summit',
    )

    expect(screen.getByLabelText('Event code')).toHaveValue(
      'EVT001',
    )
  })

  it('does not allow seat inventory editing through event updates', () => {
    render(
      <EventForm
        event={sampleEvent}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    )

    expect(
      screen.queryByLabelText('Available seats'),
    ).not.toBeInTheDocument()
  })

  it('submits updated event details without seat inventory', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)

    render(
      <EventForm
        event={sampleEvent}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    )

    const nameInput = screen.getByLabelText('Event name')

    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'Updated Summit')

    await userEvent.click(
      screen.getByRole('button', { name: 'Save changes' }),
    )

    expect(onSubmit).toHaveBeenCalledOnce()

    const payload = onSubmit.mock.calls[0][0]

    expect(payload.name).toBe('Updated Summit')
    expect(payload).not.toHaveProperty('seats_available')
  })

  it('calls the cancel handler', async () => {
    const onCancel = vi.fn()

    render(
      <EventForm
        onSubmit={vi.fn()}
        onCancel={onCancel}
      />,
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Cancel' }),
    )

    expect(onCancel).toHaveBeenCalledOnce()
  })
})