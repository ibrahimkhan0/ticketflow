import { Ticket } from 'lucide-react'

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-6">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white">
          <Ticket size={32} />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-dark">
          TicketFlow
        </h1>

        <p className="mt-3 text-slate-500">
          Discover. Book. Experience.
        </p>

        <p className="mt-6 text-sm font-medium text-primary">
          Your next experience awaits.
        </p>
      </div>
    </main>
  )
}

export default App