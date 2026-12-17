# F.A.S.T.

Racing roguelike prototype. You don't steer: you bolt parts onto a car, hire crew, build a race strategy out of driving cards, and play one card on each section of the track. Survive a 7-weekend elimination season. Built with [Nørd](https://nordjs.dev) (`@grainular/nord` + `@grainular/grains`).

```bash
npm run dev
```

## Desktop

`src-tauri/` is a minimal [Tauri 2](https://tauri.app) shell: one window around the built game. Windowed, it resizes freely; fullscreen has a resolution setting (16:9 sizes the screen can show, or native). It needs Rust (`rustup`).

```bash
npm run desktop        # dev window on the Vite server (port 5177)
npm run desktop:build  # release build and installers in src-tauri/target/release/bundle
```

The app icon is drawn in `src-tauri/app-icon.png`; regenerate the set with `npx tauri icon src-tauri/app-icon.png -o src-tauri/icons`. Before shipping, set your own reverse-domain `identifier` in `src-tauri/tauri.conf.json`, and sign the builds (macOS notarisation, Windows code signing).

## How it plays

- **Careers.** Three save slots (`fast.save.v1.N`): in a browser in local storage, in the desktop app as one JSON file per key in the app's data folder (`~/Library/Application Support/game.fast.desktop` on macOS), written by the shell's own commands in `src-tauri/src/main.rs`. Everything is loaded once at start (`src/platform/load-store.ts`) and read from memory after that. A career keeps what you have learned about parts, its unlocks and its record, plus one season in progress. The garage autosaves; a session in progress is not saved, so quitting mid-session returns to the garage before it. Settings (`fast.settings.v1`) are shared by all careers.
- **Weekend** = shop → Q1 → shop → Q2 → shop → race. Q1 and Q2 are short races for prize money and grid position; nobody is eliminated. Last place in the race is out. 8 drivers, 7 weekends, final is 1v1.
- **Sections.** A lap is a fixed sequence of sections. Each section type scores one stat: Straight (Top Speed), Climb (Power), Sweeper (Handling), Hairpin (Braking), Chicane (Accel).
- **Driving cards.** You draw a hand each lap and play one card per section. A card that fits the section multiplies Boost; a card that does not costs Boost. Cards are bought in the shop and added to your race strategy (6 to 16 cards). VIEW in the garage, or the pile beside your hand on track, shows every card and how many are still to be drawn.
- **Section pace = BASE × BOOST.** Base is the section's stat. Bays fire left to right, then crew, then the card, then car condition. Every step is logged in the telemetry feed.
- **Rivals.** Every rival plays a card on every section too. Cars ahead of you commit first, so you see their cards before you play; cars behind are hidden until the section runs.
- **Bay order matters.** Some traits only work in bay 1 or the last bay, directly after a given category, or scale with how many parts sit before or after them; an amplifier doubles the +Boost of the next bay; and `×Boost` multiplies whatever has been added so far. Tiles with a known positional trait show IN PLACE or WRONG BAY.
- **Drag and drop.** Drag shop items onto a bay or the race strategy to buy, drag between bays to reorder, drag back onto the shop to sell. Tapping selects instead, with buttons in the inspector. On track, tap a card to play it.
- **Controller and keyboard.** `src/input.ts` polls the Gamepad API and moves a focus cursor between tiles and buttons (D-pad, left stick or arrow keys). A buys, selects or plays a card (Enter on keyboard), B goes back, X sells, LB/RB shift a fitted part, Y restocks in the garage and changes playback speed on track, Start opens the pause menu. Haptic cues also rumble the controller.
- **Seasons.** A new season starts with the car's paint and body (looks only) and a seed. Everything random in the season comes from the seed: the calendar and weather, every shop and restock, card draws, rival picks and pace. Seeds show as eight hex digits; any typed word works too.
- **Discovery.** A part's traits are hidden until they fire on track; discovered traits are saved to the career. Each install may carry a hidden defect that only applies to that copy.
- **Condition.** Wear each section depends on Reliability. Below 50% is Damaged, 0% is Broken; both cost Boost.

## Screen layout

A season loops overview → garage → session → overview. The overview (`src/ui/overview.ts`) is its own screen: the last session's classification and prize money on the left, the next session's circuit, sections and forecast on the right.

The garage and the track share one frame (`src/ui/frame.ts`): a thin bar across the top with the session, its laps and weather, and the bank, and the car's bays in a row under it. In the garage the centre is the shop, with the performance radar and the race strategy pile under it; on track the centre is the lap (one card slot per section), the scoring gauges and the running order, and the bottom is your hand. Section types have one glyph and colour each, used on the track slots, in the sidebar and on the cards that fit them.

## Content

All content is JSON in `src/content/` and contains no code. The engine reads every rule from it, so parts, cards, tracks and balance can be changed without touching TypeScript.

| File | Holds |
|---|---|
| `parts.json` | Parts: category, rarity, cost, traits, and the unlock condition for hidden parts |
| `defects.json` | Per-install defects (one trait each) |
| `cards.json` | Driving cards: the sections they fit, Boost factor, wear, and flags such as `block` and `weatherproof` |
| `crew.json` | Crew: cost, salary, traits, and perks such as `partSlots`, `handSize`, `repair`, `income`, `reveal` |
| `tracks.json` | Tracks: the section sequence for one lap, lap count, weather pool, and the drawn path |
| `sections.json` | Section types: the stat each scores, and the card a rival plays when they read it right |
| `weather.json` | Weather: stat multipliers, wear multiplier, Boost multiplier |
| `drivers.json` | The player and rivals: stat profile and strength |
| `stats.json` | Stat names and base values |
| `rules.json` | Everything numeric: prizes, slots, deck limits, wear, condition thresholds, shop odds, rival difficulty |
| `legends.json` | The twenty legends of the ladder after the title: name, colour, profile, a `style` (one rule that bends the duel: `clean`, `wall`, `steady`, `gambler`, `chaser`, `weather`, `section`, `lap`, `quali`) and three radio lines. Seven are drawn per run; their pace is `legends.curve` in `rules.json` |
| `modifiers.json` | Modifiers a part or card can come with from the shop (Pristine, Tuned, Gilded for parts; Mastered, Adaptable for cards): name, text, colour, weight and price factor. `modifierChance` in `rules.json` is how often an offer has one (5%). A modified card is a variant id such as `flat:mastered` |
| `achievements.json` | Achievements: name, text, whether hidden, and a `when` condition checked at a moment (`session`, `section`, `weekend`, `season`, `car`, `traits`, `tracks`, `seen`). Earned ones are the player's, across all careers (`fast.achievements.v1`), separate from part unlocks |
| `music.json` | Background tracks and the scenes they play in (`menu`, `garage`, `race`); the music crossfades when the scene changes. Files live in `public/music/` as AAC (`.m4a`) |

A trait is `{ effect, when?, per?, cap? }`. `effect.kind` is one of `stat`, `mult`, `xmult`, `money`, `wear`, `weatherproof`, `amp`. `when` can test `weather`, `lap`, `pos`, `state`, `bay`, `after`, `section` and `match`. `per` scales the effect by a count (`engine`, `part`, `defect`, `dupe`, `money5`, `before`, `after`, `streak`). The types are in `src/game/data.ts`.

Rival difficulty is `rivals.curve` in `rules.json`: one multiplier per weekend.


## Controller navigation

The cursor (`src/input/`) moves spatially between buttons, tiles, career slots, hand cards and anything with `data-nav-item`, inside the front-most scope: an open dropdown list, then the top dialog, then the screen. Where it goes is declared in markup:

- `data-nav-off` on an item (or around it): out of reach right now.
- `data-nav-start` on an item: where its screen or dialog starts. Go buttons carry it.
- `data-nav-group="name"` with `data-nav-home`: when the cursor is pushed out of the group, it comes back once the group has items again, unless the player moved it (the race hand, go buttons).
- `data-nav-group="name"` with `data-nav-remember`: reopening puts the cursor where it was (settings, archive).
- `data-nav-scroll` on a list: scrolled when there is nothing further that way.

Closing a dialog returns the cursor to where it was on the screen.

## Design system

Every colour, size and space comes from the custom properties in `src/theme.css`; stylesheets use only those.

- **Type** is a scale on the pixel fonts' own grids (`--type-xs` … `--type-logo-l`). Jersey 10 has 18.67 font pixels to the em and Jersey 15 has 27, so each step is a whole (or, for `xs`, half) number of font pixels and never anything in between. Use `font: var(--type-…)`.
- **Space** is steps of the 2px art pixel (`--space-1` = 2px … ), plus letter spacing (`--track-*`), border widths (`--bw-*`) and layers (`--z-*`).
- **Colour** covers surfaces, text, accents and their tints, the podium, controller buttons, the circuit and the sprite palette, plus black and white at fixed strengths (`--shade-*`, `--glint-*`). Sprites point at the tokens directly; the circuit canvas reads them with `token()` from `src/ui/token.ts`.
- **Scaling** (`src/shell/fit-stage.ts`): the stage is zoomed, not transformed. Sharp scaling moves in whole screen pixels per CSS pixel; when every type step lands on whole screen pixels the fonts are drawn unsmoothed (`.crisp-text`), otherwise smoothed.
## Layout

Code is grouped by domain, one exported concern per file, kebab-case. Components are `.nord` files (Nørd templates with component tags, via `@grainular/preprocessor`); plain logic is `.ts`. A component's styles sit beside it in a `.css` file of the same name.

- `src/content/` — the game's content, as above.
- `src/game/` — the rules, with no DOM code. `defs/` types and loads each kind of content, `car/` evaluates traits and perks, `scoring/` scores a section, `session/` runs a session and the rivals, `season/` holds the run and its transitions, `career/` is saves and career knowledge. Fixed values are in `constants.ts`.
- `src/state/` — app-level grains: the run and `act()`, careers and autosave, open dialogs, the hovered and selected subject, toasts, screen shake.
- `src/input/` — controller and keyboard: the focus cursor, gamepad polling, pause and back.
- `src/ui/` — primitives any screen can use: `Button`, `ConfirmButton`, `Dialog`, drag and drop directives, sprites, and the `pick` and `region` helpers.
- `src/tiles/` — parts, crew, cards, section badges and weather chips, and the tooltip that describes them.
- `src/shell/` — what frames every screen: stage scaling, backdrop, top bar, bay row, pause menu, settings, toasts.
- `src/title/`, `src/overview/`, `src/garage/`, `src/strategy/`, `src/track/`, `src/results/` — one folder per screen or dialog. `track/race.ts` is a session's state and scoring sequence; `track/circuit/` draws the circuit.
- `src/coach/` — Gus: his lines' state, the radio card, and the rings and hand that point at things.
- `src/theme.css` — design tokens and base element styles. `src/main.ts` loads shared styles before any component's own.
- `src/fx/sfx.ts` — synth sound and haptics.
- `scripts/check-content.ts` — `npm run check:content`, also part of `npm run check`: checks every kind, key and reference in `src/content/` against the types and the other files.
- `scripts/sim.ts` — balance probe: `npm run sim` plays 400 seasons with a greedy bot.
