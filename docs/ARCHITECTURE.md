# Molly: architecture

## Stack
Static installable web app, portrait, no server. TypeScript (strict), Vite, Phaser `4.3.0` exactly, `vite-plugin-pwa`. Dev: `vitest`, `@playwright/test`. Pin exact versions; ask before adding any.

## Layout
```
public/assets/   art, fonts, manifest.json
public/memories/ encrypted files only
public/keeper.html
data/     house.json anims.json strings.json (town.json later)
content/  molly.json unlocks.json shop.json
src/core/ clock routine brain love save memories crypto   (pure TypeScript)
src/game/ scenes/ actors/ outings/ ui/ input/             (Phaser)
src/dom/  keeper viewer secret-words
tests/    unit/ e2e/
```
`game` and `dom` import `core`; `core` imports neither.

## Pixels
`z = max(1, floor(min(deviceW/164, deviceH/300)))` device pixels per art pixel; logical size = device / z. Integer positions, nearest neighbour, camera zoom 1x or 2x only. Text uses the bundled fonts at 16 px without smoothing (build bitmap fonts if the canvas blurs them).

## Data
- `manifest.json`: every asset by key, with frame sizes.
- `house.json`: `tiles` drawn in order (`[asset, x, y]`, or `["@asset", x0, y0, x1, y1]` to tile an area), `spots` (where her feet go), `floors`, `taps`.
- `anims.json`: Molly's animations, anchored bottom-centre. Side animations face right; flip for left. `sleep` includes the bed: hide `prop_catbed` while it plays.

## Molly
`core/brain` is a pure state machine: events (open, tap, stroke, feed, ball, arrived, animDone, tick) in, one intent (animation, destination, sound, caption, end condition) out. Player action beats routine; a new action cancels the old cleanly. Nothing else plays her animations; no lock flags or `setTimeout`. Route between rooms: `library` > `stairs_top` > right floor.

`routine(date, profile)` and `love(points, event, date)` are pure. Love never decreases.

## Outings
`{ id, titleKey, sceneKey }` in a registry. Each returns `{ coins?, fish?, keepsakes? }`; results only add. New games do not touch Home.

## Save
`localStorage["molly.save.v1"] = { version, love, today, coins, owned, fish, keepsakes, seenMemories, soundOn }`. Write on every change, version it, back up unreadable data, never `clear()`, call `navigator.storage.persist()`.

## Memories
`public/memories/index.json`: `{v, kdf:{PBKDF2, SHA-256, 600000, salt}, manifest:{iv, data}}`; each file `<id>.bin` = 12-byte IV + AES-GCM-256. Entry: `{id, kind, date?, caption, revealOn?}`. The keeper page works fully in the browser: redraws photos on a canvas (drops EXIF and GPS, long edge 2048), encrypts, and downloads the files to upload. Words are trimmed and lower-cased, never stored in the repo; the derived key stays in IndexedDB.

## Tests
Routine; brain sequences (feed during play, double taps); love never drops; today resets at midnight; crypto round trip. E2E at 360x800@3, 390x844@3, 375x548@2: whole-pixel scaling, nothing clipped, no blank boxes on slow loading, hiding the tab never sticks, offline reload, no readable memory in `dist/`.
