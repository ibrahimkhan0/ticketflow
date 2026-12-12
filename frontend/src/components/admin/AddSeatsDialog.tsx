import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowDown, LoaderCircle, Users } from 'lucide-react'

import { Modal } from '../ui/Modal'
import { ErrorMessage } from '../ui/ErrorMessage'
import { getErrorMessage } from '../../utils/errors'
import type { Event } from '../../types'

interface AddSeatsDialogProps {
  event: Event
  onClose: () => void
  onConfirm: (seats: number) => Promise<void>
}

export function AddSeatsDialog({
  event,
  onClose,
  onConfirm,
}: AddSeatsDialogProps) {
  const [seats, setSeats] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const quantity = Number(seats)

  const valid =
    Number.isInteger(quantity) &&
    quantity > 0 &&
    quantity + event.seats_available <= 2147483647

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()

    if (!valid || submitting) return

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
      title="Add available seats"
      onClose={onClose}
      busy={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <ErrorMessage message={error} />}

        <div className="rounded-xl bg-indigo-50 p-4">
          <h3 className="font-semibold">{event.name}</h3>

          <p className="mt-1 text-sm text-slate-500">
            {event.event_code}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-sm text-slate-500">
            Current availability
          </p>

          <p className="mt-2 text-2xl font-bold">
            {event.seats_available} seats
          </p>
        </div>

        <div>
          <label
            htmlFor="additional-seats"
            className="mb-2 block text-sm font-medium"
          >
            Additional seats
          </label>

          <input
            id="additional-seats"
            type="number"
            min={1}
            max={2147483647 - event.seats_available}
            step={1}
            required
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            placeholder="50"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {valid && (
          <>
            <ArrowDown className="mx-auto text-slate-400" />

            <div className="rounded-xl bg-emerald-50 p-4 text-center text-emerald-700">
              <p className="text-sm">Projected availability</p>

              <p className="mt-2 text-2xl font-bold">
                {event.seats_available + quantity} seats
              </p>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={!valid || submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {submitting ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Users size={18} />
          )}

          {submitting ? 'Adding seats...' : 'Add seats'}
        </button>
      </form>
    </Modal>
  )
}