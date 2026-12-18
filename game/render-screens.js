// render-screens.js — title, campaign map, mode pickers, win (with draft),
// loss, pasar event and help screens.

import { MODES } from './modes.js';
import { RIVALS } from './rivals.js';
import { PUZZLES } from './puzzles.js';
import { cardHtml } from './render-cards.js';
import { breadthStripHtml } from './render-panels.js';
import { breadthCounts } from './selftest.js';
import { suitById, suitMark } from './suits.js';

export function campaignMapHtml(save, compact = false) {
  const cells = RIVALS.map((r) => {
    const stars = (save.stars || {})[r.port] || 0;
    const suit = suitById(r.suit);
    return `<button class="port-cell ${stars ? 'cleared' : ''} ${r.boss ? 'boss' : ''}" data-action="port" data-index="${r.port}" `
      + `style="--suit:${suit.color}" title="${r.ruleText}">`
      + `<div class="port-num">${r.port}${r.boss ? ' 👑' : ''}</div>${suitMark(r.suit, compact ? 22 : 30)}`
      + `<div class="port-name">${r.name}</div><div class="port-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div></button>`;
  }).join('');
  return `<div class="campaign-map ${compact ? 'compact' : ''}">${cells}</div>`;
}

export function titleHtml(state) {
  const modes = MODES.map((m) => `<button class="mode-btn" data-action="mode" data-mode="${m.id}">`
    + `<span class="mode-name">${m.name}</span><span class="mode-sub">${m.sub}</span></button>`).join('');
  return `<div class="screen title-screen">
    <div class="title-lanterns">🏮 🌊 🏮</div>
    <h1 class="game-title">PASAR ARUS</h1>
    <div class="title-sub">Every card you play turns the river. The current doubles one suit and halves its opposite — and the rival reads the same water.</div>
    ${breadthStripHtml(breadthCounts())}
    <div class="mode-row">${modes}</div>
    <div class="title-how"><b>How to play:</b> play cards up to your boat capacity ⚖ — <span class="c-arus">ARUS ≋</span> <span class="c-batu">BATU ⬢</span> <span class="c-daun">DAUN ❧</span> <span class="c-bara">BARA ♨</span>.
    Same suit 3× = <b>RANTAI PASAR</b> bonus · suits in wheel order = <b>PUTARAN ARUS</b>. Break their tanggul, overflow into life. Keys 1–5 + Enter, or click.</div>
    <div class="title-map-label">CAMPAIGN — 12 RIVAL PORTS · ★ ${state.displayStars}/36</div>
    ${campaignMapHtml(state.save, true)}
    <div class="controls-line">Click a mode or a port · H help · M mute · best endless score ${state.save.bestEndless || 0}</div>
  </div>`;
}

export function quickHtml() {
  const tiers = [1, 2, 3].map((t) => `<button class="mode-btn" data-action="quick-tier" data-index="${t}">`
    + `<span class="mode-name">AI TIER ${t}</span><span class="mode-sub">${['weighted-random plays', 'greedy best card', 'searches combos 2 steps deep'][t - 1]}</span></button>`).join('');
  return `<div class="screen"><h2 class="screen-title">DUEL CEPAT</h2><div class="mode-row">${tiers}</div>`
    + `<button class="big-btn" data-action="title">← title</button></div>`;
}

export function puzzlesHtml(state) {
  const cells = PUZZLES.map((p, i) => {
    const done = (state.save.puzzlesDone || []).includes(i);
    return `<button class="puzzle-cell ${done ? 'done' : ''}" data-action="puzzle" data-index="${i}">`
      + `<div class="port-num">${i + 1}${done ? ' ✓' : ''}</div><div class="port-name">${p.name}</div>`
      + `<div class="puzzle-sub">win in ${p.turns} · life ${p.life}+🧱${p.tanggul}</div></button>`;
  }).join('');
  return `<div class="screen"><h2 class="screen-title">TEKA-TEKI ARUS — 18 puzzles</h2>`
    + `<div class="campaign-map">${cells}</div><button class="big-btn" data-action="title">← title</button></div>`;
}

