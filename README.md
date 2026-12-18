# F.A.S.T.

![A qualifying session at Kessel Hill: a pink GT mid-pack, the hand of driving cards below, the running order on the right](docs/screenshot.jpg)

**A card-driven racing roguelike.** You don't steer. You bolt parts onto your car, hire a crew, and build a race strategy out of driving cards, then play one card on every section of the track. Survive seven weekends of elimination to take the title, then take on the legends.

- **Build the car.** Parts fire bay by bay, left to right, so their order matters. Their traits stay hidden until they fire on track.
- **Read the track.** Straights, climbs, sweepers, hairpins and chicanes each score a different stat. The right card multiplies your pace; the wrong one costs it.
- **Outthink the field.** Seven rivals play their cards too. The ones ahead commit first, so you see their cards before you play.
- **Play it your way.** Mouse, keyboard or controller (Xbox, PlayStation or Nintendo layouts). Three career slots, your own paint and body, and shareable season seeds.

## Play

Requires Node 22 or newer.

```bash
npm install
npm run dev
```

## Desktop app

The desktop app is a small [Tauri 2](https://tauri.app) shell around the game; building it needs Rust (`rustup`).

```bash
npm run desktop
```

```bash
npm run desktop:build
```

The first runs a dev window, the second makes release builds in `src-tauri/target/release/bundle`.

## Release

Releases run on [Changesets](https://github.com/changesets/changesets). With a change players should know about, add a note:

```bash
npx changeset
```

Pick patch, minor or major, write what changed, and commit the file it makes in `.changeset/`. Changes without a note are fine; they ship with the next version.

On `main`, GitHub Actions gathers the notes in a pull request, "chore: release F.A.S.T.", which sets the version and writes `CHANGELOG.md`. Merging it releases: the version is tagged, the browser version, macOS, Windows and Linux are built, and a GitHub Release is published with the notes.

For a test build of any branch, run the Release workflow by hand. `npm run web:build` makes only the browser zip, in `releases/`. What goes on the itch.io page is in [docs/itch.md](docs/itch.md).

## Develop

```bash
npm run check
```

Type-checks the game, scripts and build config, lints, and checks all content. `npm run sim` plays whole seasons with bots, as a balance probe.

How the game plays and how the code fits together is in [DESIGN.md](DESIGN.md).

Built with [Nørd](https://nordjs.dev). The music was made with [Suno](https://suno.com), under a commercial licence. Generative AI helped make the code, the text and the audio.
