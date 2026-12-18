// ledger.js — the arithmetic of one played card, computed honestly and
// formatted for the LEDGER ARUS panel: base value, current multiplier,
// combo bonus, charm bonus, tanggul absorption and overflow into life.

import { multiplierFor, applyMultiplier, multLabel } from './current.js';
import { comboFor } from './combo.js';
import { TIER_BONUS, cardSpecial } from './cards.js';
import { suitById } from './suits.js';

export function charmBonusFor(duel, side, card, mult) {
  const charms = side.charms || [];
  let bonus = 0; const parts = [];
  const add = (n, why) => { bonus += n; parts.push(`${why} +${n}`); };
  if (charms.includes('golden-scale')) add(2, 'Timbangan Emas');
  if (charms.includes('searah-plus') && mult === 2) add(2, 'Layar Searah');
  if (charms.includes('melawan-shield') && mult === 0.5) add(1, 'Dayung Melawan');
  if (charms.includes('royal-cargo') && card.value === 12) add(4, 'Muatan Raja');
  if (charms.includes('cheap-cargo') && card.cost <= 2) add(2, 'Muatan Ringan');
  if (charms.includes('heavy-cargo') && card.cost >= 5) add(3, 'Muatan Berat');
  if (charms.includes('first-strike') && side.cardsPlayed === 0) add(5, 'Sapa Pertama');
  if (charms.includes('last-stand') && side.life <= 15) add(4, 'Nekat Terakhir');
  return { bonus, parts };
}

// Pure preview: what would this card do right now? Used for the selected-card
// preview, the AI, the puzzle solver and the real play (one source of truth).
export function calcPlay(duel, sideKey, card) {
  const side = duel[sideKey];
  const foe = duel[sideKey === 'player' ? 'rival' : 'player'];
  const rules = { ...duel.rules };
  if ((side.charms || []).includes('melawan-shield')) rules.halvedRoundsUp = true;
  const mult = multiplierFor(duel.wheel, card.suit, rules);
  const afterMult = applyMultiplier(card.value, mult, rules);
  const tierBonus = TIER_BONUS[card.tier || 0];
  const combo = comboFor(side.chain, card.suit, side.charms || [], duel.rules);
  const charm = charmBonusFor(duel, side, card, mult);
  let total = afterMult + tierBonus + (combo ? combo.bonus : 0) + charm.bonus;
  let overflowBonus = 0;
  if ((side.charms || []).includes('overflow-bonus') && total > foe.tanggul) {
    overflowBonus = 3; total += 3;
  }
  const absorbed = Math.min(foe.tanggul, total);
  const overflow = total - absorbed;
  return {
    card, mult, afterMult, tierBonus, combo, charmBonus: charm.bonus,
    charmParts: charm.parts, overflowBonus, total, absorbed, overflow,
    foeLifeAfter: Math.max(0, foe.life - overflow),
    foeTanggulAfter: foe.tanggul - absorbed,
  };
}

export function ledgerLine(calc, foeName) {
  const c = calc.card;
  const suit = suitById(c.suit).name;
  let line = `${suit} ${c.value} ${multLabel(calc.mult)} = ${calc.afterMult}`;
  if (calc.tierBonus) line += `, +tier ${calc.tierBonus}`;
  if (calc.combo) line += `, + ${calc.combo.name} ${calc.combo.bonus}`;
  if (calc.charmBonus) line += `, + jimat ${calc.charmBonus}`;
  if (calc.overflowBonus) line += `, + banjir ${calc.overflowBonus}`;
  line += ` = ${calc.total}`;
  if (calc.absorbed > 0 && calc.overflow > 0) {
    line += ` → tanggul ${foeName} jebol, overflow ${calc.overflow}, life → ${calc.foeLifeAfter}`;
  } else if (calc.overflow > 0) {
    line += ` → life ${foeName} → ${calc.foeLifeAfter}`;
  } else {
    line += ` → tanggul ${foeName} tersisa ${calc.foeTanggulAfter}`;
  }
  return line;
}

export function specialText(card) {
  const sp = cardSpecial(card.value);
  return sp ? sp.text : '';
}
