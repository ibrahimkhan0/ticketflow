import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { AdminEventTable } from '../components/admin/AdminEventTable'
import type { Event } from '../types'

const event: Event = {
  id: 1,
  event_code: 'EVT001',
  name: 'Technology Summit',
  venue: 'New Delhi',
  category: 'conference',
  starts_at: new Date(Date.now() + 86400000).toISOString(),
  ticket_price: '499.00',
  seats_available: 100,
}

function renderTable(events: Event[] = [event]) {
  const onEdit = vi.fn()
  const onDelete = vi.fn()
  const onAddSeats = vi.fn()

  render(
    <AdminEventTable
      events={events}
      onEdit={onEdit}
      onDelete={onDelete}
      onAddSeats={onAddSeats}
    />,
  )

  return { onEdit, onDelete, onAddSeats }
}

describe('AdminEventTable', () => {
  it('displays event details', () => {
    renderTable()

    expect(
      screen.getByText('Technology Summit'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('EVT001'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('New Delhi'),
    ).toBeInTheDocument()
  })

  it('calls the edit handler with the selected event', async () => {
    const { onEdit } = renderTable()

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Edit Technology Summit',
      }),
    )

    expect(onEdit).toHaveBeenCalledWith(event)
  })

  it('calls the delete handler with the selected event', async () => {
    const { onDelete } = renderTable()

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Delete Technology Summit',
      }),
    )

    expect(onDelete).toHaveBeenCalledWith(event)
  })

  it('calls the add seats handler with the selected event', async () => {
    const { onAddSeats } = renderTable()

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Add seats to Technology Summit',
      }),
    )

    expect(onAddSeats).toHaveBeenCalledWith(event)
  })

  it('displays a sold-out indicator when no seats remain', () => {
    renderTable([
      { ...event, seats_available: 0 },
    ])

    expect(
      screen.getByText('Sold out'),
    ).toBeInTheDocument()
  })
})