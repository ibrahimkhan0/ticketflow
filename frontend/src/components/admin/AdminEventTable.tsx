import { Pencil, Plus, Trash2 } from 'lucide-react'

import type { Event } from '../../types'
import {
  formatDate,
  formatTime,
  formatPrice,
} from '../../utils/formatters'

interface AdminEventTableProps {
  events: Event[]
  onEdit: (event: Event) => void
  onDelete: (event: Event) => void
  onAddSeats: (event: Event) => void
}

export function AdminEventTable({
  events,
  onEdit,
  onDelete,
  onAddSeats,
}: AdminEventTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="px-5 py-4">Event</th>
              <th scope="col" className="px-5 py-4">Category</th>
              <th scope="col" className="px-5 py-4">Date</th>
              <th scope="col" className="px-5 py-4">Price</th>
              <th scope="col" className="px-5 py-4">Available seats</th>
              <th scope="col" className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {events.map((event) => (
              <tr
                key={event.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-5">
                  <p className="font-semibold">{event.name}</p>

                  <p className="mt-1 text-xs text-slate-400">
                    {event.event_code}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {event.venue}
                  </p>
                </td>

                <td className="px-5 py-5">
                  <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium capitalize text-primary">
                    {event.category}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-5">
                  <p className="text-sm font-medium">
                    {formatDate(event.starts_at)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatTime(event.starts_at)}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-5 font-semibold">
                  {formatPrice(event.ticket_price)}
                </td>

                <td className="px-5 py-5">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      event.seats_available === 0
                        ? 'bg-red-50 text-red-600'
                        : event.seats_available <= 10
                          ? 'bg-orange-50 text-orange-600'
                          : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {event.seats_available === 0
                      ? 'Sold out'
                      : event.seats_available}
                  </span>
                </td>

                <td className="px-5 py-5">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onEdit(event)}
                      aria-label={`Edit ${event.name}`}
                      title="Edit event"
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:border-primary hover:text-primary"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => onAddSeats(event)}
                      aria-label={`Add seats to ${event.name}`}
                      title="Add seats"
                      className="rounded-lg border border-emerald-200 p-2.5 text-emerald-600 hover:bg-emerald-50"
                    >
                      <Plus size={17} />
                    </button>

                    <button
                      onClick={() => onDelete(event)}
                      aria-label={`Delete ${event.name}`}
                      title="Delete event"
                      className="rounded-lg border border-red-200 p-2.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}