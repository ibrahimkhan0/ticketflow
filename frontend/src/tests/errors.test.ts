import { describe, expect, it } from 'vitest'

import { getErrorMessage } from '../utils/errors'

describe('getErrorMessage', () => {
  it('returns backend error details', () => {
    const error = {
      isAxiosError: true,
      response: {
        data: {
          detail: 'Insufficient available seats.',
        },
      },
    }

    expect(getErrorMessage(error)).toBe(
      'Insufficient available seats.',
    )
  })

  it('formats validation errors', () => {
    const error = {
      isAxiosError: true,
      response: {
        data: {
          detail: [
            { msg: 'Invalid email' },
            { msg: 'Password is too short' },
          ],
        },
      },
    }

    expect(getErrorMessage(error)).toBe(
      'Invalid email, Password is too short',
    )
  })

  it('handles network failures', () => {
    const error = {
      isAxiosError: true,
    }

    expect(getErrorMessage(error)).toBe(
      'Unable to connect to the server. Please try again.',
    )
  })

  it('provides a fallback for unexpected errors', () => {
    expect(
      getErrorMessage(new Error('Unexpected error')),
    ).toBe(
      'Something went wrong. Please try again.',
    )
  })
})