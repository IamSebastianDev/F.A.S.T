# F.A.S.T. — design and architecture

How the game plays, how the code is laid out, and the conventions it follows. For playing and building, see the [README](README.md).

## How it plays

- **Season.** Seven race weekends of elimination. A weekend is shop → Q1 → shop → Q2 → shop → race. Q1 and Q2 are short races for prize money and grid position; nobody is eliminated. Last place in the race is out. Eight drivers start; the final is one against one. A champion can go on to the ladder: seven legends, one duel each.
- **Setup.** A season starts with the car's paint and body (looks only) and a seed. Everything random in the season comes from the seed: the calendar and weather, every shop and restock, card draws, rival picks and pace. Seeds show as eight hex digits; any typed word works too.
- **Sections.** A lap is a fixed sequence of sections. Each section type scores one stat: Straight (Top Speed), Climb (Power), Sweeper (Handling), Hairpin (Braking), Chicane (Accel).
- **Driving cards.** You draw a hand each lap and play one card per section. A card that fits the section multiplies Boost; one that does not costs Boost. Some pay differently while leading or in the dry; a card in hand shows what it is worth on the coming section. Cards make up your race strategy (10 to 16 cards). They are bought in the shop, and removing one costs money too (`cardRemoveCost`). A season starts with the minimum of 10, so cards can be swapped for better ones but the deck never gets smaller and more predictable. The pile beside your hand, and the strategy panel in the garage, show every card and how many are left to draw.
- **Section pace = BASE × BOOST.** Base is the one stat the section tests: 30 to start, plus what parts and crew add to that stat, scaled by the weather. Bays fire left to right, then crew, then the card, then car condition.
- **Rivals.** Every rival plays a card on every section. Cars ahead of you commit first, so you see their cards before you play; cars behind are hidden until the section runs.
- **Bay order matters.** Some traits only work in the first or last bay, directly after a given category, or scale with how many parts sit before or after them; an amplifier doubles the +Boost of the next bay; `×Boost` multiplies whatever has been added so far. Tiles with a known positional trait show IN PLACE or WRONG BAY.
- **Discovery.** A part's traits are hidden until they fire on track; discovered traits stay with the career. Each part bought may carry a hidden defect that applies only to that copy.
- **Tuning.** Every shop offers one modifier (`modifiers.json`) to put on a fitted part for money. A part holds one; a new one replaces it. Parts in the shop rarely come with one already. Modifiers are the way to grow Base: All-Round stats count on every section, Stripped trades a part's Boost for four times its stats.
- **Crew that repeat and stack.** Some crew make parts trigger again (`again` in `crew.json`); others count something from the day they are hired (`stack`), kept in `run.stacks` and lost when they leave. A double does the work of the other crew member.
- **Perks.** After every race you survive you choose one of three perks, for the rest of the season (`perks.json`, `perkChoices` in `rules.json`). They belong to the driver and change how you drive; crew give plain bonuses. The three come from the season's seed. Perks score after the crew and before the card, where a perk that counts shows by name; the overview lists the ones you have. The archive collects every perk you have chosen.
- **Condition.** Wear each section depends on Reliability. Below 50% the car is Damaged, at 0% Broken; both cost Boost.
- **Shop.** Part rarity is weighted per weekend (`shop.rarity` in `rules.json`), with at most one legendary in a shop (`shop.maxLegendary`). Legendaries only come with a new delivery, never from a restock, so a season shows one or two however often you restock. Parts can be sold back.
- **Careers.** Three slots. A career keeps what you have learned about parts, its unlocks and record, its last car, and one season in progress. The garage autosaves; a session in progress is not saved, so quitting mid-session goes back to the garage before it. Settings and achievements are shared by all careers. A new career either discovers everything as it goes, or starts with all parts and traits unlocked; in the second, achievements for finding things are off.
- **Statistics.** Team HQ shows what a career has done: totals, the best section, and how often each card, part and crew member was used; the end of a season recaps that season. A season counts in its run (`run.stats`), purchases as they happen and a session when it settles, so a session that is quit counts nothing. When the season ends, is abandoned or is replaced, its counts join the career's (`profile.stats`). The rules are in `src/game/stats/`.

## Controls

Mouse: drag shop items onto a bay or the race strategy to buy, between bays to reorder, back onto the shop to sell; tap to select, with actions in the tooltip. On track, tap a card to play it.

Controller (the Gamepad API, standard mapping) and keyboard move a cursor between tiles and buttons with the D-pad, left stick or arrow keys. A (Enter) buys, selects or plays; B goes back; X sells or removes; LB/RB move a fitted part, or switch tabs in a dialog; Y restocks in the garage and changes playback speed on track; Start (Esc) pauses. Labels follow the device last used: the keyboard, or an Xbox, PlayStation or Nintendo controller. Haptic cues also rumble the controller.

### Intents

