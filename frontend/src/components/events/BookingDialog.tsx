import { useState } from 'react'
import {
  CalendarDays,
  LoaderCircle,
  MapPin,
  Minus,
  Plus,
  Ticket,
} from 'lucide-react'

import { Modal } from '../ui/Modal'
import { ErrorMessage } from '../ui/ErrorMessage'
import type { Event } from '../../types'
import {
  formatDate,
  formatPrice,
  formatTime,
  isPastEvent,
} from '../../utils/formatters'
import { getErrorMessage } from '../../utils/errors'

interface BookingDialogProps {
  event: Event
  onClose: () => void
  onConfirm: (tickets: number) => Promise<void>
}

export function BookingDialog({
  event,
  onClose,
  onConfirm,
}: BookingDialogProps) {
  const [quantity, setQuantity] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const total = Number(event.ticket_price) * quantity

  const unavailable =
    event.seats_available === 0 ||
    isPastEvent(event.starts_at) ||
    quantity > event.seats_available

  async function handleConfirm() {
    if (unavailable || submitting) return

    setError('')
    setSubmitting(true)

    try {
      await onConfirm(quantity)
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title="Book your tickets"
      onClose={onClose}
      busy={submitting}
    >
      <div className="space-y-6">
        {error && <ErrorMessage message={error} />}

        <div className="rounded-xl bg-indigo-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {event.category}
          </p>

          <h3 className="mt-2 text-lg font-bold">
            {event.name}
          </h3>

          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <MapPin size={16} />
              {event.venue}
            </p>

            <p className="flex items-center gap-2">
              <CalendarDays size={16} />
              {formatDate(event.starts_at)} ·{' '}
              {formatTime(event.starts_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">
              Number of tickets
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {event.seats_available} seats available
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              aria-label="Decrease quantity"
              disabled={quantity <= 1 || submitting}
              onClick={() => setQuantity((value) => value - 1)}
              className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40"
            >
              <Minus size={18} />
            </button>

            <span
              aria-live="polite"
              className="min-w-6 text-center text-lg font-bold"
            >
              {quantity}
            </span>

            <button
              aria-label="Increase quantity"
              disabled={
                quantity >= event.seats_available || submitting
              }
              onClick={() => setQuantity((value) => value + 1)}
              className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-xl bg-slate-50 p-4">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Price per ticket</span>
            <span>{formatPrice(event.ticket_price)}</span>
          </div>

          <div className="flex justify-between text-sm text-slate-600">
            <span>Quantity</span>
            <span>× {quantity}</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="font-semibold">
              Total amount
            </span>

            <span
              data-testid="booking-total"
              className="text-2xl font-bold text-primary"
            >
              {formatPrice(total)}
            </span>
          </div>
        </div>

        <button
          disabled={submitting || unavailable}
          onClick={() => void handleConfirm()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {submitting ? (
            <>
              <LoaderCircle size={19} className="animate-spin" />
              Confirming...
            </>
          ) : (
            <>
              <Ticket size={19} />
              Confirm booking
            </>
          )}
        </button>

        <p className="text-center text-xs leading-relaxed text-slate-500">
          You can cancel your booking before the event starts.
          No online payment is collected.
        </p>
      </div>
    </Modal>
  )
}