import { forwardRef } from 'react'

interface Props {
  query: string
  onQuery: (q: string) => void
  onEnter: () => void // open the first result
  onArrowDown: () => void // move into the results
}

// Search field above the note list. "/" anywhere focuses it; Esc clears it, then leaves it.
export const SearchBox = forwardRef<HTMLInputElement, Props>(function SearchBox({ query, onQuery, onEnter, onArrowDown }, ref) {
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (query) onQuery('')
      else e.currentTarget.blur()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      onEnter()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      onArrowDown()
    }
  }
  return (
    <div className="relative px-3 pb-2">
      <input
        ref={ref}
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        onKeyDown={onKeyDown}
        aria-label="Search notes"
        placeholder="Search"
        className="h-8 w-full rounded-md border border-border bg-raised pl-3 pr-8 text-[14px] outline-none placeholder:text-faint focus:border-accent"
      />
      {!query && (
        <kbd aria-hidden className="pointer-events-none absolute right-5 top-1.5 rounded border border-border px-1.5 text-[11px] text-faint">/</kbd>
      )}
    </div>
  )
})
