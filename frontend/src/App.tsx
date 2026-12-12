import { Navigate, Route, Routes } from 'react-router-dom'

import { MainLayout } from './components/layout/MainLayout'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import EventsPage from './pages/EventsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function BookingsPlaceholder() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold">My bookings</h1>

      <p className="mt-3 text-slate-500">
        Booking management will be available soon.
      </p>
    </div>
  )
}

function AdminPlaceholder() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>

      <p className="mt-3 text-slate-500">
        Event management will be available soon.
      </p>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/events" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/events" element={<EventsPage />} />
          <Route path="/bookings" element={<BookingsPlaceholder />} />

          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<AdminPlaceholder />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/events" replace />} />
    </Routes>
  )
}

export default App