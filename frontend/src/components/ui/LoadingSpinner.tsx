import { LoaderCircle } from 'lucide-react'

export function LoadingSpinner() {
  return (
    <div
      role="status"
      className="flex min-h-40 items-center justify-center gap-3"
    >
      <LoaderCircle
        className="animate-spin text-primary"
        size={24}
      />
      <span className="text-sm text-slate-500">
        Loading...
      </span>
    </div>
  )
}