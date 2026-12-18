// selftest.js — automated proof the game works: AI-vs-AI duels finish,
// all 18 puzzles are solvable, boss phase 2 triggers, breadth counts hold.
// Run in a browser console or: node game/selftest.js

import { makeRng } from './rng.js';
import { ALL_CARDS } from './cards.js';
import { RIVALS } from './rivals.js';
import { CHARMS } from './charms.js';
import { EVENTS } from './events.js';
import { PUZZLES } from './puzzles.js';
import { newDuel, playCard, settleTurn } from './duel.js';
import { planTurn } from './ai.js';
import { puzzleDuel } from './modes.js';
import { calcPlay } from './ledger.js';
import { turnWheel } from './current.js';

export function breadthCounts() {
  return {
    cards: ALL_CARDS.length, cardForms: ALL_CARDS.length * 3,
    rivals: RIVALS.length, bosses: RIVALS.filter((r) => r.boss).length,
    charms: CHARMS.length, events: EVENTS.length, puzzles: PUZZLES.length, modes: 4,
  };
}

function playPlanned(duel, sideKey, tier) {
  const plan = planTurn(duel, sideKey, tier, duel.rng);
  const cards = plan.map((i) => duel[sideKey].hand[i]);
  for (const card of cards) {
    const idx = duel[sideKey].hand.indexOf(card);
    if (idx >= 0) playCard(duel, sideKey, idx);
    if (duel.phase === 'won' || duel.phase === 'lost') break;
  }
}

export function aiVsAi(duels = 60) {
  let wins = 0; let finished = 0;
  for (let i = 0; i < duels; i++) {
    const rival = RIVALS[i % RIVALS.length];
    const duel = newDuel({ seed: 1000 + i * 17, rival, mode: 'selftest' });
    let guard = 0;
    while (duel.phase !== 'won' && duel.phase !== 'lost' && guard++ < 40) {
      duel.phase = 'player';
      playPlanned(duel, 'player', 2);
      if (duel.phase === 'won' || duel.phase === 'lost') break;
      duel.phase = 'rival';
      playPlanned(duel, 'rival', rival.ai);
      settleTurn(duel);
    }
    if (duel.phase === 'won' || duel.phase === 'lost') finished++;
    if (duel.phase === 'won') wins++;
  }
  return { duels, finished, playerWins: wins };
}

// Exhaustive puzzle solver: every legal sequence per turn, with draws.
export function puzzleSolvable(index) {
  const start = puzzleDuel(index);
  const seen = new Set();
  function key(s) {
    return [s.turnsLeft, s.wheel, s.life, s.tanggul,
      s.hand.map((c) => c.suit[0] + c.value).sort().join(','),
      s.deck.map((c) => c.suit[0] + c.value).join(','),
      s.chain.slice(-2).join(',')].join('|');
  }
  function search(s) {
    if (s.life <= 0) return true;
    if (s.turnsLeft <= 0) return false;
    const k = key(s);
    if (seen.has(k)) return false;
    seen.add(k);
    // Try every subset order within capacity this turn.
    const orders = [];
    function build(used, spent, seq) {
      orders.push(seq.slice());
      s.hand.forEach((card, i) => {
        if (used.has(i) || spent + card.cost > start.capacity) return;
        used.add(i); seq.push(i);
        build(used, spent + card.cost, seq);
        seq.pop(); used.delete(i);
      });
    }
    build(new Set(), 0, []);
    for (const seq of orders) {
      if (!seq.length) continue;
      const sim = {
        wheel: s.wheel, rules: {}, mode: 'puzzle',
        player: { name: 'Kamu', life: 55, tanggul: 0, hand: s.hand.slice(), chain: s.chain.slice(), charms: [], cardsPlayed: 9 },
        rival: { name: 'Puzzle', life: s.life, tanggul: s.tanggul, hand: [], chain: [], charms: [], cardsPlayed: 0 },
      };
      let wheel = s.wheel;
      const played = new Set(seq);
      for (const i of seq) {
        const card = s.hand[i];
        sim.wheel = wheel;
        const calc = calcPlay(sim, 'player', card);
        sim.rival.tanggul = calc.foeTanggulAfter;
        sim.rival.life = calc.foeLifeAfter;
        sim.player.chain.push(card.suit);
        wheel = turnWheel(wheel, card.suit, {}, []);
        if (sim.rival.life <= 0) return true;
      }
      const hand = s.hand.filter((_, i) => !played.has(i));
      const deck = s.deck.slice();
      while (hand.length < 5 && deck.length) hand.push(deck.pop());
      if (search({ turnsLeft: s.turnsLeft - 1, wheel, life: sim.rival.life,
        tanggul: sim.rival.tanggul, hand, deck, chain: sim.player.chain })) return true;
    }
    return false;
  }
  return search({
    turnsLeft: start.maxTurns, wheel: start.wheel,
    life: start.rival.life, tanggul: start.rival.tanggul,
    hand: start.player.hand.slice(), deck: start.player.deck.slice(), chain: [],
  });
}

export function bossPhaseTriggers() {
  const duel = newDuel({ seed: 42, rival: RIVALS[5], mode: 'selftest' });
  duel.rival.life = Math.floor(RIVALS[5].life / 2) + 1;
  duel.rival.tanggul = 0;
  duel.player.hand = [{ suit: 'bara', value: 12, cost: 7, name: 'Raja Bara', tier: 2 }];
  duel.wheel = 3;
  playCard(duel, 'player', 0);
  return duel.bossPhase2 === true;
}

export function runSelfTests() {
  const counts = breadthCounts();
  const sim = aiVsAi(60);
  const puzzles = PUZZLES.map((_, i) => puzzleSolvable(i));
  const boss = bossPhaseTriggers();
  const ok = counts.cards === 48 && counts.rivals === 12 && counts.charms >= 18
    && counts.events >= 12 && sim.finished === sim.duels
    && puzzles.every(Boolean) && boss;
  return { ok, counts, sim, puzzlesSolved: puzzles.filter(Boolean).length, bossPhase2: boss };
}

if (typeof process !== 'undefined' && process.argv && process.argv[1]
    && process.argv[1].endsWith('selftest.js')) {
  const result = runSelfTests();
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exit(1);
}
