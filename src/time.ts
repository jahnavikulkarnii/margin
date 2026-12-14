const MINUTE = 60_000
const HOUR = 60 * MINUTE

// "just now", "5 min ago", "2:40 pm" (earlier today), "Yesterday", "3 Dec", "3 Dec 2025".
// `now` is passed in (not read from the clock), so the function is pure and testable.
export function formatEdited(ts: number, now: number): string {
  const diff = now - ts
  if (diff < MINUTE) return 'just now' // also covers a small clock skew into the future
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min ago`
  const then = new Date(ts)
  const today = new Date(now)
  if (then.toDateString() === today.toDateString()) {
    return then.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  }
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (then.toDateString() === yesterday.toDateString()) return 'Yesterday'
  const sameYear = then.getFullYear() === today.getFullYear()
  return then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
}
