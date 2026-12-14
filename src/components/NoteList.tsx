import { useRef } from 'react'
import { previewOf, titleOf, type Note } from '../notes'
import { formatEdited } from '../time'
import { PinIcon } from './Icons'

interface Props {
  notes: Note[] // already sorted: pinned first
  selectedId: string | null
  now: number
  onSelect: (id: string) => void
  onOpen: () => void // Enter: move into the editor
}

// The note list. One Tab stop (roving tabindex): ↑/↓ move the selection, Enter opens the note.
export function NoteList({ notes, selectedId, now, onSelect, onOpen }: Props) {
  const listRef = useRef<HTMLUListElement>(null)

  function onKeyDown(e: React.KeyboardEvent) {
    const index = notes.findIndex((n) => n.id === selectedId)
    let next = -1
    if (e.key === 'ArrowDown') next = Math.min(index + 1, notes.length - 1)
    else if (e.key === 'ArrowUp') next = Math.max(index - 1, 0)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = notes.length - 1
    else if (e.key === 'Enter') { e.preventDefault(); onOpen(); return }
    if (next === -1 || !notes[next]) return
    e.preventDefault()
    onSelect(notes[next].id)
    // Focus follows selection; wait a frame so the new item has tabIndex 0.
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-note-id="${notes[next].id}"]`)?.focus())
  }

  const firstUnpinned = notes.findIndex((n) => !n.pinned)
  const hasPinned = notes.some((n) => n.pinned)

  return (
    <ul ref={listRef} role="listbox" aria-label="Notes" onKeyDown={onKeyDown} className="flex-1 overflow-y-auto px-2 pb-4">
      {notes.map((note, i) => {
        const selected = note.id === selectedId
        const heading = hasPinned && i === 0 ? 'Pinned' : hasPinned && i === firstUnpinned ? 'Notes' : null
        return (
          <li key={note.id} role="presentation">
            {heading && <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">{heading}</p>}
            <div
              role="option"
              aria-selected={selected}
              tabIndex={selected || (!selectedId && i === 0) ? 0 : -1}
              data-note-id={note.id}
              onClick={() => onSelect(note.id)}
              onDoubleClick={onOpen}
              className={`cursor-default rounded-lg px-3 py-2.5 outline-offset-[-2px] ${selected ? 'bg-selected' : 'hover:bg-hover'}`}
            >
              <p className="flex items-center gap-1.5 truncate text-[14px] font-semibold">
                {note.pinned && <span className="text-accent"><PinIcon filled /></span>}
                <span className={`truncate ${note.body.trim() ? '' : 'text-faint'}`}>{titleOf(note.body)}</span>
              </p>
              <p className="mt-0.5 flex gap-2 text-[13px] text-muted">
                <span className="shrink-0">{formatEdited(note.updatedAt, now)}</span>
                <span className="truncate text-faint">{previewOf(note.body)}</span>
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
