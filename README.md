# Lullock — the bedtime puzzle that dims you to sleep

[![bounty](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Djebrix/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Djebrix/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original bedtime puzzle game that runs offline in a desktop browser from static files. One slow rotating puzzle: turn the moonlit mandala ring gently — drag, or ← → keys — to guide eight drifting stars into their home slots. As each star settles, the night deepens and the soft generated tone quiets. When the last star is home, a short breathing cue (4 s in, 6 s out, 3 breaths) closes the session with a quiet "good night".

No score, no timer, no fail state, no fast action — the whole point is a calm wind down for an adult who plays to switch off.

## Play

- **Drag** — turn the ring slowly, in a circle around the moon
- **← → keys** — turn the ring gently, left or right
- **Settle a star** — guide it close to its hollow home marker; it locks in with a soft glow and a quiet chime
- **Finish** — when all eight stars are home, breathe with the slow circle, then sleep

## Depth

- **One puzzle, one pace**: the stars drift on their own, barely moving, so settling one is a matter of patience, not reflexes
- **The night deepens as you play**: the dimming and the quieting are tied to how many stars are home, easing in small smooth steps — never a sudden jump in light or volume
- **Original art and sound, drawn and synthesised in code**: a gradient dusk sky, a field of faint stars, a cratered moon, a petalled mandala ring, and a low WebAudio pad with a slow shimmer — no audio files, no images, no network

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network requests, no libraries — plain ES modules under `game/src/`, one file per job (`rng.js`, `puzzle.js`, `dimming.js`, `sound.js`, `breathing.js`, `render.js`, `input.js`, `shots.js`, `main.js`). Sounds are synthesised with WebAudio.

## Screenshots

`?shot=start` / `?shot=play` / `?shot=end` (with `&seed=1`) render deterministic frozen tableaus for the screenshots in `screenshots/`: the bright opening, the dimmed mid-session, and the closing breathing cue.

## License

MIT — see [LICENSE](LICENSE).
