import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react'
import { notesReducer, sortNotes, type Note, type NotesState } from './notes'
import { SEED_NOTES } from './seed'
import { loadSaved, onOtherTabSave, save, saveStatus } from './persist'
import { matchesQuery } from './search'
import { NoteList } from './components/NoteList'
import { Editor } from './components/Editor'
import { Toast, type ToastData } from './components/Toast'
import { PlusIcon } from './components/Icons'
import { SearchBox } from './components/SearchBox'

// Saved notes if there are any (an empty list counts), otherwise the demo notes.
function loadInitial(): NotesState {
  const saved = loadSaved()
  return saved ? { ...saved, lastDeleted: null } : { notes: SEED_NOTES, nextNumber: SEED_NOTES.length + 1, lastDeleted: null }
}

// Re-render every 30 s so "5 min ago" stays true while the app is open.
function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

export default function App() {
  const [state, dispatch] = useReducer(notesReducer, undefined, loadInitial)
  const sorted = useMemo(() => sortNotes(state.notes), [state.notes])
  const [selectedId, setSelectedId] = useState<string | null>(() => sortNotes(state.notes)[0]?.id ?? null)
  const saveFailed = useSyncExternalStore(saveStatus.subscribe, saveStatus.failed)

  // Save after every change, and pick up changes saved by another open tab.
  // Notes that just arrived from another tab are not saved back: echoing them could
  // overwrite newer typing in that tab with this tab's slightly older copy.
  const fromOtherTab = useRef<Note[] | null>(null)
  useEffect(() => {
    if (state.notes !== fromOtherTab.current) save(state)
  }, [state])
  useEffect(() => onOtherTabSave((saved) => {
    fromOtherTab.current = saved.notes
    dispatch({ type: 'replace', ...saved })
  }), [])
  const selected = state.notes.find((n) => n.id === selectedId) ?? null
  const [query, setQuery] = useState('')
  const visible = useMemo(() => sorted.filter((n) => matchesQuery(n.body, query)), [sorted, query])
  const searchRef = useRef<HTMLInputElement>(null)
  // Phones show one pane at a time: the list, or the open note.
  const [mobileEditor, setMobileEditor] = useState(false)
  const [toast, setToast] = useState<ToastData | null>(null)
  const now = useNow()
  const editorRef = useRef<HTMLTextAreaElement>(null)

  const focusEditor = () => requestAnimationFrame(() => editorRef.current?.focus())
  const focusListItem = (id: string | null) =>
    requestAnimationFrame(() => document.querySelector<HTMLElement>(id ? `[data-note-id="${id}"]` : '[role="option"]')?.focus())

  // Moving away from a note that is still blank removes it, so the list never fills with "New note".
  const select = useCallback((id: string) => {
    if (selectedId && selectedId !== id) dispatch({ type: 'discardIfBlank', id: selectedId })
    setSelectedId(id)
  }, [selectedId])

  const newNote = useCallback(() => {
    // Already on a blank note: reuse it instead of stacking up empty ones.
    if (selected && selected.body.trim() === '') {
      setMobileEditor(true)
      focusEditor()
      return
    }
    if (selectedId) dispatch({ type: 'discardIfBlank', id: selectedId })
    setQuery('') // so the new note is visible in the list
    const id = `n${state.nextNumber}`
    dispatch({ type: 'create', now: Date.now() })
    setSelectedId(id)
    setMobileEditor(true)
    focusEditor()
  }, [selected, selectedId, state.nextNumber])

  function deleteSelected() {
    if (!selected) return
    const index = sorted.findIndex((n) => n.id === selected.id)
    const next = sorted[index + 1] ?? sorted[index - 1] ?? null
    dispatch({ type: 'delete', id: selected.id })
    setSelectedId(next?.id ?? null)
    setMobileEditor(false)
    const deletedId = selected.id
    setToast({
      id: Date.now(),
      message: 'Note deleted',
      action: { label: 'Undo', run: () => { dispatch({ type: 'restore' }); setSelectedId(deletedId) } },
    })
    focusListItem(next?.id ?? null)
  }

  function backToList() {
    setMobileEditor(false)
    focusListItem(selectedId)
  }

  // Alt + N works everywhere (e.code, so it also works with Option on a Mac keyboard).
  // "/" focuses search, except while typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea')
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyN') {
        e.preventDefault()
        newNote()
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        setMobileEditor(false)
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [newNote])

  const hideToast = useCallback(() => setToast(null), [])

  return (
    <div className="flex h-full flex-col">
      {saveFailed && (
        <p role="alert" className="shrink-0 bg-danger px-4 py-2 text-center text-[13px] font-medium text-bg">
          Not saved: this browser's storage is full or blocked. Copy anything important before closing the tab.
        </p>
      )}
      <div className="grid min-h-0 flex-1 md:grid-cols-[300px_1fr]">
        <aside
          aria-label="All notes"
          className={`${mobileEditor ? 'hidden' : 'flex'} min-h-0 flex-col border-r border-border bg-panel md:flex`}
        >
          <div className="flex h-12 shrink-0 items-center gap-2 px-4">
            <h1 className="mr-auto text-[15px] font-semibold tracking-tight">
              Margin <span className="ml-1 font-normal text-faint">{state.notes.length}</span>
            </h1>
            <button
              onClick={newNote}
              aria-label="New note (Alt + N)"
              title="New note (Alt + N)"
              className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-hover hover:text-text"
            >
              <PlusIcon />
            </button>
          </div>
          {sorted.length > 0 && (
            <SearchBox
              ref={searchRef}
              query={query}
              onQuery={setQuery}
              onEnter={() => {
                if (!visible[0]) return
                select(visible[0].id)
                setMobileEditor(true)
                focusEditor()
              }}
              onArrowDown={() => {
                // Into the results: keep the selection if it is shown, otherwise take the first result.
                const target = visible.find((n) => n.id === selectedId) ?? visible[0]
                if (!target) return
                select(target.id)
                focusListItem(target.id)
              }}
            />
          )}
          {visible.length > 0 ? (
            <NoteList notes={visible} selectedId={selectedId} now={now} onSelect={select} onOpen={() => { setMobileEditor(true); focusEditor() }} />
          ) : sorted.length > 0 ? (
            <p role="status" className="px-5 py-6 text-[14px] text-muted">No notes match “{query.trim()}”.</p>
          ) : (
            <p className="px-5 py-6 text-[14px] text-muted">No notes yet.</p>
          )}
          <p className="px-5 py-3 text-[11px] leading-snug text-faint">Clone Hackathon practice build. Independent clean-room project.</p>
        </aside>

        <main className={`${mobileEditor ? 'flex' : 'hidden'} min-h-0 flex-col bg-bg md:flex`}>
          {selected ? (
            <Editor
              key={selected.id}
              ref={editorRef}
              note={selected}
              now={now}
              onChange={(body) => dispatch({ type: 'edit', id: selected.id, body, now: Date.now() })}
              onTogglePin={() => dispatch({ type: 'togglePin', id: selected.id })}
              onDelete={deleteSelected}
              onBack={backToList}
            />
          ) : (
            <div className="m-auto text-center">
              <p className="mb-3 text-muted">{state.notes.length ? 'Nothing selected' : 'No notes yet'}</p>
              <button onClick={newNote} className="rounded-md bg-accent px-3 py-1.5 text-[14px] font-medium text-bg">New note</button>
            </div>
          )}
        </main>
      </div>

      {toast && <Toast toast={toast} onDone={hideToast} />}
    </div>
  )
}
