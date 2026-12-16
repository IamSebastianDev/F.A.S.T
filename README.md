# F.A.S.T.

Racing roguelike prototype. You don't drive — you bolt parts onto a car, hire crew, make pit calls, and survive a 7-weekend elimination season. Built with [Nørd](https://nordjs.dev) (`@grainular/nord` + `@grainular/grains`); no React.

```bash
bun run dev
```

## How it plays

- **Weekend** = shop → Q1 → shop → Q2 → shop → race. Last place in the race is eliminated; 8 drivers, 7 weekends, final is 1v1.
- **Lap pace = BASE × BOOST.** Base is your stats weighted by the track. Bays fire in order, then crew, then your call, then car condition. Every step is logged in the telemetry feed.
- **Bay order matters.** Some traits only work in bay 1 or the last bay, directly after a given category, or scale with how many parts sit before or after them; an amplifier doubles the +Boost of the next bay; and `×Boost` multiplies whatever has been added so far. Tiles with a known positional trait show IN PLACE or WRONG BAY.
- **Drag and drop.** Drag market items onto a bay to buy (dropping on an occupied bay inserts there), drag between bays to reorder, drag back onto the market to sell. In a race, drag a command into the call slot. Tapping selects instead, with buttons in the inspector.
- **Discovery.** A part's traits are hidden until they fire on track; discovered traits are saved to the account (localStorage). Each install may carry a hidden defect that only applies to that copy.
- **Condition.** Wear each lap depends on Reliability. Below 50% is Damaged (×0.75), 0% is Broken (×0.4).
- **Turn order.** Leader commits first; you see the commands of everyone ahead of you.

## Layout

- `src/game/data.ts` — parts, defects, crew, commands, tracks, rivals. Trait text is generated from the data.
- `src/game/engine.ts` — lap scoring, rival pace, sessions, shop rolls. Pure, no React.
- `src/game/run.ts` — season state and transitions (buy, sell, finish session, unlocks).
- `src/state.ts` — app-level grains (`run`, inspector selection, toasts) and `act()`.
- `src/app.ts` — shell; one mounted screen per `screenKey`.
- `src/ui/` — Nørd components: `garage.ts`, `session.ts`, `overlays.ts`, `tiles.ts`, `radar.ts`, `track.ts`; `dnd.ts` is the pointer drag/drop directive pair; `h.ts` has `pick` (deduped derived) and `region`.
- `src/fx/sfx.ts` — synth sound and haptics.
- `scripts/sim.ts` — balance probe: `bun scripts/sim.ts` plays 400 seasons with a greedy bot.
- `legacy/` — the earlier prototype, kept for reference; not built.

Rival difficulty is three constants in `engine.ts`: `AI_BASE`, `AI_GROWTH` and `AI_STAT_GROWTH`.
