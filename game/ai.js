// ai.js — three rival brains, genuinely different logic, plus the intent
// telegraph: the rival's likely next card (suit + value range) is shown so
// you can read the water and counter it.
//  tier 1: weighted-random plays   tier 2: greedy best card each step
//  tier 3: searches full play sequences (wheel turns + combos) 2 steps deep

import { calcPlay } from './ledger.js';
import { turnWheel } from './current.js';
import { suitById } from './suits.js';

function simState(duel, sideKey) {
  const side = duel[sideKey];
  const foe = duel[sideKey === 'player' ? 'rival' : 'player'];
  return {
    wheel: duel.wheel, rules: duel.rules, mode: duel.mode,
    [sideKey]: { ...side, hand: side.hand.slice(), chain: side.chain.slice(), charms: side.charms || [] },
    [sideKey === 'player' ? 'rival' : 'player']: { ...foe, hand: [], chain: foe.chain.slice(), charms: foe.charms || [] },
  };
}

function simPlay(sim, sideKey, idx) {
  const side = sim[sideKey];
  const foe = sim[sideKey === 'player' ? 'rival' : 'player'];
  const card = side.hand[idx];
  const calc = calcPlay(sim, sideKey, card);
  side.hand.splice(idx, 1);
  side.chain.push(card.suit);
  side.cardsPlayed++;
  foe.tanggul = calc.foeTanggulAfter;
  foe.life = calc.foeLifeAfter;
  sim.wheel = turnWheel(sim.wheel, card.suit, sim.rules, side.charms || []);
  return calc;
}

// Score a finished sequence: damage dealt, tanggul broken, wheel left
// pointing away from the foe's strongest suit (tier 3 cares about this).
function sequenceScore(duel, sideKey, totalDamage, sim, deep) {
  let score = totalDamage;
  const foe = duel[sideKey === 'player' ? 'rival' : 'player'];
  if (sim[sideKey === 'player' ? 'rival' : 'player'].life <= 0) score += 500;
  if (deep && foe.hand.length) {
    const foeBest = Math.max(...foe.hand.map((c) => c.value));
    const foeSuit = foe.hand.find((c) => c.value === foeBest).suit;
    const doubled = ['arus', 'batu', 'daun', 'bara'][sim.wheel];
    if (doubled === foeSuit) score -= foeBest; // don't hand them a ×2
    if (['arus', 'batu', 'daun', 'bara'][(sim.wheel + 2) % 4] === foeSuit) score += Math.floor(foeBest / 2);
  }
  return score;
}

function searchSequences(duel, sideKey, capacity) {
  let best = { seq: [], score: -Infinity };
  const hand = duel[sideKey].hand;
  function walk(sim, used, spent, seq, damage) {
    const score = sequenceScore(duel, sideKey, damage, sim, true);
    if (seq.length && score > best.score) best = { seq: seq.slice(), score };
    for (let i = 0; i < hand.length; i++) {
      if (used.has(i) || spent + hand[i].cost > capacity) continue;
      const next = JSON.parse(JSON.stringify(sim));
      next.rules = sim.rules;
      const idxInSim = next[sideKey].hand.findIndex(
        (c) => c.suit === hand[i].suit && c.value === hand[i].value && c.tier === hand[i].tier);
      if (idxInSim < 0) continue;
      const calc = simPlay(next, sideKey, idxInSim);
      used.add(i); seq.push(i);
      walk(next, used, spent + hand[i].cost, seq, damage + calc.total);
      seq.pop(); used.delete(i);
    }
  }
  walk(simState(duel, sideKey), new Set(), 0, [], 0);
  return best.seq;
}

export function planTurn(duel, sideKey, tier, rng) {
  const side = duel[sideKey];
  const capacity = duel.capacity;
  if (tier >= 3) return searchSequences(duel, sideKey, capacity);
  const sim = simState(duel, sideKey);
  const seq = [];
  let spent = 0;
  const used = new Set();
  while (true) {
    const options = [];
    side.hand.forEach((card, i) => {
      if (used.has(i) || spent + card.cost > capacity) return;
      const idxInSim = sim[sideKey].hand.findIndex(
        (c) => c.suit === card.suit && c.value === card.value && c.tier === card.tier);
      if (idxInSim < 0) return;
      options.push({ i, idxInSim, total: calcPlay(sim, sideKey, sim[sideKey].hand[idxInSim]).total });
    });
    if (!options.length) break;
    let chosen;
    if (tier === 2) {
      chosen = options.sort((a, b) => b.total - a.total)[0];
    } else {
      const weights = options.map((o) => o.total + 4);
      let roll = rng.next() * weights.reduce((a, b) => a + b, 0);
      chosen = options[0];
      for (let k = 0; k < options.length; k++) { roll -= weights[k]; if (roll <= 0) { chosen = options[k]; break; } }
      if (seq.length && rng.next() < 0.3) break; // tier 1 sometimes stops early
    }
    simPlay(sim, sideKey, chosen.idxInSim);
    used.add(chosen.i); seq.push(chosen.i); spent += side.hand[chosen.i].cost;
    if (sim[sideKey === 'player' ? 'rival' : 'player'].life <= 0) break;
  }
  return seq;
}

// The telegraph: rival's strongest card under the current wheel.
export function rivalIntent(duel) {
  if (!duel.rival.hand.length) return null;
  let best = null;
  for (const card of duel.rival.hand) {
    const calc = calcPlay(duel, 'rival', card);
    if (!best || calc.total > best.calc.total) best = { card, calc };
  }
  const suit = suitById(best.card.suit);
  return {
    suit: best.card.suit, suitName: suit.name, color: suit.color,
    lo: Math.floor(best.card.value / 2), hi: best.card.value * 2,
    text: `NIAT RIVAL: ${suit.name} ${Math.floor(best.card.value / 2)}–${best.card.value * 2} next`,
  };
}
