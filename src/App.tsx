import { useReducer } from 'react'
import { notesReducer, previewOf, sortNotes, titleOf } from './notes'
import { SEED_NOTES } from './seed'

// First slice: the note list, read-only. Editing comes next.
export default function App() {
  const [state] = useReducer(notesReducer, { notes: SEED_NOTES, nextNumber: SEED_NOTES.length + 1, lastDeleted: null })
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 font-semibold">Margin</h1>
      <ul className="divide-y divide-border rounded-lg border border-border bg-raised">
        {sortNotes(state.notes).map((n) => (
          <li key={n.id} className="px-4 py-3">
            <p className="font-medium">{n.pinned ? '📌 ' : ''}{titleOf(n.body)}</p>
            <p className="truncate text-sm text-muted">{previewOf(n.body)}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
