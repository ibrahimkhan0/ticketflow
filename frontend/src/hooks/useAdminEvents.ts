import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  addSeats,
  createEvent,
  deleteEvent,
  updateEvent,
} from '../api/events'

import type { EventUpdate } from '../types'

export function useAdminEvents() {
  const queryClient = useQueryClient()

  async function refreshEvents() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['events'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['bookings'],
      }),
    ])
  }

  const createMutation = useMutation({
    mutationFn: createEvent,
    onSuccess: refreshEvents,
  })

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number
      data: EventUpdate
    }) => updateEvent(id, data),

    onSuccess: refreshEvents,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: refreshEvents,
  })

  const addSeatsMutation = useMutation({
    mutationFn: ({
      id,
      seats,
    }: {
      id: number
      seats: number
    }) => addSeats(id, seats),

    onSuccess: refreshEvents,
  })

  return {
    createMutation,
    updateMutation,
    deleteMutation,
    addSeatsMutation,
  }
}