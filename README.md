# Universal Power Extractor

A grid-based incremental/idle game. You're a factory worker struck by a meteor's lightning, killed, and rebuilt as a bodiless electricity extractor for a shadowy Empire — guided by a light-spirit named Lily. Route bolts of electricity across a grid, level up, unlock a skill tree and research, and eventually break free.

Full design spec (story, all 5 planned arcs, and the deeply-designed Act 1 mechanics currently being built) lives in [`_working/ALPHA_1.0_PLAN.md`](_working/ALPHA_1.0_PLAN.md). Read that before making design changes — this README only covers the engineering side.

**Status:** early prototype. Act 1's core engine (grid, bolts, nodes, hero, leveling) is scaffolded and tested; there's no rendering/UI yet.

## Stack

- TypeScript, no framework — plain classes, Vite for dev/build
- [`break_infinity.js`](https://github.com/Patashu/break_infinity.js) for arbitrary-precision numbers (wrapped in `src/core/BigNumber.ts` so the underlying library can be swapped in one place if needed)
- [Vitest](https://vitest.dev/) for unit tests
- GitHub Pages planned for early hosting

## Getting started

```
npm install
npm run dev      # start the dev server
npm test         # run the test suite once
npm run test:watch
npm run build    # typecheck + production build
npm run preview  # serve the production build locally
```

There's no visual UI yet — `npm run dev` runs a headless simulation (hero auto-firing bolts south into a single Empire Node) and mirrors state to a debug panel and the browser console, so the engine can be sanity-checked before any rendering work starts.

## Project layout

```
src/
  config/       Every Act 1 constant and formula, plus Research/Skill Tree
                reference data extracted from the design doc's tables.
                If you're about to write a bare number into game logic,
                it probably belongs here instead.
  grid/         Direction, Grid, GridBlock — the board the hero stands on.
  bolt/         Bolt (per-tile travel physics) and BoltManager (ticks
                bolts, resolves node interactions each frame).
  nodes/        Abstract GridNode base + the concrete node types (Power,
                Agility, Compressed, Empire, Research Speed, and the three
                junctions).
  entities/     Hero — attributes, leveling/EXP, stamina, bolt-firing.
  core/         BigNumber wrapper, GameLoop (dependency-injected tick
                driver).
  main.ts       Headless bootstrap wiring the above together.

_working/       Design docs. ALPHA_1.0_PLAN.md is the source of truth for
                all game mechanics.
```

## Design principles this codebase follows

From the design doc, worth keeping in mind before adding code:

- **No hardcoded values duplicated across files.** Every tunable number lives in `src/config/constants.ts`; every derived calculation lives in `src/config/formulas.ts`.
- **Base classes you extend, not special-case.** `GridBlock` doesn't know what a node does — it just delegates to whatever `GridNode` occupies it. New node types are new subclasses, not new `if` branches.
- **Built to extend upward.** The layering (Grid → GridBlock → GridNode, Hero → Bolt) is meant to still make sense once later Acts add multi-grid and nested/recursive grid layers.
- **No server.** Everything runs client-side; there's no anti-cheat.

## Known open questions

A couple of design gaps got flagged rather than guessed at while scaffolding — see the comments in `src/entities/Hero.ts` and `src/config/constants.ts` (`RESET.expMultiplierPerReset`) for details. Worth resolving before the Research and Prestige systems get built out.
