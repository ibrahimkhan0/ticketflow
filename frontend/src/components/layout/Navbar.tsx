import {
  Ticket,
  CalendarDays,
  LogOut,
  ShieldCheck,
  UserRound,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

import { useAuth } from '../../hooks/useAuth'

export function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    {
      to: '/events',
      label: 'Explore events',
      icon: CalendarDays,
    },
    {
      to: '/bookings',
      label: 'My bookings',
      icon: Ticket,
    },
    ...(isAdmin
      ? [
          {
            to: '/admin',
            label: 'Admin dashboard',
            icon: ShieldCheck,
          },
        ]
      : []),
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/events" className="flex items-center gap-2.5">
          <div className="rounded-xl bg-primary p-2.5 text-white">
            <Ticket size={23} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            TicketFlow
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-primary'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-slate-100 p-2">
              <UserRound size={18} className="text-slate-600" />
            </div>

            <div className="hidden lg:block">
              <p className="max-w-40 truncate text-xs font-medium">
                {user?.email}
              </p>

              <p className="text-xs text-slate-500">
                {isAdmin ? 'Administrator' : 'Customer'}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={20} />
          </button>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="rounded-lg p-2 md:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {menuOpen && (
        <nav className="space-y-2 border-t border-slate-100 bg-white p-4 md:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg p-3 text-sm font-medium ${
                  isActive
                    ? 'bg-indigo-50 text-primary'
                    : 'text-slate-600'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg p-3 text-sm font-medium text-red-600"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </nav>
      )}
    </header>
  )
}