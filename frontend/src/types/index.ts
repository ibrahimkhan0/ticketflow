export type UserRole = 'user' | 'admin'

export interface User {
  id: number
  email: string
  role: UserRole
}

export interface AuthCredentials {
  email: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface Event {
  id: number
  event_code: string
  name: string
  venue: string
  category: string
  starts_at: string
  ticket_price: string
  seats_available: number
}

export interface EventDetails {
  event_code: string
  name: string
  venue: string
  category: string
  starts_at: string
  ticket_price: string
}

export interface EventCreate extends EventDetails {
  seats_available: number
}

export type EventUpdate = EventDetails

export interface EventFilters {
  name?: string
  venue?: string
  category?: string
  start_date?: string
  end_date?: string
  min_price?: number
  max_price?: number
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface Booking {
  id: number
  user_id: number
  event_id: number
  tickets: number
  total_price: string
  booked_at: string
  status: BookingStatus
}

export interface BookingHistory extends Booking {
  event_name: string
  event_venue: string
  event_starts_at: string
}