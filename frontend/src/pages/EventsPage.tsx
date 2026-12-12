import { useState } from 'react'
import {
  ArrowDown,
  CalendarDays,
  CheckCircle,
  Sparkles,
} from 'lucide-react'

import { EventCard } from '../components/events/EventCard'
import { EventFilters } from '../components/events/EventFilters'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { useEvents } from '../hooks/useEvents'
import { getErrorMessage } from '../utils/errors'

import type {
  Event,
  EventFilters as Filters,
} from '../types'

import { BookingDialog } from '../components/events/BookingDialog'
import { useBookTickets } from '../hooks/useBookings'
import { Link } from 'react-router-dom'

export default function EventsPage() {
  const [filters, setFilters] = useState<Filters>({})
  const [filterVersion, setFilterVersion] = useState(0)

  const {
    data: events = [],
    isPending,
    isError,
    error,
    refetch,
  } = useEvents(filters)

  const [selectedEvent, setSelectedEvent] =
    useState<Event | null>(null)

  const [successMessage, setSuccessMessage] = useState('')

  const bookingMutation = useBookTickets()

  function handleBook(event: Event) {
  setSuccessMessage('')
  setSelectedEvent(event)
}

async function confirmBooking(tickets: number) {
  if (!selectedEvent) return

  const booking = await bookingMutation.mutateAsync({
    eventId: selectedEvent.id,
    tickets,
  })

  setSuccessMessage(
    `Successfully booked ${booking.tickets} ${
      booking.tickets === 1 ? 'ticket' : 'tickets'
    } for ${selectedEvent.name}.`,
  )

  setSelectedEvent(null)
}

  function resetFilters() {
    setFilters({})
    setFilterVersion((version) => version + 1)
  }

  const hasFilters = Object.keys(filters).length > 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl bg-dark px-7 py-12 text-white sm:px-12 sm:py-16">
        <div className="absolute -right-16 -top-20 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-xs font-medium text-indigo-200">
            <Sparkles size={15} />
            Your gateway to great experiences
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Life is better with
            <span className="block text-indigo-300">
              unforgettable events.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            From live concerts to inspiring conferences,
            discover experiences worth showing up for.
          </p>

          <a
            href="#discover"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-dark"
          >
            Explore events
            <ArrowDown size={18} />
          </a>
        </div>
      </section>
      {successMessage && (
  <div
    role="status"
    className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700"
  >
    <div className="flex items-center gap-3">
      <CheckCircle size={21} />
      <span className="text-sm font-medium">
        {successMessage}
      </span>
    </div>

    <Link
      to="/bookings"
      className="text-sm font-semibold underline"
    >
      View my bookings
    </Link>
  </div>
)}

      <section id="discover" className="scroll-mt-24 pt-10">
        <EventFilters
          key={filterVersion}
          onSearch={setFilters}
        />

        <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight">
              <CalendarDays className="text-primary" />
              {hasFilters ? 'Search results' : 'Upcoming events'}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Discover something worth experiencing.
            </p>
          </div>

          {!isPending && !isError && (
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600">
              {events.length} {events.length === 1 ? 'event' : 'events'} found
            </span>
          )}
        </div>

        {isPending ? (
          <LoadingSpinner />
        ) : isError ? (
          <div className="space-y-4">
            <ErrorMessage message={getErrorMessage(error)} />

            <button
              onClick={() => void refetch()}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white"
            >
              Try again
            </button>
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title="No events found"
            description={
              hasFilters
                ? 'Try changing your filters to discover more events.'
                : 'There are no upcoming events right now. Check back later.'
            }
            actionLabel={hasFilters ? 'Clear filters' : undefined}
            onAction={hasFilters ? resetFilters : undefined}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={handleBook}
              />
            ))}
          </div>
        )}
      </section>
      {selectedEvent && (
  <BookingDialog
    event={selectedEvent}
    onClose={() => setSelectedEvent(null)}
    onConfirm={confirmBooking}
  />
)}
    </div>
  )
}