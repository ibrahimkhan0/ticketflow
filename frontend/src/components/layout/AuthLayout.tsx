import { CalendarDays, ShieldCheck, Ticket } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-dark p-12 text-white lg:flex">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-primary p-3">
            <Ticket size={26} />
          </div>

          <span className="text-2xl font-bold">
            TicketFlow
          </span>
        </div>

        <div className="relative max-w-lg">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-indigo-300">
            Discover. Book. Experience.
          </p>

          <h2 className="text-5xl font-bold leading-tight tracking-tight">
            Great experiences start with a ticket.
          </h2>

          <p className="mt-6 text-lg leading-relaxed text-slate-300">
            Discover exciting events, reserve your tickets,
            and manage your bookings in one place.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-4">
              <CalendarDays className="text-indigo-300" />
              <span>Discover upcoming events</span>
            </div>

            <div className="flex items-center gap-4">
              <ShieldCheck className="text-indigo-300" />
              <span>Secure and reliable booking</span>
            </div>

            <div className="flex items-center gap-4">
              <Ticket className="text-indigo-300" />
              <span>Manage all your tickets</span>
            </div>
          </div>
        </div>

        <p className="relative text-sm text-slate-400">
          © {new Date().getFullYear()} TicketFlow
        </p>
      </section>

      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-primary p-3 text-white">
              <Ticket size={24} />
            </div>
            <span className="text-2xl font-bold">
              TicketFlow
            </span>
          </div>

          {children}
        </div>
      </section>
    </main>
  )
}