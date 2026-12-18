// render-table.js — the duel table: top bar (port/turn/stars/koin/deck),
// rival hand + intent telegraph, the river wheel, ledger, your hand.

import { SUITS, suitMark } from './suits.js';
import { doubledSuit, halvedSuit } from './current.js';
import { handHtml } from './render-cards.js';
import { lifeBarHtml, ledgerHtml, charmChipsHtml } from './render-panels.js';
import { rivalIntent } from './ai.js';
import { charmById } from './charms.js';
import { capacityLeft } from './duel.js';
import { wheelRotation } from './anim.js';

export function wheelHtml(duel) {
  const doubled = doubledSuit(duel.wheel);
  const halved = halvedSuit(duel.wheel);
  const cells = SUITS.map((suit, i) => {
    const cls = suit.id === doubled ? 'searah' : suit.id === halved ? 'melawan' : '';
    const tag = suit.id === doubled ? '×2 SEARAH' : suit.id === halved ? '×½ MELAWAN' : '×1';
    return `<div class="wheel-cell pos-${i} ${cls}" style="--suit:${suit.color};--deep:${suit.deep}">`
      + `${suitMark(suit.id, 30)}<div class="wheel-suit">${suit.name}</div><div class="wheel-tag">${tag}</div></div>`;
  }).join('');
  return `<div class="wheel-wrap"><div class="wheel-title">RODA ARUS — every card turns it</div>`
    + `<div class="wheel" style="--rot:${wheelRotation(duel.wheel)}deg">${cells}`
    + `<div class="wheel-arrow">➤</div><div class="wheel-center">ARUS</div></div></div>`;
}

export function topBarHtml(state) {
  const duel = state.duel;
  const portLabel = duel.mode === 'campaign' ? `PORT ${duel.port}/12`
    : duel.mode === 'puzzle' ? `PUZZLE ${duel.puzzle.index + 1}/18`
    : duel.mode === 'endless' ? `WAVE ${duel.wave}` : 'DUEL CEPAT';
  return `<div class="topbar"><span class="logo">PASAR ARUS</span>`
    + `<span class="top-chip">${portLabel} · ${duel.rival.name}</span>`
    + `<span class="top-chip">TURN ${duel.turn}/${duel.maxTurns}</span>`
    + `<span class="top-chip">★ ${state.displayStars}/36</span>`
    + `<span class="top-chip">🪙 ${duel.player.koin} koin</span>`
    + `<span class="top-chip">deck ${duel.player.deck.length} · discard ${duel.player.discard.length}</span>`
    + `<span class="top-spacer"></span>`
    + `<button class="mini-btn" data-action="help">H help</button>`
    + `<button class="mini-btn" data-action="mute">${state.muted ? '🔇 M' : '🔊 M'}</button>`
    + `<button class="mini-btn" data-action="title">title</button></div>`;
}

export function tableHtml(state) {
  const duel = state.duel;
  const intent = rivalIntent(duel);
  const preview = state.previewCalc;
  const banner = state.banner ? `<div class="combo-banner pop">${state.banner}</div>` : '';
  const message = duel.message ? `<div class="duel-message">${duel.message}</div>` : '';
  return `${topBarHtml(state)}${banner}`
    + `<div class="rival-row">${lifeBarHtml(`${duel.rival.name} · ${duel.rivalDef.title || ''}`, duel.rival, 'rival')}`
    + `<div class="rival-hand"><div class="hand-label">RIVAL HAND</div><div class="hand small-hand">`
    + `${handHtml(duel.rival.hand, { small: true, wheel: duel.wheel, rules: duel.rules })}</div></div>`
    + `<div class="intent-box"><div class="intent-title">👁 RIVAL INTENT</div>`
    + `<div class="intent-text" style="color:${intent ? intent.color : '#fff'}">${intent ? intent.text : '—'}</div>`
    + `<div class="intent-sub">house rule: ${duel.rivalDef.ruleText || 'none'}${duel.bossPhase2 ? ' · PHASE 2 ACTIVE' : ''}</div></div></div>`
    + `<div class="mid-row">${wheelHtml(duel)}<div class="mid-right">${ledgerHtml(duel, preview)}${message}`
    + `<div class="charm-row">${charmChipsHtml(duel.player.charms, charmById)}</div></div></div>`
    + `<div class="player-row">${lifeBarHtml('KAMU · your boat', duel.player, 'player')}`
    + `<div class="player-hand"><div class="hand-label">YOUR HAND — capacity ⚖ ${capacityLeft(duel)}/${duel.capacity} left this turn</div>`
    + `<div class="hand big-hand">${handHtml(duel.player.hand, {
        wheel: duel.wheel, rules: duel.rules, selected: state.selected,
        capacityLeft: capacityLeft(duel), action: 'card', keys: true })}</div></div>`
    + `<div class="turn-box"><button class="big-btn play-btn" data-action="play" ${state.selected === null ? 'disabled' : ''}>▶ PLAY CARD<br><span>Enter</span></button>`
    + `<button class="big-btn end-btn" data-action="end-turn">END TURN ⏭<br><span>rival answers</span></button></div></div>`
    + `<div class="controls-line">Click a card or press 1–${duel.player.hand.length} to select · Enter plays it · every card turns the river wheel · H help · M mute</div>`;
}
