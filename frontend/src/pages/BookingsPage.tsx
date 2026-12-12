import { useState } from 'react'
import {
  CheckCircle,
  LoaderCircle,
  Ticket,
  XCircle,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { BookingCard } from '../components/bookings/BookingCard'
import { Modal } from '../components/ui/Modal'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import {
  useBookings,
  useCancelBooking,
} from '../hooks/useBookings'

import type { BookingHistory } from '../types'
import { getErrorMessage } from '../utils/errors'

type Filter = 'all' | 'confirmed' | 'cancelled'

export default function BookingsPage() {
  const navigate = useNavigate()

  const [filter, setFilter] = useState<Filter>('all')

  const [selectedBooking, setSelectedBooking] =
    useState<BookingHistory | null>(null)

  const [cancelError, setCancelError] = useState('')
  const [success, setSuccess] = useState('')

  const {
    data: bookings = [],
    isPending,
    isError,
    error,
    refetch,
  } = useBookings()

  const cancelMutation = useCancelBooking()

  const confirmedCount = bookings.filter(
    (booking) => booking.status === 'confirmed',
  ).length

  const cancelledCount = bookings.filter(
    (booking) => booking.status === 'cancelled',
  ).length

  const visibleBookings = bookings.filter(
    (booking) =>
      filter === 'all' || booking.status === filter,
  )

  function openCancellation(booking: BookingHistory) {
    setCancelError('')
    setSuccess('')
    setSelectedBooking(booking)
  }

  async function confirmCancellation() {
    if (!selectedBooking) return

    setCancelError('')

    try {
      await cancelMutation.mutateAsync(selectedBooking.id)

      setSuccess(
        'Your booking has been cancelled successfully.',
      )

      setSelectedBooking(null)
    } catch (error) {
      setCancelError(getErrorMessage(error))
    }
  }

  const stats = [
    {
      label: 'Total bookings',
      value: bookings.length,
      icon: Ticket,
      color: 'bg-indigo-50 text-primary',
    },
    {
      label: 'Confirmed',
      value: confirmedCount,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Cancelled',
      value: cancelledCount,
      icon: XCircle,
      color: 'bg-red-50 text-red-600',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            My bookings
          </h1>

          <p className="mt-2 text-slate-500">
            View and manage your event reservations.
          </p>
        </div>

        <Link
          to="/events"
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Explore more events
        </Link>
      </div>

      {success && (
        <div
          role="status"
          className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle size={20} />
          {success}
        </div>
      )}

      {!isPending && !isError && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={24} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  {label}
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="my-8 flex flex-wrap gap-2">
        {(['all', 'confirmed', 'cancelled'] as Filter[]).map(
          (item) => (
            <button
              key={item}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`rounded-xl px-5 py-2.5 text-sm font-medium capitalize ${
                filter === item
                  ? 'bg-primary text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item === 'all' ? 'All bookings' : item}
            </button>
          ),
        )}
      </div>

      {isPending ? (
        <LoadingSpinner />
      ) : isError ? (
        <div className="space-y-4">
          <ErrorMessage message={getErrorMessage(error)} />

          <button
            onClick={() => void refetch()}
            className="rounded-xl bg-primary px-5 py-2.5 text-white"
          >
            Try again
          </button>
        </div>
      ) : visibleBookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            filter === 'all'
              ? 'Your booked events will appear here.'
              : `You have no ${filter} bookings.`
          }
          actionLabel={
            filter === 'all' ? 'Explore events' : 'View all bookings'
          }
          onAction={() => {
            if (filter === 'all') {
              navigate('/events')
            } else {
              setFilter('all')
            }
          }}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {visibleBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={openCancellation}
            />
          ))}
        </div>
      )}

      {selectedBooking && (
        <Modal
          title="Cancel booking?"
          busy={cancelMutation.isPending}
          onClose={() => setSelectedBooking(null)}
        >
          <div className="space-y-5">
            {cancelError && (
              <ErrorMessage message={cancelError} />
            )}

            <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-relaxed text-red-700">
              Are you sure you want to cancel your booking
              for <strong>{selectedBooking.event_name}</strong>?

              Your {selectedBooking.tickets} reserved
              tickets will be returned to the available
              seat inventory.
            </div>

            <p className="text-sm text-slate-500">
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                disabled={cancelMutation.isPending}
                onClick={() => setSelectedBooking(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
              >
                Keep booking
              </button>

              <button
                disabled={cancelMutation.isPending}
                onClick={() => void confirmCancellation()}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancelMutation.isPending ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                    Cancelling...
                  </>
                ) : (
                  'Confirm cancellation'
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}