// render-cards.js — drawing one cargo card: big value, suit colour+shape,
// timbangan cost badge, current multiplier badge, tier and special text.

import { suitById, suitMark } from './suits.js';
import { TIER_NAMES, cardSpecial } from './cards.js';
import { multiplierFor, multLabel } from './current.js';
import { dealClass } from './anim.js';

export function cardHtml(card, opts = {}) {
  const suit = suitById(card.suit);
  const mult = opts.wheel !== undefined ? multiplierFor(opts.wheel, card.suit, opts.rules || {}) : null;
  const sp = cardSpecial(card.value);
  const classes = ['card', `suit-${card.suit}`, opts.small ? 'small' : '',
    opts.selected ? 'selected' : '', opts.dim ? 'dim' : '',
    opts.tier ? '' : '', card.tier ? `tier-${card.tier}` : '',
    opts.deal !== undefined ? dealClass(opts.deal) : ''].join(' ');
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  const keyHint = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<div class="${classes}" ${action} style="--suit:${suit.color};--deep:${suit.deep}" title="${card.name}">`
    + `<div class="card-top"><span class="card-value">${card.value}</span>${keyHint}${suitMark(card.suit, opts.small ? 24 : 36)}</div>`
    + `<div class="card-suit">${suit.name}${card.tier ? ` · ${TIER_NAMES[card.tier]}` : ''}</div>`
    + `<div class="card-name">${card.name}</div>`
    + (sp && !opts.small ? `<div class="card-special">${sp.text}</div>` : '')
    + `<div class="card-foot"><span class="cost-badge">⚖ ${card.cost}</span>`
    + (mult !== null ? `<span class="mult-badge m${mult === 2 ? '2' : mult === 0.5 ? 'half' : '1'}">${multLabel(mult)}</span>` : '')
    + `</div></div>`;
}

export function handHtml(hand, opts = {}) {
  return hand.map((card, i) => cardHtml(card, {
    ...opts, index: i, deal: i,
    selected: opts.selected === i,
    dim: opts.capacityLeft !== undefined && card.cost > opts.capacityLeft,
    keyHint: opts.keys ? String(i + 1) : null,
  })).join('');
}
