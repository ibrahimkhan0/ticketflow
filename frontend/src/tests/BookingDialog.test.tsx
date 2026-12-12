import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { BookingDialog } from '../components/events/BookingDialog'
import type { Event } from '../types'

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
  }

  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }
  }
})

const event: Event = {
  id: 1,
  event_code: 'EVT001',
  name: 'Technology Summit',
  venue: 'New Delhi',
  category: 'conference',
  starts_at: new Date(Date.now() + 86400000).toISOString(),
  ticket_price: '500.00',
  seats_available: 3,
}

describe('BookingDialog', () => {
  it('displays the selected event', () => {
    render(
      <BookingDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Technology Summit'),
    ).toBeInTheDocument()
  })

  it('updates the total when quantity increases', async () => {
    render(
      <BookingDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Increase quantity',
      }),
    )

    expect(
      screen.getByTestId('booking-total'),
    ).toHaveTextContent('₹1,000')
  })

  it('does not allow quantity below one', () => {
    render(
      <BookingDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', {
        name: 'Decrease quantity',
      }),
    ).toBeDisabled()
  })

  it('does not exceed available seats', async () => {
    render(
      <BookingDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    const increase = screen.getByRole('button', {
      name: 'Increase quantity',
    })

    await userEvent.click(increase)
    await userEvent.click(increase)

    expect(increase).toBeDisabled()
  })

  it('submits the selected ticket quantity', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined)

    render(
      <BookingDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />,
    )

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Increase quantity',
      }),
    )

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Confirm booking',
      }),
    )

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(2)
    })
  })

  it('disables booking for sold-out events', () => {
    render(
      <BookingDialog
        event={{ ...event, seats_available: 0 }}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', {
        name: 'Confirm booking',
      }),
    ).toBeDisabled()
  })
})