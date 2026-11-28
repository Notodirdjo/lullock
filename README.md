# lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Notodirdjo/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Notodirdjo/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle that dims you to sleep. One slow rotating puzzle: turn the crescent moon home into its socket in the night sky. As the moon turns, the scene gradually dims, the lullaby gradually quiets, and the session closes on a short breathing cue. No score, no timer, no fail state — a calm wind-down for an adult who plays to switch off.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or double-click `game/index.html` — it is plain HTML, CSS and JavaScript with no install, no build step and no network.

## How a session goes

1. **Begin** — the title screen, then a soft music-box lullaby starts.
2. **Turn** — drag the moon (or use ← →). It turns slowly, at its own gentle pace, and settles itself home when it is close.
3. **Dim & quiet** — as the moon nears its socket the dusk veil deepens, the stars come out, the last lit window goes dark, and the lullaby thins to a whisper.
4. **Breathe** — the moon settles with a soft chime, and a glowing circle guides three slow breaths: in for four, hold for two, out for six.
5. **Goodnight** — "Sleep well — the moon is home." Wind down again whenever you like.

## Files

- `game/index.html` — the page; `game/style.css` — the night.
- `game/src/config.js` — every tuning number (turn speed, dimming, breath timings).
- `game/src/audio.js` — the synthesised lullaby, chime and breath tone (WebAudio, no audio files).
- `game/src/sky.js` — the twinkling starfield and the dusk veil.
- `game/src/puzzle.js` — the moon piece: drag, damping, settling.
- `game/src/breath.js` — the closing breathing cue.
- `game/src/main.js` — the session: welcome → playing → breathing → goodnight.
- `main.ts` — hands the app in (copies `game/` + `screenshots/`, writes `dossier.json`).
- `screenshots/` — three real renders: the bright start, the dimmed night, the breathing cue.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bqq5g77j&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
