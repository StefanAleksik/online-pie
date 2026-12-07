# Paricheto.mk

Cut the New Year pie online. Add the people at the table, hand out a slice to each of
them, and find out who gets the hidden coin (паричето) this year.

## How it works

1. **Setup.** Choose who is cutting (кум, кума, домаќин or домаќинка). Add people one by one
   or paste and upload a list (CSV/TXT, one person per row). Reorder or shuffle them, and
   switch on the traditional slices such as *За Бога* or *За куќата*.
2. **Cutting.** The pie is split into one slice per recipient. The coin is "baked in" at a
   random slice, chosen with `crypto.getRandomValues`. The host taps a slice for each recipient
   in turn. Traditional slices are handed out first.
3. **Reveal.** After every slice is handed out, everyone searches for the coin. The winner
   is announced and can be shared as an image card. A coin found in a traditional slice
   means luck for the whole household.

The app is available in Macedonian (default) and English. The ceremony state is kept in
`localStorage`, so a refresh doesn't lose it.

## Stack

Vite 8 · React 19 · TypeScript 7.1 · Tailwind CSS 4 · Motion · d3-shape · Vitest 5 ·
Testing Library · Playwright · Biome · bun

## Scripts

```sh
bun install
bun run dev        # dev server
bun run check      # typecheck + lint + unit/component tests
bun run test:e2e   # Playwright (run `bunx playwright install chromium` once)
bun run build      # production build to dist/
```

## Project layout

- `src/domain/` holds the pure ceremony logic (reducer, name parsing, randomness,
  persistence). It has no React and is fully unit-tested.
- `src/i18n/` holds the typed Macedonian and English dictionaries.
- `src/features/` holds the `setup`, `pie` and `reveal` screens.
- `src/config.ts` holds the limits, timings, preset traditional slices and sponsor banner.

## Deployment

Netlify builds the site using `netlify.toml` (Node 26, bun) and publishes `dist/`.
