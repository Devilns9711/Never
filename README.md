# Never — 365 Number Tracker

A calm, swipe-to-complete tracker for numbers 1–365. Built with React 19 and Vite, with all state kept in the browser's LocalStorage — no backend, accounts, or tracking.

## Run

```bash
npm install
npm run dev      # start the dev server
npm run build    # production bundle in dist/
npm run preview  # serve the production build locally
npm test         # unit tests for the windowed grid maths
```

## How it works

- **PIN** — on first launch you can create a 4-digit PIN (or skip and set one later from a protected control). Changing the multiplier and resetting progress both require the PIN; a wrong PIN never runs the action.
- **Multiplier** — `×1`, `×2`, or `×3`. Each pending number appears in the chosen quantity (for example `×2` → `1, 1, 2, 2, 3, 3…`). Completed blocks are preserved when the multiplier changes.
- **Swipe to complete** — drag a pending tile left or right by at least 56 px. A tap or click alone never completes a block. Completed tiles move to the grid below, newest first, with duplicates kept as separate blocks.
- **Reset** — after PIN verification, every completed block returns to pending, the completed grid empties, and the multiplier stays as it was.
- **Persistence** — PIN, onboarding choice, multiplier, completed blocks (including duplicates) and progress are saved under `never.tracker.state.v1` in LocalStorage and restored on refresh or reopen.

## Layout

The whole app fits inside `100dvh`: a single header, the pending grid, and the completed grid are always visible, and only the two grids scroll — independently. Tile columns auto-fit the available width, and the layout is tuned for phones, tablets, desktops, landscape phones, and short windows.

## Performance

Both grids are windowed: only the rows on screen plus a buffer of about 25 tiles above and below (rounded up to whole rows) are mounted. Spacer padding stands in for the hidden rows, so the scrollbar, scroll position and layout match a full grid while low-power phones only paint ~85–140 tiles instead of 365–1,095. The window recalculates as you scroll (coalesced into one animation frame) and on resize or rotation. See `src/lib/virtualGrid.js` and `src/components/VirtualTileGrid.jsx`.

## Project structure

```
src/
  App.jsx                 state, persistence, modal flows
  components/             Header, Tracker, VirtualTileGrid, SwipeTile, modals, Toast, Icons
  lib/tracker.js          storage sanitising, pending/completed derivation, pending slot pool
  lib/virtualGrid.js      windowed grid maths (visible rows + buffer, spacer padding)
  styles.css              layout, theme, animations, responsive rules
public/favicon.svg
```

Fonts (Manrope and Instrument Serif) are self-hosted through `@fontsource`, so the app makes no external requests at runtime.