export function winHtml(state) {
  const duel = state.duel;
  const draft = state.draftCards
    ? `<div class="draft-title">DRAFT — choose 1 of 3 cards for your deck (${state.run ? state.run.deck.length : duel.player.deck.length + duel.player.hand.length} cards)</div>`
      + `<div class="draft-row">${state.draftCards.map((c, i) => cardHtml(c, { action: 'draft-card', index: i })).join('')}</div>`
      + `<button class="mini-btn" data-action="reroll">↻ reroll draft (4 koin · you have ${state.run ? state.run.koin : duel.player.koin})</button>`
    : '';
  const charmDraft = state.draftCharms
    ? `<div class="draft-title">…and 1 of 3 JIMAT PASAR</div><div class="draft-row">`
      + state.draftCharms.map((c, i) => `<button class="charm-card" data-action="draft-charm" data-index="${i}">`
        + `<div class="charm-icon">${c.icon}</div><div class="charm-name">${c.name}</div><div class="charm-text">${c.text}</div></button>`).join('')
      + '</div>' : '';
  return `<div class="screen win-screen"><div class="win-burst">🎆 🏮 🎆</div>
    <h2 class="screen-title win-title">MENANG! Port ${duel.port || ''} cleared</h2>
    <div class="win-stars">${'★'.repeat(state.earnedStars || 0)}${'☆'.repeat(3 - (state.earnedStars || 0))}</div>
    <div class="win-stats">Won on turn ${duel.turn}/${duel.maxTurns} · your life ${duel.player.life}/${duel.player.maxLife} · `
    + `combos ${duel.stats.combos} (best +${duel.stats.bestCombo}) · total overflow ${duel.stats.totalOverflow} · 🪙 ${duel.player.koin} koin</div>
    ${draft}${charmDraft}
    ${!state.draftCards && !state.draftCharms ? `<button class="big-btn play-btn" data-action="next">${state.nextLabel || '▶ NEXT'}</button>` : ''}
    <button class="mini-btn" data-action="title">title</button>
    ${duel.mode === 'campaign' ? `<div class="title-map-label">RIVER CAMPAIGN — ★ ${state.displayStars}/36</div>${campaignMapHtml(state.save, true)}` : ''}</div>`;
}

export function lossHtml(state) {
  const duel = state.duel;
  const last = duel.history[duel.history.length - 1];
  return `<div class="screen loss-screen"><div class="win-burst">🌧 ⛵ 🌧</div>
    <h2 class="screen-title loss-title">KALAH — the river takes your cargo</h2>
    <div class="win-stats">${duel.message || `Your life hit 0 on turn ${duel.turn}/${duel.maxTurns}.`}</div>
    ${last ? `<div class="ledger-main loss-ledger">Last blow: ${last.line}</div>` : ''}
    <div class="win-stats">Reached ${duel.mode === 'campaign' ? `port ${duel.port}/12` : duel.mode} · ★ ${state.displayStars}/36 · `
    + `combos ${duel.stats.combos} · total overflow dealt ${duel.stats.totalOverflow} · rival life left ${duel.rival.life}</div>
    <div class="mode-row"><button class="big-btn play-btn" data-action="retry">↻ COBA LAGI (retry)</button>`
    + `<button class="big-btn" data-action="title">title</button></div>`
    + `${duel.mode === 'campaign' ? `<div class="title-map-label">RIVER CAMPAIGN — ★ ${state.displayStars}/36 · next: port ${duel.port} ${duel.rival.name}</div>${campaignMapHtml(state.save, true)}` : ''}</div>`;
}

export function eventHtml(state) {
  const ev = state.event;
  return `<div class="screen"><h2 class="screen-title">🏮 ${ev.name}</h2><div class="title-sub">${ev.text}</div>`
    + `<div class="mode-row">${ev.choices.map((c, i) => `<button class="mode-btn" data-action="event-choice" data-index="${i}">`
      + `<span class="mode-name">${c.label}</span></button>`).join('')}</div>`
    + `<div class="win-stats">🪙 ${state.run.koin} koin · deck ${state.run.deck.length} cards · jimat ${state.run.charms.length}</div></div>`;
}

export function helpHtml() {
  return `<div class="help-overlay"><div class="help-box"><h2>How PASAR ARUS works</h2>
    <p><b>Goal:</b> break the rival's tanggul (shield), overflow into their life, reach 0 — or hold more life after 12 turns.</p>
    <p><b>The wheel:</b> RODA ARUS doubles one suit (×2 SEARAH) and halves the opposite (×½ MELAWAN). <b>Every card played turns the wheel toward its suit</b> — yours and the rival's. Playing a ×2 card now may hand the rival a ×2 next.</p>
    <p><b>Capacity:</b> each turn play any cards whose total ⚖ timbangan fits your boat. Card value = damage, ⚖ = weight.</p>
    <p><b>Combos:</b> same suit 3 in a row = RANTAI PASAR +7 · suits following wheel order = PUTARAN ARUS +5.</p>
    <p><b>Intent:</b> 👁 shows the rival's likely next suit and value range. Counter it by turning the wheel away.</p>
    <p><b>Specials:</b> value 1 draws a card · value 6 earns +3 koin · value 12 raises your tanggul +4. Draft PERAK/EMAS tiers add +2/+4.</p>
    <p><b>Keys:</b> 1–7 select · Enter play · Space end turn · H help · M mute. Mouse works everywhere.</p>
    <button class="big-btn play-btn" data-action="close-help">▶ back to the river</button></div></div>`;
}
