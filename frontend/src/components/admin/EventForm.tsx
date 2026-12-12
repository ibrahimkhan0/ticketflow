import { useState } from 'react'
import type { FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'

import { ErrorMessage } from '../ui/ErrorMessage'
import { getErrorMessage } from '../../utils/errors'

import type {
  Event,
  EventCreate,
  EventUpdate,
} from '../../types'

interface EventFormProps {
  event?: Event
  onSubmit: (data: EventCreate | EventUpdate) => Promise<void>
  onCancel: () => void
  busy?: boolean
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-indigo-100'

const labelClass =
  'mb-2 block text-sm font-medium text-slate-700'

function toLocalDateTime(value: string): string {
  const date = new Date(value)

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  )

  return localDate.toISOString().slice(0, 16)
}

export function EventForm({
  event,
  onSubmit,
  onCancel,
  busy = false,
}: EventFormProps) {
  const editing = event !== undefined

  const [eventCode, setEventCode] = useState(
    event?.event_code ?? '',
  )

  const [name, setName] = useState(event?.name ?? '')
  const [venue, setVenue] = useState(event?.venue ?? '')

  const [category, setCategory] = useState(
    event?.category ?? 'conference',
  )

  const [startsAt, setStartsAt] = useState(
    event ? toLocalDateTime(event.starts_at) : '',
  )

  const [ticketPrice, setTicketPrice] = useState(
    event?.ticket_price ?? '',
  )

  const [seats, setSeats] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isBusy = busy || submitting

  async function handleSubmit(
    formEvent: FormEvent<HTMLFormElement>,
  ) {
    formEvent.preventDefault()

    if (isBusy) return

    setError('')

    if (!eventCode.trim() || !name.trim() || !venue.trim()) {
      setError('Please complete all required fields.')
      return
    }

    const date = new Date(startsAt)
    const price = Number(ticketPrice)

    if (Number.isNaN(date.getTime())) {
      setError('Please enter a valid event date.')
      return
    }

    if (
      ticketPrice.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError('Ticket price must be zero or greater.')
      return
    }

    const details: EventUpdate = {
      event_code: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      starts_at: date.toISOString(),
      ticket_price: ticketPrice,
    }

    let payload: EventCreate | EventUpdate = details

    if (!editing) {
      const seatCount = Number(seats)

      if (
        seats === '' ||
        !Number.isInteger(seatCount) ||
        seatCount < 0 ||
        seatCount > 2147483647
      ) {
        setError('Available seats must be a valid whole number.')
        return
      }

      payload = {
        ...details,
        seats_available: seatCount,
      }
    }

    setSubmitting(true)

    try {
      await onSubmit(payload)
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <ErrorMessage message={error} />}

      <div>
        <label htmlFor="event-code" className={labelClass}>
          Event code
        </label>

        <input
          id="event-code"
          required
          maxLength={50}
          value={eventCode}
          onChange={(e) => setEventCode(e.target.value)}
          placeholder="EVT010"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="event-name" className={labelClass}>
          Event name
        </label>

        <input
          id="event-name"
          required
          maxLength={255}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Technology Conference"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="event-venue" className={labelClass}>
          Venue
        </label>

        <input
          id="event-venue"
          required
          maxLength={255}
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          placeholder="New Delhi"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="event-category" className={labelClass}>
          Category
        </label>

        <select
          id="event-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputClass}
        >
          {Array.from(
            new Set([
              'conference',
              'concert',
              'sports',
              'theatre',
              'other',
              category,
            ]),
          ).map((item) => (
            <option key={item} value={item}>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="event-date" className={labelClass}>
          Date and time
        </label>

        <input
          id="event-date"
          type="datetime-local"
          required
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          className={inputClass}
        />

        <p className="mt-2 text-xs text-slate-500">
          Enter the event time in your local timezone.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ticket-price" className={labelClass}>
            Ticket price
          </label>

          <input
            id="ticket-price"
            type="number"
            min={0}
            max="9999999999.99"
            step="0.01"
            required
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value)}
            placeholder="499.00"
            className={inputClass}
          />
        </div>

        {!editing && (
          <div>
            <label
              htmlFor="available-seats"
              className={labelClass}
            >
              Available seats
            </label>

            <input
              id="available-seats"
              type="number"
              min={0}
              max={2147483647}
              step={1}
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              placeholder="100"
              className={inputClass}
            />
          </div>
        )}
      </div>

      {editing && (
        <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
          This event currently has {event.seats_available} available
          seats. Use the Add seats action to increase inventory.
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={isBusy}
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isBusy}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {isBusy && (
            <LoaderCircle size={17} className="animate-spin" />
          )}

          {isBusy
            ? 'Saving...'
            : editing
              ? 'Save changes'
              : 'Create event'}
        </button>
      </div>
    </form>
  )
}