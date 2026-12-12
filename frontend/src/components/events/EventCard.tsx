import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  Music,
  Monitor,
  Trophy,
  Theater,
  Ticket,
  Users,
} from 'lucide-react'

import type { Event } from '../../types'
import {
  formatDate,
  formatTime,
  formatPrice,
  isPastEvent,
} from '../../utils/formatters'

interface EventCardProps {
  event: Event
  onBook: (event: Event) => void
}

const categoryStyles = {
  concert: {
    background: 'from-purple-600 to-pink-500',
    icon: Music,
  },
  conference: {
    background: 'from-indigo-600 to-blue-500',
    icon: Monitor,
  },
  sports: {
    background: 'from-emerald-600 to-teal-500',
    icon: Trophy,
  },
  theatre: {
    background: 'from-orange-500 to-rose-500',
    icon: Theater,
  },
}

export function EventCard({ event, onBook }: EventCardProps) {
  const category = event.category.toLowerCase()

  const style =
    categoryStyles[category as keyof typeof categoryStyles] ?? {
      background: 'from-slate-600 to-indigo-500',
      icon: Ticket,
    }

  const Icon = style.icon
  const soldOut = event.seats_available === 0
  const hasEnded = isPastEvent(event.starts_at)
  const unavailable = soldOut || hasEnded

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div
        className={`relative flex h-44 items-center justify-center overflow-hidden bg-linear-to-br ${style.background}`}
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-20 border-white/10" />
        <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full border-20 border-white/10" />

        <Icon
          size={72}
          strokeWidth={1.25}
          className="text-white/90 transition group-hover:scale-110"
        />

        <span className="absolute left-4 top-4 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold capitalize text-white backdrop-blur-sm">
          {event.category}
        </span>

        {soldOut && (
          <span className="absolute right-4 top-4 rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="mb-2 text-xs font-medium tracking-wide text-slate-400">
          {event.event_code}
        </p>

        <h2 className="text-xl font-bold tracking-tight text-dark">
          {event.name}
        </h2>

        <div className="mt-4 space-y-3 text-sm text-slate-600">
          <div className="flex items-center gap-2.5">
            <MapPin size={17} className="shrink-0 text-slate-400" />
            <span>{event.venue}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <CalendarDays size={17} className="text-slate-400" />
            <span>{formatDate(event.starts_at)}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Clock size={17} className="text-slate-400" />
            <span>{formatTime(event.starts_at)}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Users size={17} className="text-slate-400" />

            <span
              className={
                soldOut
                  ? 'font-medium text-red-600'
                  : event.seats_available <= 10
                    ? 'font-medium text-orange-600'
                    : 'font-medium text-emerald-600'
              }
            >
              {soldOut
                ? 'No seats available'
                : `${event.seats_available} seats available`}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs text-slate-400">
                Per ticket
              </p>

              <p className="text-xl font-bold text-dark">
                {formatPrice(event.ticket_price)}
              </p>
            </div>

            <button
              disabled={unavailable}
              onClick={() => onBook(event)}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:bg-slate-100 disabled:text-slate-400"
            >
              {hasEnded
                ? 'Event ended'
                : soldOut
                  ? 'Sold out'
                  : 'Book now'}

              {!unavailable && <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}