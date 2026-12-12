import {
  CalendarDays,
  CheckCircle,
  Clock,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react'

import type { BookingHistory } from '../../types'
import {
  formatDate,
  formatTime,
  formatPrice,
  isPastEvent,
} from '../../utils/formatters'

interface BookingCardProps {
  booking: BookingHistory
  onCancel: (booking: BookingHistory) => void
}

export function BookingCard({
  booking,
  onCancel,
}: BookingCardProps) {
  const cancelled = booking.status === 'cancelled'

  const canCancel =
    !cancelled &&
    !isPastEvent(booking.event_starts_at)

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
        <span className="text-xs font-medium text-slate-500">
          BOOKING #{String(booking.id).padStart(5, '0')}
        </span>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
            cancelled
              ? 'bg-red-100 text-red-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {cancelled ? (
            <XCircle size={14} />
          ) : (
            <CheckCircle size={14} />
          )}

          {cancelled ? 'Cancelled' : 'Confirmed'}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-indigo-50 p-4 text-primary">
            <Ticket size={26} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              {booking.event_name}
            </h2>

            <div className="mt-3 space-y-2 text-sm text-slate-500">
              <p className="flex items-center gap-2">
                <MapPin size={16} />
                {booking.event_venue}
              </p>

              <p className="flex items-center gap-2">
                <CalendarDays size={16} />
                {formatDate(booking.event_starts_at)}
              </p>

              <p className="flex items-center gap-2">
                <Clock size={16} />
                {formatTime(booking.event_starts_at)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
          <div>
            <p className="text-xs text-slate-500">
              Quantity
            </p>

            <p className="mt-1 font-semibold">
              {booking.tickets}{' '}
              {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Booking total
            </p>

            <p className="mt-1 text-lg font-bold">
              {formatPrice(booking.total_price)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Booked on {formatDate(booking.booked_at)}
          </p>

          {canCancel && (
            <button
              onClick={() => onCancel(booking)}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Cancel booking
            </button>
          )}

          {!cancelled && !canCancel && (
            <span className="text-xs text-slate-500">
              Cancellation unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  )
}