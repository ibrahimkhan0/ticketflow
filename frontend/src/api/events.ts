import { api } from './client'
import type {
  Event,
  EventCreate,
  EventUpdate,
  EventFilters,
} from '../types'

export async function getEvents(): Promise<Event[]> {
  const { data } = await api.get<Event[]>('/events')

  return data
}

export async function searchEvents(
  filters: EventFilters,
): Promise<Event[]> {
  const { data } = await api.get<Event[]>(
    '/events/search',
    { params: filters },
  )

  return data
}

export async function createEvent(
  event: EventCreate,
): Promise<Event> {
  const { data } = await api.post<Event>(
    '/events',
    event,
  )

  return data
}

export async function updateEvent(
  id: number,
  event: EventUpdate,
): Promise<Event> {
  const { data } = await api.put<Event>(
    `/events/${id}`,
    event,
  )

  return data
}

export async function deleteEvent(
  id: number,
): Promise<void> {
  await api.delete(`/events/${id}`)
}

export async function addSeats(
  id: number,
  seats: number,
): Promise<Event> {
  const { data } = await api.post<Event>(
    `/events/${id}/add-seats`,
    { seats },
  )

  return data
}