import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  bookTickets,
  cancelBooking,
  getMyBookings,
} from '../api/bookings'

import { useAuth } from './useAuth'

export function useBookings() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['bookings', user?.id],
    queryFn: getMyBookings,
    enabled: user !== null,
  })
}

export function useBookTickets() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      eventId,
      tickets,
    }: {
      eventId: number
      tickets: number
    }) => bookTickets(eventId, tickets),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['events'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),
      ])
    },
  })
}

export function useCancelBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelBooking,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['events'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),
      ])
    },
  })
}