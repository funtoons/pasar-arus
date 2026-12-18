# PASAR ARUS — every card you play turns the river

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/funtoons/pasar-arus/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/funtoons/pasar-arus/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

Entered in make.fun's [best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

A river-market card duel. The current (**roda arus**) doubles one suit and
halves its opposite — and **every card you play turns the wheel toward its
suit**, repricing every card that follows, for you and for the rival who
reads the same water.

## Breadth (all real, all playable)

- **48 named cargo cards** (4 suits × values 1–12), each with a value and a
  timbangan cost; PERAK/EMAS draft tiers make **144 forms**
- **12 rival ports**, each with its own house rule; bosses at ports 6 and 12
  change rules at half life (phase 2)
- **18 jimat pasar** (market charms) drafted 1-of-3 after port wins
- **12 pasar events** with numeric choices between ports
- **4 modes**: Campaign (12 ports, 36 stars), Duel Cepat (AI tier 1/2/3),
  Teka-Teki Arus (**18 puzzles**, solver-verified), Arus Tanpa Akhir (endless)
- 3 AI brains: weighted-random, greedy, and a sequence search that plans
  wheel turns and combos — with a visible **rival intent** telegraph

## How to play

Play any cards whose total ⚖ timbangan fits your boat capacity (9). Suits:
**ARUS** ≋ wave (blue), **BATU** ⬢ hexagon (grey), **DAUN** ❧ leaf (green),
**BARA** ♨ flame (red) — told apart by colour and shape. The wheel's suit is
×2 SEARAH, the opposite ×½ MELAWAN. Same suit 3 in a row = **RANTAI PASAR**
+7; suits in wheel order = **PUTARAN ARUS** +5. Damage breaks the rival's
tanggul (shield) first, overflow hits life. Win by life 0, or hold more
life after 12 turns. The LEDGER ARUS panel shows every point of arithmetic.

Keys: **1–7** select, **Enter** play, **Space** end turn, **H** help,
**M** mute. Mouse works everywhere. Procedural WebAudio sounds, no files,
no network: open `game/index.html` from any static server.

## Layout

`main.ts` hands the game in (copies `game/` + `screenshots/`, writes
`dossier.json` via `vendor/makefun-game.ts`). The game is 27 source files
under `game/`, one job each: `current.js` (wheel), `combo.js`, `ledger.js`
(arithmetic), `duel.js` (state machine), `ai.js` (3 brains + intent),
`cards.js` / `rivals.js` / `charms.js` / `events.js` / `puzzles.js` (data),
`draft.js` / `campaign.js` / `modes.js`, `render-*.js`, `input.js`,
`sound.js`, `anim.js`, `save.js`, and `selftest.js`
(`node game/selftest.js`: AI-vs-AI duels, 18/18 puzzles solvable, boss
phase 2). Deterministic seeded RNG throughout; no `Math.random` in logic.

License: MIT (see `LICENSE`).
