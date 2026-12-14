import { describe, expect, it } from 'vitest'
import { notesReducer, type Note } from './notes'
import { parseSaved, serialize } from './storage'

const good: Note = { id: 'n3', body: 'Hello\nworld', pinned: false, createdAt: 1, updatedAt: 2 }

describe('loading saved notes', () => {
  it('returns null for nothing saved, broken JSON or the wrong shape', () => {
    for (const raw of [null, '', '{oops', '"text"', 'null', '[]', '{"notes":"nope"}']) {
      expect(parseSaved(raw)).toBeNull()
    }
  })

  it('round-trips: what is saved loads back the same', () => {
    const state = { notes: [good], nextNumber: 4, lastDeleted: null }
    expect(parseSaved(serialize(state))).toEqual({ notes: [good], nextNumber: 4 })
  })

  it('does not save the pending undo', () => {
    const state = { notes: [], nextNumber: 4, lastDeleted: { note: good, index: 0 } }
    expect(JSON.parse(serialize(state))).not.toHaveProperty('lastDeleted')
  })

  it('drops invalid notes but keeps the valid ones', () => {
    const raw = JSON.stringify({
      notes: [good, { id: 'n4', body: 7 }, { ...good, id: 'x9' }, { ...good, id: 'n5', pinned: 'yes' }, { ...good, id: 'n6', updatedAt: null }],
      nextNumber: 4,
    })
    expect(parseSaved(raw)?.notes).toEqual([good])
  })

  it('keeps only the first copy of a repeated id', () => {
    const raw = JSON.stringify({ notes: [good, { ...good, body: 'Copy' }], nextNumber: 4 })
    expect(parseSaved(raw)?.notes).toEqual([good])
  })

  it('drops blank notes', () => {
    const raw = JSON.stringify({ notes: [good, { ...good, id: 'n4', body: '  \n ' }], nextNumber: 5 })
    expect(parseSaved(raw)?.notes).toEqual([good])
  })

  it('moves the id counter past the highest id, so ids are never reused', () => {
    expect(parseSaved(JSON.stringify({ notes: [{ ...good, id: 'n40' }], nextNumber: 2 }))?.nextNumber).toBe(41)
    expect(parseSaved(JSON.stringify({ notes: [good], nextNumber: 'x' }))?.nextNumber).toBe(4)
  })

  it('an empty saved list stays empty (the demo notes do not come back)', () => {
    expect(parseSaved(JSON.stringify({ notes: [], nextNumber: 9 }))).toEqual({ notes: [], nextNumber: 9 })
  })
})

describe('notes from another tab', () => {
  it('replace swaps in the other tab\'s notes and never lowers the id counter', () => {
    const state = { notes: [], nextNumber: 10, lastDeleted: { note: good, index: 0 } }
    const next = notesReducer(state, { type: 'replace', notes: [good], nextNumber: 4 })
    expect(next).toEqual({ notes: [good], nextNumber: 10, lastDeleted: null })
  })
})
