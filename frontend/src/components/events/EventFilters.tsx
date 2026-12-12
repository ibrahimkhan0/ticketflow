import { useState } from 'react'
import type { FormEvent } from 'react'
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react'

import type { EventFilters as Filters } from '../../types'

interface EventFiltersProps {
  onSearch: (filters: Filters) => void
}

const categories = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'other',
]

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-indigo-100'

export function EventFilters({ onSearch }: EventFiltersProps) {
  const [name, setName] = useState('')
  const [venue, setVenue] = useState('')
  const [category, setCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [expanded, setExpanded] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const filters: Filters = {}

    if (name.trim()) filters.name = name.trim()
    if (venue.trim()) filters.venue = venue.trim()
    if (category) filters.category = category

    if (minPrice !== '') filters.min_price = Number(minPrice)
    if (maxPrice !== '') filters.max_price = Number(maxPrice)

    if (startDate) {
      filters.start_date = new Date(
        `${startDate}T00:00:00`,
      ).toISOString()
    }

    if (endDate) {
      filters.end_date = new Date(
        `${endDate}T23:59:59.999`,
      ).toISOString()
    }

    onSearch(filters)
  }

  function resetFilters() {
    setName('')
    setVenue('')
    setCategory('')
    setMinPrice('')
    setMaxPrice('')
    setStartDate('')
    setEndDate('')
    onSearch({})
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-3.5 text-slate-400"
          />

          <input
            aria-label="Event name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Search events..."
            className={`${inputClass} pl-11`}
          />
        </div>

        <input
          aria-label="Venue"
          value={venue}
          onChange={(event) => setVenue(event.target.value)}
          placeholder="City or venue"
          className={inputClass}
        />

        <select
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={`${inputClass} capitalize`}
        >
          <option value="">All categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Search size={17} />
          Search
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary"
        >
          <SlidersHorizontal size={16} />
          {expanded ? 'Hide filters' : 'More filters'}
        </button>

        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      {expanded && (
        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="min-price"
              className="mb-2 block text-sm font-medium"
            >
              Minimum price
            </label>

            <input
              id="min-price"
              type="number"
              min={0}
              step="0.01"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="₹0"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="max-price"
              className="mb-2 block text-sm font-medium"
            >
              Maximum price
            </label>

            <input
              id="max-price"
              type="number"
              min={minPrice || 0}
              step="0.01"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Any price"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="start-date"
              className="mb-2 block text-sm font-medium"
            >
              From date
            </label>

            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="end-date"
              className="mb-2 block text-sm font-medium"
            >
              To date
            </label>

            <input
              id="end-date"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      )}
    </form>
  )
}