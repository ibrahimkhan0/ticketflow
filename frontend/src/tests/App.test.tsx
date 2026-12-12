import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'

import App from '../App'
import { AuthProvider } from '../context/AuthProvider'

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('TicketFlow application', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('displays the login page', async () => {
    renderApp('/login')

    expect(
      await screen.findByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument()
  })

  it('displays the registration page', async () => {
    renderApp('/register')

    expect(
      await screen.findByRole('heading', {
        name: 'Create your account',
      }),
    ).toBeInTheDocument()
  })

  it('redirects unauthenticated users to login', async () => {
    renderApp('/events')

    expect(
      await screen.findByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument()
  })

  it('protects the admin route', async () => {
    renderApp('/admin')

    expect(
      await screen.findByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument()
  })
})