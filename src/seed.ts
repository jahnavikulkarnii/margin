import type { Note } from './notes'

// Demo notes shown on first visit. Times are relative to now so the list looks fresh.
const minute = 60_000
const now = Date.now()

export const SEED_NOTES: Note[] = [
  {
    id: 'n1', pinned: true, createdAt: now - 90 * minute, updatedAt: now - 90 * minute,
    body: 'Welcome to Margin\nA small, fast notes app. The first line of a note is its title.\n\nAlt + N  new note\n/  search notes\n↑ / ↓  move through the list\nEnter  jump into the note\nEsc  back to the list',
  },
  {
    id: 'n2', pinned: false, createdAt: now - 30 * minute, updatedAt: now - 4 * minute,
    body: 'Finale checklist\nLive link works on phone and laptop\nRepo README: what, how, why\n60-second walkthrough video\nAI disclosure, honest and specific',
  },
  {
    id: 'n3', pinned: false, createdAt: now - 3 * 24 * 60 * minute, updatedAt: now - 26 * 60 * minute,
    body: 'Reading list\nDesigning Data-Intensive Applications, chapter 5\nThe React docs page on reducers and context',
  },
  {
    id: 'n4', pinned: false, createdAt: now - 5 * 24 * 60 * minute, updatedAt: now - 5 * 24 * 60 * minute,
    body: 'Ideas\nUndo for deleted notes, like Orbit\nKeep blank notes out of the list',
  },
]
