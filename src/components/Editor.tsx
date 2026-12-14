import { forwardRef } from 'react'
import { wordCount, type Note } from '../notes'
import { formatEdited } from '../time'
import { BackIcon, PinIcon, TrashIcon } from './Icons'

interface Props {
  note: Note
  now: number
  onChange: (body: string) => void
  onTogglePin: () => void
  onDelete: () => void
  onBack: () => void // Esc, or the back button on phones
}

const iconButton = 'grid h-8 w-8 place-items-center rounded-md hover:bg-hover'

// The writing area. Plain text; the first line becomes the note's title in the list.
export const Editor = forwardRef<HTMLTextAreaElement, Props>(function Editor(
  { note, now, onChange, onTogglePin, onDelete, onBack },
  ref,
) {
  const words = wordCount(note.body)
  return (
    <section aria-label="Editor" className="flex h-full min-w-0 flex-col">
      <header className="flex h-12 shrink-0 items-center gap-1 border-b border-border px-3">
        <button onClick={onBack} className={`${iconButton} text-muted hover:text-text md:hidden`} aria-label="Back to notes"><BackIcon /></button>
        <p className="mr-auto truncate px-1 text-[12px] text-faint" aria-live="polite">
          Edited {formatEdited(note.updatedAt, now)} · {words} {words === 1 ? 'word' : 'words'}
        </p>
        <button
          onClick={onTogglePin}
          aria-pressed={note.pinned}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
          title={note.pinned ? 'Unpin' : 'Pin to top'}
          className={`${iconButton} ${note.pinned ? 'text-accent' : 'text-muted hover:text-text'}`}
        >
          <PinIcon filled={note.pinned} />
        </button>
        <button onClick={onDelete} aria-label="Delete note" title="Delete" className={`${iconButton} text-muted hover:text-danger`}><TrashIcon /></button>
      </header>
      <textarea
        ref={ref}
        value={note.body}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); onBack() } }}
        aria-label="Note text"
        placeholder="Start writing. The first line becomes the title."
        spellCheck
        className="mx-auto block w-full max-w-[68ch] flex-1 resize-none bg-transparent px-6 py-8 font-serif text-[17px] leading-[1.7] outline-none placeholder:text-faint md:px-10"
      />
    </section>
  )
})
