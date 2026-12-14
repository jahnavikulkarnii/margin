// All note logic lives here as plain TypeScript with no React, so every rule is unit-tested.

export interface Note {
  id: string
  body: string // plain text; the first line is the title
  pinned: boolean
  createdAt: number
  updatedAt: number
}

export interface NotesState {
  notes: Note[]
  nextNumber: number // ids are n1, n2, ... and never reused
  // The last deleted note and where it was, so "Undo" puts it back exactly.
  lastDeleted: { note: Note; index: number } | null
}

export type NotesAction =
  | { type: 'create'; now: number }
  | { type: 'edit'; id: string; body: string; now: number }
  | { type: 'togglePin'; id: string }
  | { type: 'delete'; id: string }
  | { type: 'restore' }
  | { type: 'discardIfBlank'; id: string }
  | { type: 'replace'; notes: Note[]; nextNumber: number } // another tab saved newer notes

export const TITLE_MAX = 80

const lines = (body: string) => body.split('\n').map((l) => l.trim()).filter(Boolean)

// First non-empty line, shortened; "New note" while the note is still blank.
export function titleOf(body: string): string {
  const first = lines(body)[0]
  if (!first) return 'New note'
  return first.length > TITLE_MAX ? first.slice(0, TITLE_MAX - 1) + '…' : first
}

// The line after the title, for the second line in the list; '' if there is none.
export function previewOf(body: string): string {
  return lines(body)[1] ?? ''
}

export function wordCount(body: string): number {
  return body.split(/\s+/).filter(Boolean).length
}

// Pinned first, then most recently edited. Ties fall back to the newer id, so the order never jumps.
export function sortNotes(notes: Note[]): Note[] {
  const num = (n: Note) => Number(n.id.slice(1))
  return [...notes].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt || num(b) - num(a),
  )
}

export function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case 'create': {
      const note: Note = { id: `n${state.nextNumber}`, body: '', pinned: false, createdAt: action.now, updatedAt: action.now }
      return { ...state, notes: [note, ...state.notes], nextNumber: state.nextNumber + 1 }
    }
    case 'edit': {
      const old = state.notes.find((n) => n.id === action.id)
      if (!old || old.body === action.body) return state // unknown note or nothing changed
      return { ...state, notes: state.notes.map((n) => (n === old ? { ...n, body: action.body, updatedAt: action.now } : n)) }
    }
    case 'togglePin': {
      if (!state.notes.some((n) => n.id === action.id)) return state
      // Pinning doesn't count as an edit, so it leaves "last edited" alone.
      return { ...state, notes: state.notes.map((n) => (n.id === action.id ? { ...n, pinned: !n.pinned } : n)) }
    }
    case 'delete': {
      const index = state.notes.findIndex((n) => n.id === action.id)
      if (index === -1) return state
      return { ...state, notes: state.notes.filter((_, i) => i !== index), lastDeleted: { note: state.notes[index], index } }
    }
    case 'restore': {
      if (!state.lastDeleted) return state
      const { note, index } = state.lastDeleted
      const notes = [...state.notes]
      notes.splice(Math.min(index, notes.length), 0, note)
      return { ...state, notes, lastDeleted: null }
    }
    case 'replace':
      // Undo can't reach across tabs, so the pending undo is dropped.
      return { notes: action.notes, nextNumber: Math.max(state.nextNumber, action.nextNumber), lastDeleted: null }
    case 'discardIfBlank': {
      // Leaving an empty note removes it quietly (no undo): nothing was lost.
      const note = state.notes.find((n) => n.id === action.id)
      if (!note || note.body.trim() !== '') return state
      return { ...state, notes: state.notes.filter((n) => n !== note) }
    }
  }
}
