// draft.js — between ports: choose 1 of 3 new cards and 1 of 3 jimat.
// Koin Arus buys a reroll. Your deck visibly grows 20 -> ~32 cards, and a
// drafted card can instead raise an owned card to PERAK then EMAS tier.

import { ALL_CARDS } from './cards.js';
import { CHARMS } from './charms.js';

export function draftCardChoices(rng, port) {
  const pool = ALL_CARDS.filter((c) => c.value >= 3 + Math.floor(port / 3));
  return rng.sample(pool, 3).map((c) => ({ ...c }));
}

export function draftCharmChoices(rng, owned) {
  const pool = CHARMS.filter((c) => !owned.includes(c.id));
  return rng.sample(pool.length ? pool : CHARMS, Math.min(3, pool.length || 3));
}

export const REROLL_COST = 4;

export function applyCardDraft(run, card) {
  run.deck.push({ ...card });
  return run.deck.length;
}

// Raise the strongest owned card that is not yet EMAS.
export function upgradeRandomCard(run, rng) {
  const candidates = run.deck.filter((c) => c.tier < 2);
  if (!candidates.length) return null;
  const card = candidates.sort((a, b) => b.value - a.value)[rng.int(Math.min(3, candidates.length))];
  card.tier++;
  return card;
}
