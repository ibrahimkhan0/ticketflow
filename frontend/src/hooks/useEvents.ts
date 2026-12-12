import { useQuery } from '@tanstack/react-query'

import { getEvents, searchEvents } from '../api/events'
import { useAuth } from './useAuth'
import type { EventFilters } from '../types'

export function useEvents(filters: EventFilters = {}) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['events', user?.id, filters],
    queryFn: () =>
      Object.keys(filters).length > 0
        ? searchEvents(filters)
        : getEvents(),
    enabled: user !== null,
  })
}