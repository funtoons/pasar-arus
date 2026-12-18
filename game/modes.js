// modes.js — the four modes on top of the core duel: Campaign (12 ports),
// Duel Cepat (quick duel vs a chosen AI tier), Teka-Teki Arus (18 puzzles),
// Arus Tanpa Akhir (endless waves, score = ports survived + overflow).

import { RIVALS } from './rivals.js';
import { PUZZLES } from './puzzles.js';
import { makeCard } from './cards.js';
import { newDuel, makeSide } from './duel.js';
import { makeRng } from './rng.js';
import { starterDeck, drawCards } from './deck.js';

export const MODES = [
  { id: 'campaign', name: 'CAMPAIGN', sub: '12 rival ports · draft cards & jimat' },
  { id: 'quick', name: 'DUEL CEPAT', sub: 'one duel vs AI tier 1 / 2 / 3' },
  { id: 'puzzle', name: 'TEKA-TEKI ARUS', sub: '18 puzzles · win in N turns' },
  { id: 'endless', name: 'ARUS TANPA AKHIR', sub: 'endless waves · chase the score' },
];

export function quickDuel(seed, tier) {
  const base = RIVALS[4 + tier * 2];
  const rival = { ...base, port: 0, name: ['Mak Sari', 'Siti Arus', 'Nek Sungai'][tier - 1],
    title: `AI tier ${tier}`, life: 44 + tier * 8, tanggul: 8 + tier * 3, ai: tier, rule: {}, boss: false };
  return newDuel({ seed, rival, mode: 'quick' });
}

export function puzzleDuel(index) {
  const p = PUZZLES[index];
  const rng = makeRng(7000 + index);
  const duel = newDuel({
    seed: 7000 + index, mode: 'puzzle', maxTurns: p.turns,
    rival: { name: `Teka-Teki ${index + 1}`, title: p.name, suit: 'batu', life: p.life, tanggul: p.tanggul, ai: 1, rule: {}, port: 0 },
  });
  duel.wheel = p.wheel;
  duel.capacity = p.capacity;
  duel.player.hand = p.hand.map(([s, v]) => makeCard(s, v));
  duel.player.deck = p.deck.map(([s, v]) => makeCard(s, v)).reverse();
  duel.player.discard = [];
  duel.rival.hand = [makeCard('batu', 5), makeCard('daun', 4), makeCard('arus', 3)];
  duel.puzzle = { index, name: p.name, turns: p.turns };
  duel.message = `Puzzle: break life ${p.life} + tanggul ${p.tanggul} in ${p.turns} turn${p.turns > 1 ? 's' : ''}.`;
  return duel;
}

export function endlessDuel(seed, wave, carry) {
  const base = RIVALS[Math.min(11, wave - 1)];
  const rival = { ...base, port: 0, name: `${base.name} · Gelombang ${wave}`,
    life: base.life + (wave - 1) * 6, tanggul: base.tanggul + Math.floor(wave / 2),
    ai: Math.min(3, 1 + Math.floor(wave / 3)) };
  const duel = newDuel({
    seed, rival, mode: 'endless',
    playerDeck: carry ? carry.deck : undefined,
    charms: carry ? carry.charms : [],
    playerLife: carry ? carry.life : 55, koin: carry ? carry.koin : 0,
  });
  duel.wave = wave;
  return duel;
}

export function endlessScore(wave, totalOverflow) {
  return (wave - 1) * 100 + totalOverflow;
}
