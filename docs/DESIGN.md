# Molly: design

## Molly
A small orange tabby kitten, lots of stripes. The game is where she lives on, so her girlfriend-owner can visit whenever she misses her. The main theme is **caring for her**.

## Promises
1. **Love only grows.** Nothing drains while you are away.
2. Molly is never hungry, sick, hurt or gone. She is always home when the game opens.
3. Food and love are free. Coins only buy extras.
4. Art and sound are human-made.
5. Private memories stay private.

## Home (`molly-screens.png`)
Title and help button, love hearts, the two-room house (`data/house.json`), one caption, four cat-ear buttons (Feed, Play, Walk, Book), today's care.

| Tap | Does |
|---|---|
| Molly | pet: purr, hearts |
| Food button or bowls | food panel |
| Play button | orange ball: drag and flick, she trots after it |
| Walk button or door | town |
| Book button or bookshelf | memory book |
| TV | time machine (later; until then the screen flickers) |

While petting or feeding, the camera moves in 2x.

## Caring
- **Feed:** drumstick, roast, meat, egg (and fish she has caught). She goes to the bowls and sits to eat.
- **Love:** feed +3, play +2, walk +3, pet +1 (up to 10 a day). 20 points is one level; hearts show progress to the next. A level brings something small: a new habit, a toy, a note from him (`content/unlocks.json`).
- **Today:** fed, played, cuddled light up when done. They reset at midnight; leaving them unlit means nothing.

## Her day (real clock)
06-09 by the bowls, 09-12 on the armchair by the TV, 12-15 bed, 15-18 playing, 18-21 by the bowls, 21-06 asleep in bed. She changes rooms by the stairs and door. About every 30 seconds: a blink, a meow, a stroll.

## Outings
Each has a home button, no timer and no failing.
- **Town walk:** hold left or right. Find keepsakes and coins, meet the gray and white strays.
- **Shop:** a shop front on the walk sells toys, cushions and things for the house, for coins only.
- **Fishing** (later): sit by the water, tap as a fish passes; it goes to her food panel.

## Time machine (later)
The TV. Pick a date from the memory book; the screen turns to static and you see the two of them as chibi characters with Molly, beside that day's real photo. First stop: the date on her photo. Needs chibi art made by a person.

## Memory book
Secret words once, then pages with photos, captions and surprise dates. New photos are added from a phone with the hidden **keeper** page (`/keeper.html`).

## Later
Sakura tree outing and website, app, widget.

## Look
One art pixel size; nothing resized. Background `#3d1e36`, text cream `#ffe4c1`. Titles in Fibberish, text in m3x6. Buttons from CatUIFree, house from Penzilla, Molly from FOTOPIXY.
