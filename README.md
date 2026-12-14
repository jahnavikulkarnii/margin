# Margin

A small, fast notes app, built clean-room as practice for the **Clone Hackathon 2026** (Team Interstellar). Inspired by the feel of Apple Notes and Bear; written from scratch, with no code, styles or assets copied from either.

> Status: in progress. The note logic is done and tested; the editor and app layout come next.

## How it works

- **The first line is the title.** A note is plain text; the list shows its first line as the title and the next line as a preview.
- **Pure note logic.** Everything a note can do (create, edit, pin, delete, undo delete, discard a blank note) is one reducer in `src/notes.ts` with no React in it, so every rule is unit-tested.
- **Sorting:** pinned notes first, then most recently edited; ties fall back to the newer note, so the order never jumps.
- **Undo delete** puts the note back exactly where it was. Pinning does not count as an edit, so it doesn't change "last edited".
- **No clutter:** a blank note you leave is removed automatically. Note ids are never reused.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # unit tests (Vitest)
npm run lint     # oxlint
npm run build    # type-check and production build
```

GitHub Actions runs lint, the tests and a build on every push.

## Stack

React 19 · TypeScript · Tailwind CSS v4 · Vite · Vitest

## AI disclosure

Built with help from Claude (Anthropic) as a coding assistant. I reviewed, tested and can explain every file.

## Build history

1. Note model, sorting and the notes reducer, with unit tests and CI