Every device is an adapter in `src/input/` (`bind-keyboard.ts`, `bind-pointer.ts`, `create-gamepads.ts`) that turns its presses into intents (`intent.ts`): move, act, back, menu. `act.ts` is the one place where they reach the game. Screens and dialogs never see a button: `onAction` gives them an action (`confirm`, `remove`, `special`, `previous`, `next`), and their hints name controls, which the strip shows as the buttons of the device in use (`pad-bindings.ts`). A new device needs one adapter.

### Cursor navigation

The cursor (`src/input/`) moves spatially between buttons, tiles, career slots, hand cards and anything with `data-nav-item`, inside the front-most scope: an open dropdown list, then the top dialog, then the screen. A move scores targets against their whole box, so a wide control straight ahead counts as straight ahead. Where the cursor goes is declared in markup:

- `data-nav-off` on an item (or around it): out of reach right now.
- `data-nav-start` on an item: where its screen or dialog starts. Go buttons carry it.
- `data-nav-group="name"` with `data-nav-home`: when the cursor is pushed out of the group, it waits with nothing focused and comes back once the group has items again, unless the player moved it (the race hand, go buttons).
- `data-nav-group="name"` with `data-nav-remember`: reopening puts the cursor where it was (settings, archive).
- `data-nav-scroll` on a list: the focused item is scrolled into view, and the cursor stays in the list until its edge.

Closing a dialog returns the cursor to where it was on the screen. Screens and dialogs register their actions and hints with the `onAction` directive; the actions of the layer the cursor is in apply.

## Code layout

