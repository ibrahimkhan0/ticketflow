import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { EventFilters } from '../components/events/EventFilters'

describe('EventFilters', () => {
  it('displays the basic search fields', () => {
    render(<EventFilters onSearch={vi.fn()} />)

    expect(
      screen.getByLabelText('Event name'),
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText('Venue'),
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText('Category'),
    ).toBeInTheDocument()
  })

  it('searches by event name', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    render(<EventFilters onSearch={onSearch} />)

    await user.type(
      screen.getByLabelText('Event name'),
      'Technology',
    )

    await user.click(
      screen.getByRole('button', { name: /^Search$/ }),
    )

    expect(onSearch).toHaveBeenCalledWith({
      name: 'Technology',
    })
  })

  it('combines name, venue and category filters', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    render(<EventFilters onSearch={onSearch} />)

    await user.type(
      screen.getByLabelText('Event name'),
      'Summit',
    )

    await user.type(
      screen.getByLabelText('Venue'),
      'Delhi',
    )

    await user.selectOptions(
      screen.getByLabelText('Category'),
      'conference',
    )

    await user.click(
      screen.getByRole('button', { name: /^Search$/ }),
    )

    expect(onSearch).toHaveBeenCalledWith({
      name: 'Summit',
      venue: 'Delhi',
      category: 'conference',
    })
  })

  it('displays advanced filters when expanded', async () => {
    render(<EventFilters onSearch={vi.fn()} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'More filters' }),
    )

    expect(
      screen.getByLabelText('Minimum price'),
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText('Maximum price'),
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText('From date'),
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText('To date'),
    ).toBeInTheDocument()
  })

  it('submits numeric price filters', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    render(<EventFilters onSearch={onSearch} />)

    await user.click(
      screen.getByRole('button', { name: 'More filters' }),
    )

    await user.type(
      screen.getByLabelText('Minimum price'),
      '100',
    )

    await user.type(
      screen.getByLabelText('Maximum price'),
      '1000',
    )

    await user.click(
      screen.getByRole('button', { name: /^Search$/ }),
    )

    expect(onSearch).toHaveBeenCalledWith({
      min_price: 100,
      max_price: 1000,
    })
  })

  it('clears all filters when reset is clicked', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    render(<EventFilters onSearch={onSearch} />)

    await user.type(
      screen.getByLabelText('Event name'),
      'Concert',
    )

    await user.selectOptions(
      screen.getByLabelText('Category'),
      'concert',
    )

    await user.click(
      screen.getByRole('button', { name: 'Reset' }),
    )

    expect(
      screen.getByLabelText('Event name'),
    ).toHaveValue('')

    expect(
      screen.getByLabelText('Category'),
    ).toHaveValue('')

    expect(onSearch).toHaveBeenCalledWith({})
  })
})