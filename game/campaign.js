// campaign.js — the 12-port river campaign: run state (deck, jimat, koin,
// life bonus), star tracking (max 36) and port progression.

import { makeRng } from './rng.js';
import { starterDeck } from './deck.js';
import { RIVALS } from './rivals.js';
import { EVENTS } from './events.js';
import { totalStars } from './save.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, port: 1, deck: starterDeck(rng), charms: [],
    koin: 6, lifeBonus: 0, cleared: {}, log: [],
  };
}

export function campaignProgress(save) {
  const cleared = Object.keys(save.stars || {}).length;
  return { cleared, stars: totalStars(save), maxStars: RIVALS.length * 3 };
}

export function recordWin(save, port, stars) {
  save.stars[port] = Math.max(save.stars[port] || 0, stars);
  return campaignProgress(save);
}

export function pickEvent(rng, port) {
  return EVENTS[(port * 5 + rng.int(EVENTS.length)) % EVENTS.length];
}

export function applyEventChoice(run, choice) {
  const e = choice.effect || {};
  if (e.koin) run.koin = Math.max(0, run.koin + e.koin);
  if (e.life) run.lifeBonus += e.life;
  return choice.result;
}
