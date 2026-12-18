// deck.js — building, shuffling, drawing and discarding decks.

import { ALL_CARDS, makeCard } from './cards.js';

// A fresh duelist's deck: 20 cards, values spread across all four suits.
export function starterDeck(rng) {
  const picks = [];
  for (const suit of ['arus', 'batu', 'daun', 'bara']) {
    for (const value of [2, 4, 6, 8, 10]) picks.push(makeCard(suit, value));
  }
  return rng.shuffle(picks);
}

// A rival's deck leans into their home suit.
export function rivalDeck(rng, homeSuit, power = 0) {
  const picks = [];
  for (const suit of ['arus', 'batu', 'daun', 'bara']) {
    const values = suit === homeSuit ? [3, 5, 7, 9, 11, 12] : [2, 4, 6, 8];
    for (const value of values) picks.push(makeCard(suit, Math.min(12, value + (power > 6 && value > 8 ? 1 : 0))));
  }
  return rng.shuffle(picks);
}

export function drawCards(side, n, rng) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = rng.shuffle(side.discard);
      side.discard = [];
    }
    const card = side.deck.pop();
    side.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function fullPool() { return ALL_CARDS.map((c) => ({ ...c })); }
