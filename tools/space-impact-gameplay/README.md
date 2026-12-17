# space-impact-gameplay

Makes a gameplay video of the Space Impact browser build (`public/space-impact/component/`)
from games you play yourself. The recorder logs the per-tick input of every game, and
the game is deterministic, so the render replays exactly what you played. It draws through
the page's own LCD renderer at 5x (each game pixel is 15 px), with no screen-capture blur
and no dropped frames.

The scripts read the game from `public/space-impact/component/index.html`, so they keep
working after the game is rebuilt.

## 1. Record

```sh
node tools/space-impact-gameplay/record.mjs
```

Open http://127.0.0.1:8611/ and play. It is the normal game page with a **REC** box in
the bottom-right corner. Pick levels from the Level menu as you like. Every new game or level
change is a separate game in the recording. Paused time is not recorded. Click **Save recording**
to download `space-impact-recording-<time>.json`, then stop the server with Ctrl+C.

## 2. Pick the segments

```sh
node tools/space-impact-gameplay/scan.mjs ~/Downloads/space-impact-recording-<time>.json
```

For each game it lists the deaths, the boss entries and exits, and the level changes with
their tick numbers (10 ticks per second). It also gives the busiest 50 ticks of each level outside
the boss fights. A second argument changes the window length.

Write the segments to a JSON file, in play order. Each segment is `[game, first tick, last tick]`:

```json
[[0, 226, 275], [0, 800, 855], [1, 1011, 1110], [3, 95, 200]]
```

A boss fight reads well from about 3 s before "boss gone" to about 2 s after it. That includes
the ship flying off at the end of the level.

## 3. Render

```sh
node tools/space-impact-gameplay/render.mjs <recording.json> <segments.json> public/space-impact/videos/gameplay
```

This writes `gameplay.mp4` and `avif/gameplay.avif`, the pair `MediaCarousel` expects. It
uses the site's settings for screen recordings: a muted x264 mp4 at CRF 28, and an AVIF
at CRF 45 and 30 fps. Segments are joined with a short fade. The frame is 1280x740: the 84x48 game
at 15 px per pixel with a 10 px border.

| flag | default | |
| --- | --- | --- |
| `--scale` | `5` | size of the 320x240 panel the game is drawn on. The frame is the game area plus a border of 2 x scale |
| `--frames` | | keep the PNG frames and the lossless master in this folder (the default is a temporary folder, deleted at the end) |

Requirements: Node 22 or later (for the global `WebSocket`), Google Chrome (set `CHROME`
for another path), and `ffmpeg` with libx264 and libsvtav1.

## The recording format

```json
{ "games": [ { "start": { ...game state before its first tick... }, "inputs": [[held, edge], ...] } ] }
```

`held` and `edge` are the button masks passed to `tick()` (U=1, D=2, L=4, R=8, A=16, B=32).
The start state includes the RNG. A recording only replays correctly with the game logic it
was made with. If the logic changes, record again.
