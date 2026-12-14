import { useEffect } from 'react'

export interface ToastData {
  id: number
  message: string
  action?: { label: string; run: () => void }
}

// Short message at the bottom (screen readers hear it too). Disappears after 5 seconds.
export function Toast({ toast, onDone }: { toast: ToastData; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 5000)
    return () => clearTimeout(timer)
  }, [toast.id, onDone])

  return (
    <div role="status" className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-border bg-raised px-4 py-2.5 text-[14px] shadow-lg">
      <span>{toast.message}</span>
      {toast.action && (
        <button onClick={() => { toast.action!.run(); onDone() }} className="font-semibold text-accent hover:underline">
          {toast.action.label}
        </button>
      )}
    </div>
  )
}
