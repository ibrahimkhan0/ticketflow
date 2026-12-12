import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { AddSeatsDialog } from '../components/admin/AddSeatsDialog'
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
  ticket_price: '499.00',
  seats_available: 100,
}

describe('AddSeatsDialog', () => {
  it('displays the current seat inventory', () => {
    render(
      <AddSeatsDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    expect(screen.getByText('100 seats')).toBeInTheDocument()
  })

  it('updates the projected seat inventory', async () => {
    render(
      <AddSeatsDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    await userEvent.type(
      screen.getByLabelText('Additional seats'),
      '50',
    )

    expect(screen.getByText('150 seats')).toBeInTheDocument()
  })

  it('disables submission for zero seats', async () => {
    render(
      <AddSeatsDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    await userEvent.type(
      screen.getByLabelText('Additional seats'),
      '0',
    )

    expect(
      screen.getByRole('button', { name: 'Add seats' }),
    ).toBeDisabled()
  })

  it('submits a valid seat quantity', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined)

    render(
      <AddSeatsDialog
        event={event}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />,
    )

    await userEvent.type(
      screen.getByLabelText('Additional seats'),
      '25',
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Add seats' }),
    )

    expect(onConfirm).toHaveBeenCalledWith(25)
  })
})