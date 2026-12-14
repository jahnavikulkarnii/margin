import { describe, expect, it } from 'vitest'
import { matchesQuery, normalize } from './search'

const note = 'Finale checklist\nLive link works on phone and laptop\nCafé meeting at 5'

describe('search', () => {
  it('an empty or blank query matches every note', () => {
    expect(matchesQuery(note, '')).toBe(true)
    expect(matchesQuery(note, '   ')).toBe(true)
  })

  it('ignores capital letters', () => {
    expect(matchesQuery(note, 'FINALE')).toBe(true)
  })

  it('ignores accents both ways', () => {
    expect(matchesQuery(note, 'cafe')).toBe(true)
    expect(matchesQuery('cafe on Monday', 'café')).toBe(true)
  })

  it('every word must appear, in any order, across lines', () => {
    expect(matchesQuery(note, 'laptop finale')).toBe(true)
    expect(matchesQuery(note, 'laptop tablet')).toBe(false)
  })

  it('matches part of a word', () => {
    expect(matchesQuery(note, 'check')).toBe(true)
  })

  it('treats symbols literally (no regular expressions)', () => {
    expect(matchesQuery('price (approx) $5.00', '(approx)')).toBe(true)
    expect(matchesQuery('abc', '.*')).toBe(false)
  })

  it('normalize lower-cases and strips accents', () => {
    expect(normalize('Ünïcödé')).toBe('unicode')
  })
})
