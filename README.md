# Margin

[![Test and deploy](https://github.com/jahnavikulkarnii/margin/actions/workflows/ci.yml/badge.svg)](https://github.com/jahnavikulkarnii/margin/actions/workflows/ci.yml)

A small, fast notes app, built clean-room as practice for the **Clone Hackathon 2026** (Team Interstellar). Inspired by the feel of Apple Notes and Bear; written from scratch, with no code, styles or assets copied from either.

> Educational build. Independent project, not affiliated with or endorsed by Apple or Bear.

**Live:** https://jahnavikulkarnii.github.io/margin/ (notes stay in your own browser; nothing is sent anywhere)

## Features

- Two panes: note list and a calm, paper-like editor (one pane at a time on phones, with a back button)
- The first line of a note is its title; the list shows when it was edited and a preview line
- Pinned notes in their own section at the top
- Delete with **Undo** (the note goes back exactly where it was)
- Blank notes clean themselves up: leave an empty note and it disappears
- Word count and "Edited 5 min ago" that stays up to date while the app is open
- Notes are saved in your browser and survive a reload; two open tabs stay in step
- Search across every note as you type
- Light and dark themes follow your system setting

## Keyboard

| Key | Action |
|---|---|
| `Alt + N` | New note (works with Option on a Mac too) |
| `/` | Search (Esc clears it, Enter opens the first match, `↓` moves into the results) |
| `↑` / `↓`, `Home` / `End` | Move through the list |
| `Enter` or double-click | Jump into the note |
| `Esc` | Back to the list |

## How it works

- **The first line is the title.** A note is plain text; the list shows its first line as the title and the next line as a preview.
- **Pure note logic.** Everything a note can do (create, edit, pin, delete, undo delete, discard a blank note) is one reducer in `src/notes.ts` with no React in it, so every rule is unit-tested.
- **Sorting:** pinned notes first, then most recently edited; ties fall back to the newer note, so the order never jumps.
- **Undo delete** puts the note back exactly where it was. Pinning does not count as an edit, so it doesn't change "last edited".
- **No clutter:** a blank note you leave is removed automatically, and pressing New note while already on a blank note reuses it. Note ids are never reused.
- **Times:** `formatEdited()` in `src/time.ts` turns a timestamp into "just now", "5 min ago", a time, "Yesterday" or a date. It takes `now` as an argument instead of reading the clock, so it is pure and tested (including just after midnight and across years).
- **Accessible list:** the note list is a `listbox` with one Tab stop; arrow keys move the selection and focus together. Icon buttons have labels, the pin button reports its pressed state, and the undo message is announced to screen readers.
- **Saving:** notes are written to `localStorage` after every change. `parseSaved()` in `src/storage.ts` (pure, unit-tested) checks everything it loads: broken JSON falls back to the demo notes, invalid or duplicate notes are dropped one by one, a blank note left open at reload is dropped, and the id counter moves past the highest id. An empty list stays empty, so someone who deleted everything doesn't get the demo notes back. The undo-delete is not saved, because it only makes sense in the tab where it happened.
- **Two tabs:** a change saved in one tab appears in the other. A tab never saves back notes it just received, so fast typing in one tab can't be overwritten by the other's older copy, and identical writes are skipped so the tabs don't ping-pong.
- **Storage full or blocked:** if saving fails (for example in some private-browsing modes), a notice stays at the top instead of losing notes silently.
- **Search:** `matchesQuery()` in `src/search.ts` (pure, unit-tested) ignores capital letters and accents ("cafe" finds "Café"), and every word of the search must appear somewhere in the note, in any order. Symbols are matched as plain text, not as patterns. Search only filters the list; it never changes a note. Starting a new note clears the search so the new note is visible.
- **Design tokens:** all colours live in `src/index.css`; dark mode overrides the same variables.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # unit tests (Vitest)
npm run lint     # oxlint
npm run build    # type-check and production build
```

GitHub Actions runs lint, the tests and a build on every push and pull request. On `main`, the same workflow then publishes the build to GitHub Pages; if any check fails, nothing is deployed.

## Stack

React 19 · TypeScript · Tailwind CSS v4 · Vite · Vitest

## AI disclosure

I use Claude (Anthropic) as my coding assistant. Orbit and Margin, my practice clones, were built this way: I wrote the code and test scripts; I chose the reference app, set the milestones and acceptance checks, tested every flow in the browser and on mobile, and read each file, and Claude assisted me in the test scripts and fixing code bugs.
In the finale the split stays the same and is disclosed:
- Me: studying the sealed target, the screen and component breakdown, token sheet, acceptance checklist, testing on real devices, deployment, the walkthrough video and the final call on what ships.
- Claude: Playwright scripts, and debugging help.

## Build history

1. Note model, sorting and the notes reducer, with unit tests and CI
2. Two-pane app: note list, editor, pin, delete with undo, keyboard navigation, phone layout
3. Saving between visits, checked on load, with two-tab sync and a notice if storage fails
4. Search: case- and accent-insensitive, every word must match, `/` to focus
5. Live on GitHub Pages, deployed only after lint, tests and build pass

## Project structure

```
src/
  notes.ts          Note model, sorting, titles and the reducer (pure)
  notes.test.ts     Unit tests for the note logic
  time.ts           "Edited 5 min ago" formatting (pure)
  time.test.ts      Unit tests for times
  search.ts         Search matching (pure)
  search.test.ts    Unit tests for search
  storage.ts        Checking saved notes before loading them (pure)
  storage.test.ts   Unit tests for saving and loading
  persist.ts        Reads and writes localStorage; tab sync; save-failure status
  seed.ts           Demo notes for the first visit
  App.tsx           Layout, selection, shortcuts, undo message
  components/
    NoteList.tsx    Keyboard-friendly note list with Pinned / Notes sections
    SearchBox.tsx   Search field with / and Esc
    Editor.tsx      Writing area, word count, pin and delete
    Toast.tsx       Message with an Undo button
    Icons.tsx       Small inline SVG icons
```
