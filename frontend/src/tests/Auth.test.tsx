import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AuthProvider } from '../context/AuthProvider'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import { TOKEN_KEY } from '../api/client'

import * as authApi from '../api/auth'

vi.mock('../api/auth', () => ({
  login: vi.fn(),
  register: vi.fn(),
  getProfile: vi.fn(),
}))

function renderAuth(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/events"
            element={<h1>Events dashboard</h1>}
          />

          <Route
            path="/admin"
            element={<h1>Admin dashboard</h1>}
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Authentication interactions', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  it('logs in successfully and stores the access token', async () => {
    const user = userEvent.setup()

    vi.mocked(authApi.login).mockResolvedValue({
      access_token: 'test-token',
      token_type: 'bearer',
    })

    vi.mocked(authApi.getProfile).mockResolvedValue({
      id: 1,
      email: 'customer@example.com',
      role: 'user',
    })

    renderAuth('/login')

    await user.type(
      screen.getByLabelText('Email address'),
      'customer@example.com',
    )

    await user.type(
      screen.getByLabelText('Password'),
      'password123',
    )

    await user.click(
      screen.getByRole('button', { name: 'Sign in' }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Events dashboard',
      }),
    ).toBeInTheDocument()

    expect(authApi.login).toHaveBeenCalledWith({
      email: 'customer@example.com',
      password: 'password123',
    })

    expect(localStorage.getItem(TOKEN_KEY)).toBe('test-token')
  })

  it('displays an error when login fails', async () => {
    const user = userEvent.setup()

    vi.mocked(authApi.login).mockRejectedValue(
      new Error('Invalid credentials'),
    )

    renderAuth('/login')

    await user.type(
      screen.getByLabelText('Email address'),
      'customer@example.com',
    )

    await user.type(
      screen.getByLabelText('Password'),
      'wrong-password',
    )

    await user.click(
      screen.getByRole('button', { name: 'Sign in' }),
    )

    expect(
      await screen.findByRole('alert'),
    ).toBeInTheDocument()

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('rejects mismatched registration passwords', async () => {
    const user = userEvent.setup()

    renderAuth('/register')

    await user.type(
      screen.getByLabelText('Email address'),
      'customer@example.com',
    )

    await user.type(
      screen.getByLabelText('Password', { exact: true }),
      'password123',
    )

    await user.type(
      screen.getByLabelText('Confirm password'),
      'different123',
    )

    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    )

    expect(
      await screen.findByText('Passwords do not match.'),
    ).toBeInTheDocument()

    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('registers a user and redirects to login', async () => {
    const user = userEvent.setup()

    vi.mocked(authApi.register).mockResolvedValue({
      id: 1,
      email: 'customer@example.com',
      role: 'user',
    })

    renderAuth('/register')

    await user.type(
      screen.getByLabelText('Email address'),
      'customer@example.com',
    )

    await user.type(
      screen.getByLabelText('Password', { exact: true }),
      'password123',
    )

    await user.type(
      screen.getByLabelText('Confirm password'),
      'password123',
    )

    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument()

    expect(authApi.register).toHaveBeenCalledWith({
      email: 'customer@example.com',
      password: 'password123',
    })
  })
})