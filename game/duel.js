// duel.js — the duel state machine. A turn: play any number of cards whose
// total timbangan fits your boat capacity; each card turns the wheel, then
// the rival answers reading the same water. 12 turns; break their life to
// zero, or hold more life when the river runs out.

import { makeRng } from './rng.js';
import { starterDeck, rivalDeck, drawCards } from './deck.js';
import { calcPlay, ledgerLine } from './ledger.js';
import { turnWheel } from './current.js';
import { cardSpecial } from './cards.js';

export function makeSide(name, life, tanggul, deck, charms = []) {
  return {
    name, life, maxLife: life, tanggul, deck, hand: [], discard: [],
    chain: [], koin: 0, charms, cardsPlayed: 0,
  };
}

export function newDuel(opts) {
  const rng = makeRng(opts.seed);
  const rules = { ...(opts.rival.rule || {}) };
  const handSize = (rules.handSize || 5) + ((opts.charms || []).includes('big-hand') ? 1 : 0);
  const player = makeSide('Kamu', opts.playerLife || 55,
    ((opts.charms || []).includes('deep-tanggul') ? 8 : 0) + (opts.playerTanggul || 10),
    opts.playerDeck ? rng.shuffle(opts.playerDeck.map((c) => ({ ...c }))) : starterDeck(rng),
    opts.charms || []);
  const rival = makeSide(opts.rival.name, opts.rival.life, opts.rival.tanggul,
    rivalDeck(rng, opts.rival.suit, opts.rival.port || 0), []);
  player.koin = opts.koin || 0;
  if (rules.startKoin) player.koin += rules.startKoin;
  const duel = {
    rng, rules, rivalDef: opts.rival, wheel: rng.int(4), turn: 1,
    maxTurns: opts.maxTurns || 12, handSize,
    capacity: 9 + (rules.capacityDelta || 0) + ((opts.charms || []).includes('wide-boat') ? 2 : 0),
    spent: 0, player, rival, phase: 'player', history: [], lastCalc: null,
    lastActor: null, bossPhase2: false, mode: opts.mode || 'campaign',
    port: opts.rival.port || 0, stars: opts.stars || 0,
    stats: { bestCombo: 0, totalOverflow: 0, combos: 0 },
    message: '',
  };
  drawCards(player, handSize + ((opts.charms || []).includes('river-memory') ? 2 : 0), rng);
  drawCards(rival, handSize, rng);
  return duel;
}

export function capacityLeft(duel) { return duel.capacity - duel.spent; }

export function canPlay(duel, sideKey, card) {
  if (duel.phase !== sideKey) return false;
  if (sideKey === 'player' && card.cost > capacityLeft(duel)) return false;
  return true;
}

// Play hand[handIndex] for a side. Returns the calc, or null if illegal.
export function playCard(duel, sideKey, handIndex) {
  const side = duel[sideKey];
  const foeKey = sideKey === 'player' ? 'rival' : 'player';
  const foe = duel[foeKey];
  const card = side.hand[handIndex];
  if (!card || duel.phase === 'won' || duel.phase === 'lost') return null;
  if (sideKey === 'player' && card.cost > capacityLeft(duel)) return null;

  const calc = calcPlay(duel, sideKey, card);
  side.hand.splice(handIndex, 1);
  side.discard.push(card);
  side.chain.push(card.suit);
  side.cardsPlayed++;
  if (sideKey === 'player') duel.spent += card.cost;

  foe.tanggul = calc.foeTanggulAfter;
  foe.life = calc.foeLifeAfter;
  if (calc.combo) {
    duel.stats.combos++;
    duel.stats.bestCombo = Math.max(duel.stats.bestCombo, calc.combo.bonus);
  }
  if (sideKey === 'player') duel.stats.totalOverflow += calc.overflow;

  // Koin: 1 per card sold at market, +3 for value-6 cargo, +1 with magnet.
  side.koin += 1 + ((side.charms || []).includes('koin-magnet') ? 1 : 0);
  const sp = cardSpecial(card.value);
  if (sp && sp.id === 'koin') side.koin += 3;
  if (sp && sp.id === 'tanggul') side.tanggul += 4;
  if (sp && sp.id === 'draw') drawCards(side, 1, duel.rng);

  duel.wheel = turnWheel(duel.wheel, card.suit, duel.rules, side.charms || []);
  duel.lastCalc = calc;
  duel.lastActor = sideKey;
  duel.history.push({
    turn: duel.turn, actor: sideKey, card: { ...card },
    total: calc.total, line: ledgerLine(calc, foe.name),
    combo: calc.combo ? calc.combo.name : null,
  });

  // Boss phase 2 at half life.
  const def = duel.rivalDef;
  if (def && def.boss && !duel.bossPhase2 && duel.rival.life <= Math.floor(def.life / 2) && duel.rival.life > 0) {
    duel.bossPhase2 = true;
    duel.rules = { ...duel.rules, ...def.phase2 };
    if (def.phase2.capacityDelta) duel.capacity += def.phase2.capacityDelta;
    duel.message = `${def.name} — ${def.phase2Text}`;
  }

  if (duel.rival.life <= 0) duel.phase = 'won';
  else if (duel.player.life <= 0) duel.phase = 'lost';
  return calc;
}

export function startPlayerTurn(duel) {
  duel.spent = 0;
  duel.phase = 'player';
  drawCards(duel.player, Math.max(0, duel.handSize - duel.player.hand.length), duel.rng);
  drawCards(duel.rival, Math.max(0, duel.handSize - duel.rival.hand.length), duel.rng);
}

// After the rival has answered: advance the turn or settle the duel.
export function settleTurn(duel) {
  if (duel.phase === 'won' || duel.phase === 'lost') return duel.phase;
  if (duel.turn >= duel.maxTurns) {
    duel.phase = duel.player.life > duel.rival.life ? 'won' : 'lost';
    duel.message = duel.phase === 'won'
      ? 'The river ran out — you hold more life.'
      : 'The river ran out — the rival holds more life.';
    return duel.phase;
  }
  duel.turn++;
  startPlayerTurn(duel);
  return duel.phase;
}

export function starsForWin(duel) {
  let stars = 1;
  if (duel.player.life >= duel.player.maxLife * 0.5) stars++;
  if (duel.turn <= 8) stars++;
  return stars;
}
