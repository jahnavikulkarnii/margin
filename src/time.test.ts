import { describe, expect, it } from 'vitest'
import { formatEdited } from './time'

// Local-time dates, so the tests pass in any time zone.
const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min).getTime()
const NOW = at(2026, 12, 14, 18, 30)

describe('"edited" times', () => {
  it('under a minute ago is "just now", even with a clock a little ahead', () => {
    expect(formatEdited(NOW - 20_000, NOW)).toBe('just now')
    expect(formatEdited(NOW + 5_000, NOW)).toBe('just now')
  })

  it('under an hour shows minutes', () => {
    expect(formatEdited(NOW - 5 * 60_000, NOW)).toBe('5 min ago')
    expect(formatEdited(NOW - 59 * 60_000, NOW)).toBe('59 min ago')
  })

  it('earlier today shows the time', () => {
    expect(formatEdited(at(2026, 12, 14, 9, 5), NOW)).toMatch(/9:05/)
  })

  it('the day before is "Yesterday", even just after midnight', () => {
    expect(formatEdited(at(2026, 12, 13, 23, 50), at(2026, 12, 14, 1, 0))).toBe('Yesterday')
  })

  it('older dates show day and month, and the year only if it is a different year', () => {
    expect(formatEdited(at(2026, 12, 3), NOW)).toBe('3 Dec')
    expect(formatEdited(at(2025, 12, 3), NOW)).toBe('3 Dec 2025')
  })
})
