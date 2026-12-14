import type { Note, NotesState } from './notes'

export const STORAGE_KEY = 'margin.v1'

// What is written to localStorage. The pending "undo delete" is not saved: it only
// makes sense in the tab where the delete happened.
export interface Saved {
  notes: Note[]
  nextNumber: number
}

const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)

// Checks one saved note field by field, so hand-edited or damaged data can't crash the app.
function isNote(x: unknown): x is Note {
  const n = x as Note
  return (
    typeof n === 'object' && n !== null &&
    typeof n.id === 'string' && /^n\d+$/.test(n.id) &&
    typeof n.body === 'string' &&
    typeof n.pinned === 'boolean' &&
    finite(n.createdAt) && finite(n.updatedAt)
  )
}

// Turns the raw localStorage string into notes the app can trust, or null if it's unusable.
// - broken JSON or the wrong shape -> null (the app falls back to the demo notes)
// - bad entries are dropped one by one, not the whole list
// - a note id that appears twice keeps its first copy
// - blank notes are dropped (nothing is lost; a blank note left open at reload would otherwise stick)
// - nextNumber is moved past the highest id, so a new note can never reuse an id
// An empty list is valid: someone who deleted every note doesn't get the demo notes back.
export function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null
  let data: { notes?: unknown; nextNumber?: unknown }
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.notes)) return null
  const seen = new Set<string>()
  const notes = data.notes.filter(
    (x): x is Note => isNote(x) && x.body.trim() !== '' && !seen.has(x.id) && !!seen.add(x.id),
  )
  const highest = Math.max(0, ...notes.map((n) => Number(n.id.slice(1))))
  const stored = finite(data.nextNumber) && Number.isInteger(data.nextNumber) ? data.nextNumber : 0
  return { notes, nextNumber: Math.max(stored, highest + 1) }
}

export function serialize(state: NotesState): string {
  const saved: Saved = { notes: state.notes, nextNumber: state.nextNumber }
  return JSON.stringify(saved)
}
