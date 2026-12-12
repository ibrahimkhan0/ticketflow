import { Outlet } from 'react-router-dom'
import { Ticket } from 'lucide-react'

import { Navbar } from './Navbar'

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Ticket size={20} className="text-primary" />
            <span className="font-semibold">TicketFlow</span>
          </div>

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} TicketFlow.
            All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}