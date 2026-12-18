// current.js — the river wheel (roda arus). The wheel points at one suit:
// that suit is SEARAH (with the current, value x2); the suit opposite it is
// MELAWAN ARUS (against the current, value halved, rounded down). Every card
// played turns the wheel one step toward that card's suit, so playing a
// strong card now reprices every card that follows — for both duelists.

import { SUITS, SUIT_INDEX, oppositeSuit } from './suits.js';

export function doubledSuit(wheel) { return SUITS[wheel].id; }
export function halvedSuit(wheel) { return oppositeSuit(doubledSuit(wheel)); }

export function multiplierFor(wheel, suit, rules = {}) {
  if (rules.batuAlwaysDoubled && suit === 'batu') return 2;
  if (suit === doubledSuit(wheel)) return 2;
  if (suit === halvedSuit(wheel)) return 0.5;
  return 1;
}

export function applyMultiplier(value, mult, rules = {}) {
  if (mult === 2) return value * 2;
  if (mult === 0.5) return rules.halvedRoundsUp ? Math.ceil(value / 2) : Math.floor(value / 2);
  return value;
}

export function multLabel(mult) {
  if (mult === 2) return '×2 SEARAH';
  if (mult === 0.5) return '×½ MELAWAN';
  return '×1';
}

// Turn the wheel toward the played suit: one step along the shortest arc,
// unless a house rule or charm says otherwise. Returns the new wheel index.
export function turnWheel(wheel, playedSuit, rules = {}, charms = []) {
  if (rules.currentLocked) return wheel;
  if (charms.includes('bara-anchored') && playedSuit === 'bara') return wheel;
  const target = SUIT_INDEX[playedSuit];
  const steps = rules.wheelSteps || 1;
  let diff = (target - wheel + 4) % 4;
  if (diff === 0) diff = 1; // already searah: the river still moves on
  const dir = diff <= 2 ? 1 : -1;
  return ((wheel + dir * steps) % 4 + 4) % 4;
}
