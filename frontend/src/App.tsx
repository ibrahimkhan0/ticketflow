import { Navigate, Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function DashboardPlaceholder() {
  const { user, isAdmin, logout } = useAuth()

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-dark">
          TicketFlow
        </h1>

        <p className="mt-4 text-slate-500">
          Welcome, {user?.email}
        </p>

        <p className="mt-2 text-sm font-medium text-primary">
          {isAdmin ? 'Administrator' : 'Customer'}
        </p>

        <button
          onClick={logout}
          className="mt-6 rounded-xl bg-primary px-5 py-3 font-medium text-white"
        >
          Sign out
        </button>
      </div>
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/events" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/events" element={<DashboardPlaceholder />} />
        <Route path="/bookings" element={<DashboardPlaceholder />} />
      </Route>

      <Route element={<ProtectedRoute adminOnly />}>
        <Route path="/admin" element={<DashboardPlaceholder />} />
      </Route>

      <Route path="*" element={<Navigate to="/events" replace />} />
    </Routes>
  )
}

export default App