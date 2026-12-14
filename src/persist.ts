import { STORAGE_KEY, parseSaved, serialize, type Saved } from './storage'
import type { NotesState } from './notes'

// The browser side of saving: reading and writing localStorage. The rules about what is
// valid live in storage.ts (pure and unit-tested); this file only talks to the browser.

let failed = false
const listeners = new Set<() => void>()

function setFailed(value: boolean) {
  if (value === failed) return
  failed = value
  listeners.forEach((l) => l())
}

// For useSyncExternalStore: lets the app show a notice when saving stops working.
export const saveStatus = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  failed: () => failed,
}

export function loadSaved(): Saved | null {
  try {
    return parseSaved(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null // storage blocked (e.g. some private modes)
  }
}

export function save(state: NotesState) {
  try {
    const json = serialize(state)
    // Skip identical writes: keeps two open tabs from re-saving each other's changes forever.
    if (localStorage.getItem(STORAGE_KEY) !== json) localStorage.setItem(STORAGE_KEY, json)
    setFailed(false)
  } catch {
    setFailed(true) // storage full or blocked
  }
}

// Calls back with the new notes when another tab saves.
export function onOtherTabSave(callback: (saved: Saved) => void) {
  const handler = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return
    const saved = parseSaved(e.newValue)
    if (saved) callback(saved)
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
