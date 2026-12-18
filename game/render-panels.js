// render-panels.js — life/tanggul bars, the LEDGER ARUS arithmetic panel,
// turn history strip and the breadth-count strip shown on the title.

import { ledgerLine } from './ledger.js';
import { suitById } from './suits.js';

export function lifeBarHtml(label, side, kind) {
  const pct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
  return `<div class="life-panel ${kind}"><div class="life-label">${label}</div>`
    + `<div class="life-big">♥ ${side.life}<span class="life-max">/${side.maxLife}</span></div>`
    + `<div class="life-bar"><div class="life-fill" style="width:${pct}%"></div></div>`
    + `<div class="tanggul">🧱 TANGGUL ${side.tanggul}</div></div>`;
}

export function ledgerHtml(duel, previewCalc) {
  const last = duel.history[duel.history.length - 1];
  let main = '';
  if (previewCalc) {
    main = `<div class="ledger-main preview">▶ ${ledgerLine(previewCalc, duel.rival.name)}</div>`;
  } else if (last) {
    main = `<div class="ledger-main">${last.line}</div>`;
  } else {
    main = '<div class="ledger-main">Play a card: the current doubles one suit, halves its opposite.</div>';
  }
  const hist = duel.history.slice(-3).map((h) => {
    const suit = suitById(h.card.suit);
    return `<div class="hist-row"><span class="hist-turn">T${h.turn}</span>`
      + `<span class="hist-who ${h.actor}">${h.actor === 'player' ? 'YOU' : 'RIVAL'}</span>`
      + `<span class="hist-card" style="color:${suit.color}">${suit.name} ${h.card.value}</span>`
      + `<span class="hist-total">= ${h.total}${h.combo ? ` · ${h.combo}` : ''}</span></div>`;
  }).join('');
  return `<div class="ledger"><div class="ledger-title">LEDGER ARUS — every point accounted</div>${main}`
    + `<div class="history">${hist || '<div class="hist-row">No cards played yet.</div>'}</div></div>`;
}

export function breadthStripHtml(counts) {
  return `<div class="breadth-strip">${counts.cards} named cards (${counts.cardForms} forms) · `
    + `${counts.rivals} rival ports · ${counts.charms} jimat · ${counts.events} pasar events · `
    + `${counts.modes} modes · ${counts.puzzles} puzzles</div>`;
}

export function charmChipsHtml(charms, charmById) {
  if (!charms.length) return '<span class="charm-none">no jimat yet — win a port to draft</span>';
  return charms.map((id) => {
    const c = charmById(id);
    return `<span class="charm-chip" title="${c.text}">${c.icon} ${c.name}</span>`;
  }).join('');
}