Code is grouped by domain, one exported concern per file, kebab-case. Components are `.nord` files ([Nørd](https://nordjs.dev) templates with component tags, via `@grainular/preprocessor`); plain logic is `.ts`. A component's styles sit beside it in a `.css` file of the same name. Application state lives in module grains under `src/state/`; a component keeps only UI state that it alone uses.

- `src/content/` — the game's content as JSON (below).
- `src/game/` — the rules, with no DOM code. `defs/` types and loads each kind of content, `car/` evaluates traits and perks, `scoring/` scores a section, `session/` runs a session, the rivals and the seeded random streams, `season/` holds the run and its transitions, `career/` is saves and career knowledge.
- `src/state/` — app-level grains: the run and `act()`, careers and autosave, open dialogs, the hovered and selected subject, toasts, screen shake.
- `src/platform/` — browser and desktop differences: the save store, display and fullscreen, quitting.
- `src/input/` — controller and keyboard: an adapter per device, the intents they speak in, the cursor, pause and back.
- `src/ui/` — primitives any screen can use: `Button`, `ConfirmButton`, `Dialog`, `Dropdown`, `Tabs`, drag and drop, sprites, and the `pick` and `region` helpers.
- `src/tiles/` — parts, crew, cards, section badges and weather chips, and the tooltip that describes them.
- `src/shell/` — what frames every screen: stage scaling, backdrop, top bar, bay row, pause menu, settings, controller hints, toasts.
- `src/title/`, `src/overview/`, `src/garage/`, `src/strategy/`, `src/track/`, `src/results/` — one folder per screen or dialog. `track/create-race.ts` is a session's state and scoring sequence; `track/circuit/` draws the circuit.
- `src/coach/` — Gus, the crew chief: his lines, the radio card, and what he points at. A line counts as heard once it is closed after being fully shown; a series that was cut short goes on where it stopped, and the count on track waits while he talks.
- `src/fx/` — synth sound, music and haptics.
- `src/main.ts` loads saved data, then `src/start.ts` starts the game; shared styles load before any component's own.
- `src-tauri/` — the desktop shell.
- `scripts/check-content.ts` — `npm run check:content` (part of `npm run check`): checks every kind, key and reference in `src/content/` against the types and the other files, and every track's drawn shape.
- `scripts/sim.ts` — balance probe: `npm run sim` plays 200 seasons each as a beginner, two experienced players and a perfect one, on new seeds every time. The goal is that an experienced player with most things unlocked reaches weekend 7 in about 90% of seasons, and that seasons can be won without a legendary. `npm run sim -- 200 --seed CODE` repeats a batch, to compare before and after a change.

A season loops overview → garage → session → overview. The garage and the track share one frame: a bar across the top with the session, weather and bank, and the car's bays under it. In the garage the centre is the shop, with the performance radar and the race strategy beside it; on track it is the circuit, the scoring gauges and the running order, with your hand below.

## Saving

Settings (`fast.settings.v1`), the three careers (`fast.save.v1.N`) and achievements (`fast.achievements.v1`) go through one store (`src/platform/store.ts`). It is filled once before the game starts and read from memory; writes go to the backend in order, in the background:

- in a browser, local storage;
- in the desktop app, one JSON file per key in the app's data folder (`~/Library/Application Support/game.fast.desktop` on macOS), written atomically by the shell's commands in `src-tauri/src/main.rs`. Closing the window waits for the last write.

## Content

All content is JSON in `src/content/` and contains no code. The engine reads every rule from it, so parts, cards, tracks and balance change without touching TypeScript.

| File | Holds |
|---|---|
| `parts.json` | Parts: category, rarity, cost, traits, and the unlock condition for hidden parts |
| `defects.json` | Per-copy defects (one trait each) |
| `cards.json` | Driving cards: the sections they fit, Boost factor, wear, and flags such as `block` and `weatherproof` |
| `crew.json` | Crew: rarity (the same odds as parts), cost, salary, traits, and perks such as `partSlots`, `handSize`, `repair`, `income`, `reveal` |
| `tracks.json` | Tracks: the section sequence of a lap, lap count, weather pool, and the drawn path |
| `sections.json` | Section types: the stat each scores, and the card a rival plays when they read it right |
| `weather.json` | Weather: stat multipliers, wear multiplier, Boost multiplier |
| `drivers.json` | The player and rivals: stat profile, strength and colour |
| `cars.json` | The player's paints and car bodies (pixel grids, looks only) |
| `stats.json` | Stat names and base values |
| `rules.json` | Everything numeric: prizes, slots, deck limits, wear, condition thresholds, shop odds, rival difficulty (`rivals.curve`, one multiplier per weekend, in steps of two to three times; `legends.curve` goes on from it) |
| `perks.json` | The twenty perks: name, art, text and effect, as traits or one of the fields in `perk-def.ts` |
| `legends.json` | The twenty legends of the ladder: name, colour, profile, a `style` that bends the duel, and three radio lines. Seven are drawn per run; their pace is `legends.curve` in `rules.json` |
| `modifiers.json` | Modifiers an offer can come with (six for parts, such as Pristine and Stripped; Mastered, Adaptable for cards). A modified card is a variant id such as `flat:mastered` |
| `achievements.json` | Achievements: name, text, whether hidden, and a `when` condition checked at a moment. Earned ones belong to the player, across all careers |
| `coach.json` | Gus's lines and when he says them |
| `music.json` | Background tracks and the scenes they play in; files live in `public/music/` as AAC |

A trait is `{ effect, when?, per?, cap? }` (`src/game/defs/trait.ts`). `effect.kind` is one of `stat`, `mult`, `xmult`, `money`, `wear`, `weatherproof`, `amp`. `when` can test `weather`, `lap`, `pos`, `state`, `bay`, `after`, `section` and `match`. `per` scales the effect by a count (`engine`, `part`, `kind` for parts of its own category, `defect`, `money5`, `before`, `after`, `streak`).

A track's drawn path is smoothed through its corner points; the content check keeps separate stretches of road apart and turns wide enough that their kerbs never touch or fold.

## Design system

Every colour, size and space comes from the custom properties in `src/theme.css`; stylesheets use only those.

- **Type** is a scale on the pixel fonts' own grids (`--type-xs` … `--type-logo-l`). Jersey 10 has 18.67 font pixels to the em and Jersey 15 has 27, so each step is a whole (or, for `xs`, half) number of font pixels. Use `font: var(--type-…)`.
- **Space** is steps of the 2px art pixel (`--space-1` = 2px …), plus letter spacing (`--track-*`), border widths (`--bw-*`) and layers (`--z-*`).
- **Colour** covers surfaces, text, accents and their tints, the podium, controller buttons, the circuit and the sprite palette, plus black and white at fixed strengths (`--shade-*`, `--glint-*`). The circuit canvas reads them with `token()` from `src/ui/token.ts`.
- **Buttons** are keys: lit from the top with a dark lip below, slanted by the `--cut` clip path. The controller cursor lights the focused key, blinking white and amber.
- **Scaling** (`src/shell/fit-stage.ts`): the stage is zoomed, not transformed. Sharp scaling moves in whole screen pixels per CSS pixel; when every type step lands on whole screen pixels the fonts are drawn unsmoothed, otherwise smoothed.

## Desktop shell

`src-tauri/` is a small [Tauri 2](https://tauri.app) shell: one window around the built game, plus the save-file commands. Windowed, it resizes freely; fullscreen has a resolution setting (16:9 sizes the screen can show, or native). The version comes from `package.json`; the build stamps it and the commit into the settings screen. On Linux, music is read whole and played from memory (`src/fx/track-url.ts`), because the web engine there streams it unreliably.

Every build carries `THIRD-PARTY-NOTICES.txt` (`scripts/notices.ts`): credits, the licences of the packages and fonts, and in the desktop app those of the Rust crates. `.github/workflows/version.yml` turns changesets into the next version, `release.yml` builds and publishes it. The game needs a recent browser engine: it places tooltips and dialogs with CSS anchors, so Safari 26 on macOS and WebKitGTK 2.50 on Linux are the oldest that work.

The app icon is drawn in `src-tauri/app-icon.png`; regenerate the set with `npx tauri icon src-tauri/app-icon.png -o src-tauri/icons`.
