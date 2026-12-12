import { useState } from 'react'
import {
  CalendarDays,
  CheckCircle,
  LoaderCircle,
  Plus,
  Search,
  ShieldCheck,
  Ticket,
  Users,
  AlertTriangle,
} from 'lucide-react'

import { AdminEventTable } from '../components/admin/AdminEventTable'
import { EventForm } from '../components/admin/EventForm'
import { AddSeatsDialog } from '../components/admin/AddSeatsDialog'
import { Modal } from '../components/ui/Modal'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

import { useEvents } from '../hooks/useEvents'
import { useAdminEvents } from '../hooks/useAdminEvents'
import { getErrorMessage } from '../utils/errors'

import type {
  Event,
  EventCreate,
  EventUpdate,
} from '../types'

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; event: Event }
  | { type: 'delete'; event: Event }
  | { type: 'seats'; event: Event }
  | null

export default function AdminPage() {
  const [dialog, setDialog] = useState<DialogState>(null)
  const [search, setSearch] = useState('')
  const [success, setSuccess] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const {
    data: events = [],
    isPending,
    isError,
    error,
    refetch,
  } = useEvents()

  const {
    createMutation,
    updateMutation,
    deleteMutation,
    addSeatsMutation,
  } = useAdminEvents()

  const totalSeats = events.reduce(
    (total, event) => total + event.seats_available,
    0,
  )

  const soldOutEvents = events.filter(
    (event) => event.seats_available === 0,
  ).length

  const categories = new Set(
    events.map((event) => event.category.toLowerCase()),
  ).size

  const searchTerm = search.trim().toLowerCase()

  const visibleEvents = events.filter((event) =>
    [
      event.name,
      event.event_code,
      event.venue,
      event.category,
    ].some((value) =>
      value.toLowerCase().includes(searchTerm),
    ),
  )

  const stats = [
    {
      label: 'Upcoming events',
      value: events.length,
      icon: CalendarDays,
      color: 'bg-indigo-50 text-primary',
    },
    {
      label: 'Available seats',
      value: totalSeats,
      icon: Users,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Sold-out events',
      value: soldOutEvents,
      icon: Ticket,
      color: 'bg-red-50 text-red-600',
    },
    {
      label: 'Categories',
      value: categories,
      icon: ShieldCheck,
      color: 'bg-violet-50 text-violet-600',
    },
  ]

  function openDialog(value: DialogState) {
    setSuccess('')
    setDeleteError('')
    setDialog(value)
  }

  async function saveEvent(data: EventCreate | EventUpdate) {
    if (dialog?.type === 'create') {
      if (!('seats_available' in data)) {
        throw new Error('Initial seat count is required.')
      }

      await createMutation.mutateAsync(data)
      setSuccess('Event created successfully.')
    } else if (dialog?.type === 'edit') {
      await updateMutation.mutateAsync({
        id: dialog.event.id,
        data,
      })

      setSuccess('Event updated successfully.')
    }

    setDialog(null)
  }

  async function confirmDelete() {
    if (dialog?.type !== 'delete') return

    setDeleteError('')

    try {
      await deleteMutation.mutateAsync(dialog.event.id)

      setSuccess('Event deleted successfully.')
      setDialog(null)
    } catch (error) {
      setDeleteError(getErrorMessage(error))
    }
  }

  async function confirmAddSeats(seats: number) {
    if (dialog?.type !== 'seats') return

    await addSeatsMutation.mutateAsync({
      id: dialog.event.id,
      seats,
    })

    setSuccess(
      `${seats} additional seats added successfully.`,
    )

    setDialog(null)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck size={15} />
            Administrator workspace
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Admin dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Manage upcoming events and ticket availability.
          </p>
        </div>

        <button
          onClick={() => openDialog({ type: 'create' })}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={19} />
          Create event
        </button>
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
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className={`inline-flex rounded-xl p-3 ${color}`}>
                <Icon size={23} />
              </div>

              <p className="mt-5 text-3xl font-bold">
                {value.toLocaleString('en-IN')}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {label}
              </p>
            </div>
          ))}
        </div>
      )}

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">
              Event management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Create, edit and manage your upcoming events.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-4 top-3.5 text-slate-400"
            />

            <input
              aria-label="Search managed events"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        {isPending ? (
          <LoadingSpinner />
        ) : isError ? (
          <div className="space-y-4">
            <ErrorMessage message={getErrorMessage(error)} />

            <button
              onClick={() => void refetch()}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm text-white"
            >
              Try again
            </button>
          </div>
        ) : visibleEvents.length === 0 ? (
          <EmptyState
            title="No events found"
            description={
              searchTerm
                ? 'Try a different search term.'
                : 'Create your first event to start accepting bookings.'
            }
            actionLabel={
              searchTerm ? 'Clear search' : 'Create event'
            }
            onAction={() => {
              if (searchTerm) {
                setSearch('')
              } else {
                openDialog({ type: 'create' })
              }
            }}
          />
        ) : (
          <AdminEventTable
            events={visibleEvents}
            onEdit={(event) =>
              openDialog({ type: 'edit', event })
            }
            onDelete={(event) =>
              openDialog({ type: 'delete', event })
            }
            onAddSeats={(event) =>
              openDialog({ type: 'seats', event })
            }
          />
        )}
      </section>

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <Modal
          title={
            dialog.type === 'create'
              ? 'Create new event'
              : 'Edit event'
          }
          busy={
            createMutation.isPending ||
            updateMutation.isPending
          }
          onClose={() => setDialog(null)}
        >
          <EventForm
            event={
              dialog.type === 'edit'
                ? dialog.event
                : undefined
            }
            busy={
              createMutation.isPending ||
              updateMutation.isPending
            }
            onSubmit={saveEvent}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}

      {dialog?.type === 'seats' && (
        <AddSeatsDialog
          event={dialog.event}
          onClose={() => setDialog(null)}
          onConfirm={confirmAddSeats}
        />
      )}

      {dialog?.type === 'delete' && (
        <Modal
          title="Delete event?"
          busy={deleteMutation.isPending}
          onClose={() => setDialog(null)}
        >
          <div className="space-y-5">
            {deleteError && (
              <ErrorMessage message={deleteError} />
            )}

            <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-red-700">
              <AlertTriangle
                size={22}
                className="mt-0.5 shrink-0"
              />

              <div className="text-sm leading-relaxed">
                Are you sure you want to delete{' '}
                <strong>{dialog.event.name}</strong>?

                <p className="mt-2">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-500">
              Events with existing booking records cannot be
              deleted because their booking history must be preserved.
            </p>

            <div className="flex justify-end gap-3">
              <button
                disabled={deleteMutation.isPending}
                onClick={() => setDialog(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium"
              >
                Keep event
              </button>

              <button
                disabled={deleteMutation.isPending}
                onClick={() => void confirmDelete()}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending && (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                )}

                {deleteMutation.isPending
                  ? 'Deleting...'
                  : 'Delete event'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}