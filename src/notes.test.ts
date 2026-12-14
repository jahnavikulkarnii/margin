import { describe, expect, it } from 'vitest'
import { notesReducer, previewOf, sortNotes, titleOf, TITLE_MAX, wordCount, type Note, type NotesState } from './notes'

const note = (n: number, over: Partial<Note> = {}): Note => ({ id: `n${n}`, body: `Note ${n}`, pinned: false, createdAt: n, updatedAt: n, ...over })
const state = (notes: Note[]): NotesState => ({ notes, nextNumber: notes.length + 1, lastDeleted: null })
const ids = (notes: Note[]) => notes.map((n) => n.id)

describe('titles and previews', () => {
  it('the title is the first non-empty line, trimmed', () => {
    expect(titleOf('\n\n  Shopping list  \nmilk\neggs')).toBe('Shopping list')
  })

  it('a blank note is called "New note"', () => {
    expect(titleOf('')).toBe('New note')
    expect(titleOf('   \n  ')).toBe('New note')
  })

  it('long titles are shortened with an ellipsis', () => {
    const title = titleOf('x'.repeat(200))
    expect(title).toHaveLength(TITLE_MAX)
    expect(title.endsWith('…')).toBe(true)
  })

  it('the preview is the next non-empty line', () => {
    expect(previewOf('Title\n\n  second line\nthird')).toBe('second line')
    expect(previewOf('Only a title')).toBe('')
  })

  it('counts words across lines and extra spaces', () => {
    expect(wordCount('  one two\nthree   four ')).toBe(4)
    expect(wordCount('   ')).toBe(0)
  })
})

describe('sorting', () => {
  it('pinned notes first, then most recently edited', () => {
    const list = [note(1, { updatedAt: 50 }), note(2, { updatedAt: 90 }), note(3, { updatedAt: 10, pinned: true })]
    expect(ids(sortNotes(list))).toEqual(['n3', 'n2', 'n1'])
  })

  it('ties keep a fixed order (newer id first) and the input is not changed', () => {
    const list = [note(1, { updatedAt: 5 }), note(2, { updatedAt: 5 })]
    expect(ids(sortNotes(list))).toEqual(['n2', 'n1'])
    expect(ids(list)).toEqual(['n1', 'n2'])
  })
})

describe('notes reducer', () => {
  it('creates a blank note at the top with the next id', () => {
    const s = notesReducer(state([note(1)]), { type: 'create', now: 100 })
    expect(s.notes[0]).toMatchObject({ id: 'n2', body: '', pinned: false, createdAt: 100, updatedAt: 100 })
    expect(s.nextNumber).toBe(3)
  })

  it('editing saves the text and the time', () => {
    const s = notesReducer(state([note(1)]), { type: 'edit', id: 'n1', body: 'Changed', now: 200 })
    expect(s.notes[0]).toMatchObject({ body: 'Changed', updatedAt: 200 })
  })

  it('editing with the same text, or an unknown note, changes nothing', () => {
    const s = state([note(1)])
    expect(notesReducer(s, { type: 'edit', id: 'n1', body: 'Note 1', now: 200 })).toBe(s)
    expect(notesReducer(s, { type: 'edit', id: 'n9', body: 'x', now: 200 })).toBe(s)
  })

  it('pinning toggles without changing the "last edited" time', () => {
    const once = notesReducer(state([note(1)]), { type: 'togglePin', id: 'n1' })
    expect(once.notes[0]).toMatchObject({ pinned: true, updatedAt: 1 })
    expect(notesReducer(once, { type: 'togglePin', id: 'n1' }).notes[0].pinned).toBe(false)
  })

  it('undo after delete puts the note back in the same place', () => {
    const s = state([note(1), note(2), note(3)])
    const deleted = notesReducer(s, { type: 'delete', id: 'n2' })
    expect(ids(deleted.notes)).toEqual(['n1', 'n3'])
    const restored = notesReducer(deleted, { type: 'restore' })
    expect(ids(restored.notes)).toEqual(['n1', 'n2', 'n3'])
    expect(restored.lastDeleted).toBeNull()
  })

  it('restore with nothing deleted, or delete of an unknown note, changes nothing', () => {
    const s = state([note(1)])
    expect(notesReducer(s, { type: 'restore' })).toBe(s)
    expect(notesReducer(s, { type: 'delete', id: 'n9' })).toBe(s)
  })

  it('ids are never reused, even after a delete', () => {
    let s = notesReducer(state([note(1)]), { type: 'create', now: 1 }) // n2
    s = notesReducer(s, { type: 'delete', id: 'n2' })
    s = notesReducer(s, { type: 'create', now: 2 })
    expect(s.notes[0].id).toBe('n3')
  })

  it('leaving a blank note removes it, but never a note with text', () => {
    const s = state([note(1, { body: '  \n ' }), note(2)])
    expect(ids(notesReducer(s, { type: 'discardIfBlank', id: 'n1' }).notes)).toEqual(['n2'])
    expect(notesReducer(s, { type: 'discardIfBlank', id: 'n2' })).toBe(s)
  })
})
