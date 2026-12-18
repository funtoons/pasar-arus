// combo.js — two ways cards combine across a turn (and across turns):
// RANTAI PASAR (market chain): the same suit played in a row.
// PUTARAN ARUS (current turn): suits following the wheel's order in a row.
// Both pay flat bonus damage, shown in the ledger arithmetic.

import { SUIT_INDEX } from './suits.js';

export function comboFor(chain, suit, charms = [], rules = {}) {
  const chainNeed = charms.includes('short-chain') ? 2 : 3;
  const chainBonus = (rules.comboBonus || 7) + (charms.includes('heavy-chain') ? 4 : 0);
  const turnBonus = 5 + (charms.includes('smooth-turn') ? 3 : 0);
  const last = chain[chain.length - 1];
  const prev = chain[chain.length - 2];

  if (last === suit && prev === suit) {
    return { id: 'rantai', name: 'RANTAI PASAR', bonus: chainBonus, count: chainNeed + 1 };
  }
  if (chainNeed === 2 && last === suit) {
    return { id: 'rantai', name: 'RANTAI PASAR', bonus: chainBonus, count: 2 };
  }
  if (last && prev) {
    const step = (SUIT_INDEX[last] - SUIT_INDEX[prev] + 4) % 4;
    const next = (SUIT_INDEX[suit] - SUIT_INDEX[last] + 4) % 4;
    if (step === 1 && next === 1) {
      return { id: 'putaran', name: 'PUTARAN ARUS', bonus: turnBonus, count: 3 };
    }
  }
  return null;
}

export function chainPreview(chain, suit) {
  let run = 1;
  for (let i = chain.length - 1; i >= 0 && chain[i] === suit; i--) run++;
  return run;
}
