import { api } from './client'
import type {
  Booking,
  BookingHistory,
} from '../types'

export async function bookTickets(
  eventId: number,
  tickets: number,
): Promise<Booking> {
  const { data } = await api.post<Booking>(
    `/events/${eventId}/book`,
    { tickets },
  )

  return data
}

export async function getMyBookings(): Promise<
  BookingHistory[]
> {
  const { data } = await api.get<BookingHistory[]>(
    '/bookings/me',
  )

  return data
}

export async function cancelBooking(
  bookingId: number,
): Promise<Booking> {
  const { data } = await api.post<Booking>(
    `/bookings/${bookingId}/cancel`,
  )

  return data
}