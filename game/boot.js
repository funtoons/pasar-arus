// boot.js — game state machine and wiring: title -> modes -> duel -> draft
// -> event -> next port. Deterministic screenshot states via URL hash
// (#cover #title-shot #win #loss) are real engine states, scripted by seed.

import { makeRng, seedFromText } from './rng.js';
import { makeCard } from './cards.js';
import { RIVALS, rivalAtPort } from './rivals.js';
import { newDuel, playCard, settleTurn, starsForWin, capacityLeft } from './duel.js';
import { planTurn } from './ai.js';
import { calcPlay } from './ledger.js';
import { draftCardChoices, draftCharmChoices, applyCardDraft, upgradeRandomCard, REROLL_COST } from './draft.js';
import { newRun, recordWin, pickEvent, applyEventChoice } from './campaign.js';
import { quickDuel, puzzleDuel, endlessDuel, endlessScore } from './modes.js';
import { loadSave, storeSave, totalStars } from './save.js';
import { tableHtml } from './render-table.js';
import { titleHtml, quickHtml, puzzlesHtml, winHtml, lossHtml, eventHtml, helpHtml } from './render-screens.js';
import { bindInput } from './input.js';
import { sfx, setMuted } from './sound.js';
import { runSelfTests } from './selftest.js';

const root = document.getElementById('app');
const save = loadSave();
let seedCounter = 20261218;
const state = {
  screen: 'title', duel: null, run: null, selected: 0, previewCalc: null,
  banner: '', draftCards: null, draftCharms: null, event: null,
  earnedStars: 0, nextLabel: '', muted: !!save.muted, helpOpen: false,
  save, displayStars: totalStars(save), endlessWave: 1, quickTier: 2,
};
setMuted(state.muted);

function nextSeed() { seedCounter += 7919; return seedCounter; }

function render() {
  state.displayStars = state.displayStarsOverride ?? totalStars(save);
  if (state.screen === 'duel' && state.duel) {
    const card = state.duel.player.hand[state.selected];
    state.previewCalc = (card && state.duel.phase === 'player')
      ? calcPlay(state.duel, 'player', card) : null;
    root.innerHTML = tableHtml(state);
  } else if (state.screen === 'title') root.innerHTML = titleHtml(state);
  else if (state.screen === 'quick') root.innerHTML = quickHtml();
  else if (state.screen === 'puzzles') root.innerHTML = puzzlesHtml(state);
  else if (state.screen === 'win') root.innerHTML = winHtml(state);
  else if (state.screen === 'loss') root.innerHTML = lossHtml(state);
  else if (state.screen === 'event') root.innerHTML = eventHtml(state);
  if (state.helpOpen) root.innerHTML += helpHtml();
}

function startDuel(duel) {
  state.duel = duel;
  state.selected = 0;
  state.banner = '';
  state.draftCards = null;
  state.draftCharms = null;
  state.screen = 'duel';
  render();
}

function startCampaign(port) {
  if (!state.run) state.run = newRun(nextSeed());
  state.run.port = port;
  const rival = rivalAtPort(port);
  startDuel(newDuel({
    seed: nextSeed(), rival, mode: 'campaign',
    playerDeck: state.run.deck, charms: state.run.charms,
    playerLife: 55 + state.run.lifeBonus, koin: state.run.koin,
  }));
}

function duelEnded() {
  const duel = state.duel;
  if (duel.phase === 'won') {
    sfx.win();
    state.earnedStars = starsForWin(duel);
    if (duel.mode === 'campaign') {
      recordWin(save, duel.port, state.earnedStars);
      state.run.koin = duel.player.koin;
      state.run.lifeBonus = 0;
      if (duel.port >= 12) {
        state.nextLabel = '🏆 CAMPAIGN COMPLETE — title';
      } else {
        const rng = makeRng(nextSeed());
        state.draftCards = draftCardChoices(rng, duel.port);
      }
    } else if (duel.mode === 'puzzle') {
      if (!save.puzzlesDone.includes(duel.puzzle.index)) save.puzzlesDone.push(duel.puzzle.index);
      state.nextLabel = duel.puzzle.index < 17 ? '▶ NEXT PUZZLE' : '🏆 ALL 18 PUZZLES — title';
    } else if (duel.mode === 'endless') {
      const score = endlessScore(state.endlessWave + 1, duel.stats.totalOverflow);
      save.bestEndless = Math.max(save.bestEndless || 0, score);
      state.nextLabel = `▶ WAVE ${state.endlessWave + 1} (score ${score})`;
    } else state.nextLabel = '▶ REMATCH';
    storeSave(save);
    state.screen = 'win';
  } else if (duel.phase === 'lost') {
    sfx.lose();
    if (duel.mode === 'endless') {
      const score = endlessScore(state.endlessWave, duel.stats.totalOverflow);
      save.bestEndless = Math.max(save.bestEndless || 0, score);
      storeSave(save);
    }
    state.screen = 'loss';
  }
  render();
}

function afterPlay(calc) {
  if (calc && calc.combo) {
    state.banner = `${calc.combo.name} +${calc.combo.bonus}!`;
    sfx.combo();
    setTimeout(() => { state.banner = ''; if (state.screen === 'duel') render(); }, 1600);
  } else if (calc && calc.overflow > 0 && calc.absorbed > 0) sfx.breakTanggul();
  else sfx.card();
  sfx.wheel();
}

function playSelected() {
  const duel = state.duel;
  if (!duel || duel.phase !== 'player') return;
  const card = duel.player.hand[state.selected];
  if (!card || card.cost > capacityLeft(duel)) { state.banner = '⚖ not enough capacity!'; render(); return; }
  const calc = playCard(duel, 'player', state.selected);
  afterPlay(calc);
  state.selected = Math.min(state.selected, Math.max(0, duel.player.hand.length - 1));
  if (duel.phase === 'won' || duel.phase === 'lost') { duelEnded(); return; }
  render();
}

function endTurn() {
  const duel = state.duel;
  if (!duel || duel.phase !== 'player') return;
  if (duel.mode === 'puzzle') {
    if (duel.turn >= duel.maxTurns) {
      duel.phase = 'lost';
      duel.message = `Out of turns — rival still holds life ${duel.rival.life} + tanggul ${duel.rival.tanggul}.`;
      duelEnded(); return;
    }
    duel.turn++;
    duel.spent = 0;
    while (duel.player.hand.length < 5 && duel.player.deck.length) {
      duel.player.hand.push(duel.player.deck.pop());
    }
    state.selected = 0;
    render();
    return;
  }
  duel.phase = 'rival';
  state.banner = `${duel.rival.name} reads the water…`;
  render();
  const plan = planTurn(duel, 'rival', duel.rivalDef.ai || 2, duel.rng);
  const cards = plan.map((i) => duel.rival.hand[i]).filter(Boolean);
  let step = 0;
  const tick = () => {
    if (step < cards.length && duel.phase !== 'won' && duel.phase !== 'lost') {
      const idx = duel.rival.hand.indexOf(cards[step++]);
      if (idx >= 0) afterPlay(playCard(duel, 'rival', idx));
      render();
      setTimeout(tick, 620);
      return;
    }
    state.banner = '';
    if (duel.phase === 'won' || duel.phase === 'lost') { duelEnded(); return; }
    settleTurn(duel);
    state.selected = 0;
    if (duel.phase === 'won' || duel.phase === 'lost') { duelEnded(); return; }
    render();
  };
  setTimeout(tick, 500);
}

function nextAfterWin() {
  const duel = state.duel;
  if (duel.mode === 'campaign') {
    if (duel.port >= 12) { state.run = null; state.screen = 'title'; render(); return; }
    if (duel.port % 2 === 0) {
      state.event = pickEvent(makeRng(nextSeed()), duel.port);
      state.screen = 'event'; render(); return;
    }
    startCampaign(duel.port + 1);
  } else if (duel.mode === 'puzzle') {
    if (duel.puzzle.index >= 17) { state.screen = 'title'; render(); return; }
    startDuel(puzzleDuel(duel.puzzle.index + 1));
  } else if (duel.mode === 'endless') {
    state.endlessWave++;
    const carry = {
      deck: [...duel.player.deck, ...duel.player.hand, ...duel.player.discard],
      charms: duel.player.charms, koin: duel.player.koin,
      life: Math.min(duel.player.maxLife, duel.player.life + 12),
    };
    startDuel(endlessDuel(nextSeed(), state.endlessWave, carry));
  } else startDuel(quickDuel(nextSeed(), state.quickTier));
}

function handle(action, data) {
  const duel = state.duel;
  switch (action) {
    case 'title': state.screen = 'title'; state.helpOpen = false; render(); break;
    case 'help': state.helpOpen = true; render(); break;
    case 'close-help': state.helpOpen = false; render(); break;
    case 'mute':
      state.muted = !state.muted; save.muted = state.muted; setMuted(state.muted); storeSave(save); render(); break;
    case 'mode':
      sfx.click();
      if (data.mode === 'campaign') {
        const cleared = Object.keys(save.stars || {}).length;
        startCampaign(Math.min(12, cleared + 1));
      } else if (data.mode === 'quick') { state.screen = 'quick'; render(); }
      else if (data.mode === 'puzzle') { state.screen = 'puzzles'; render(); }
      else if (data.mode === 'endless') { state.endlessWave = 1; startDuel(endlessDuel(nextSeed(), 1, null)); }
      break;
    case 'port': state.run = newRun(nextSeed()); startCampaign(Number(data.index)); break;
    case 'quick-tier': state.quickTier = Number(data.index); startDuel(quickDuel(nextSeed(), state.quickTier)); break;
    case 'puzzle': startDuel(puzzleDuel(Number(data.index))); break;
    case 'card': {
      const idx = Number(data.index);
      if (state.selected === idx && duel && duel.phase === 'player') playSelected();
      else { state.selected = idx; sfx.click(); render(); }
      break;
    }
    case 'key-select':
      if (duel && Number(data.index) < duel.player.hand.length) { state.selected = Number(data.index); render(); }
      break;
    case 'play': if (state.screen === 'duel') playSelected(); break;
    case 'end-turn': if (state.screen === 'duel') endTurn(); break;
    case 'draft-card': {
      const card = state.draftCards[Number(data.index)];
      applyCardDraft(state.run, card);
      state.draftCards = null;
      state.draftCharms = draftCharmChoices(makeRng(nextSeed()), state.run.charms);
      if (!state.draftCharms.length) { state.draftCharms = null; state.nextLabel = '▶ NEXT PORT'; }
      sfx.combo(); render(); break;
    }
    case 'draft-charm': {
      state.run.charms.push(state.draftCharms[Number(data.index)].id);
      state.draftCharms = null;
      state.nextLabel = `▶ PORT ${duel.port + 1}`;
      sfx.combo(); render(); break;
    }
    case 'reroll':
      if (state.run && state.run.koin >= REROLL_COST) {
        state.run.koin -= REROLL_COST;
        state.draftCards = draftCardChoices(makeRng(nextSeed()), duel.port);
        render();
      } break;
    case 'event-choice': {
      const choice = state.event.choices[Number(data.index)];
      const result = applyEventChoice(state.run, choice);
      if (choice.effect && choice.effect.upgrade) upgradeRandomCard(state.run, makeRng(nextSeed()));
      if (choice.effect && choice.effect.card) {
        const rng = makeRng(nextSeed());
        state.run.deck.push(makeCard(rng.pick(['arus', 'batu', 'daun', 'bara']), rng.range(8, 12)));
      }
      state.banner = result;
      startCampaign(duel.port + 1);
      state.duel.message = result;
      render(); break;
    }
    case 'next': nextAfterWin(); break;
    case 'retry':
      if (duel.mode === 'campaign') startCampaign(duel.port);
      else if (duel.mode === 'puzzle') startDuel(puzzleDuel(duel.puzzle.index));
      else if (duel.mode === 'endless') { state.endlessWave = 1; startDuel(endlessDuel(nextSeed(), 1, null)); }
      else startDuel(quickDuel(nextSeed(), state.quickTier));
      break;
    default: break;
  }
}

// --- Deterministic screenshot states (real engine, scripted by seed) ---
function scriptedCover() {
  state.run = newRun(seedFromText('pasar-arus-cover'));
  state.run.charms = ['heavy-chain', 'golden-scale'];
  const duel = newDuel({
    seed: seedFromText('cover-duel'), rival: rivalAtPort(8), mode: 'campaign',
    playerDeck: state.run.deck, charms: state.run.charms, koin: 6,
  });
  // Three real plays for the history strip.
  duel.turn = 5;
  duel.wheel = 3;
  duel.player.hand = [makeCard('bara', 6), makeCard('bara', 5), makeCard('arus', 8)];
  duel.player.chain = ['bara'];
  playCard(duel, 'player', 0); // RANTAI PASAR
  duel.phase = 'rival';
  duel.rival.hand = [makeCard('daun', 9), makeCard('batu', 4)];
  playCard(duel, 'rival', 0);
  duel.phase = 'player';
  duel.player.hand = [makeCard('bara', 7), makeCard('arus', 8)];
  duel.player.chain = ['bara', 'bara'];
  duel.wheel = 3;
  playCard(duel, 'player', 0);
  // The deciding moment: turn 7, port 8, chain loaded, BARA searah.
  duel.turn = 7;
  duel.phase = 'player';
  duel.spent = 0;
  duel.wheel = 3;
  duel.player.life = 38; duel.player.maxLife = 55; duel.player.tanggul = 6;
  duel.rival.life = 41; duel.rival.maxLife = 56; duel.rival.tanggul = 18;
  duel.player.koin = 14;
  duel.player.chain = ['bara', 'bara'];
  duel.player.hand = [makeCard('bara', 9), makeCard('arus', 8), makeCard('daun', 11), makeCard('batu', 6), makeCard('bara', 4)];
  duel.rival.hand = [makeCard('bara', 10), makeCard('daun', 7), makeCard('arus', 6), makeCard('batu', 8), makeCard('daun', 3)];
  duel.player.deck = duel.player.deck.slice(0, 14);
  duel.player.discard = duel.player.discard.slice(0, 9);
  while (duel.player.discard.length < 9) duel.player.discard.push(makeCard('daun', 2));
  duel.stats = { bestCombo: 11, totalOverflow: 23, combos: 2 };
  state.displayStarsOverride = 19;
  state.duel = duel;
  state.selected = 0;
  state.screen = 'duel';
  render();
}

function scriptedWin() {
  state.run = newRun(seedFromText('pasar-arus-win'));
  state.run.charms = ['heavy-chain'];
  const duel = newDuel({
    seed: seedFromText('win-duel'), rival: rivalAtPort(8), mode: 'campaign',
    playerDeck: state.run.deck, charms: state.run.charms, koin: 9,
  });
  duel.turn = 7; duel.wheel = 3; duel.spent = 0;
  duel.rival.life = 9; duel.rival.tanggul = 0;
  duel.player.life = 38;
  duel.player.chain = ['bara', 'bara'];
  duel.player.hand = [makeCard('bara', 9), makeCard('arus', 8)];
  playCard(duel, 'player', 0);
  duel.stats = { bestCombo: 11, totalOverflow: 41, combos: 3 };
  state.duel = duel;
  state.earnedStars = 3;
  state.displayStarsOverride = 22;
  state.run.koin = duel.player.koin;
  save.stars = { 1: 3, 2: 3, 3: 2, 4: 3, 5: 2, 6: 3, 7: 3, 8: 3 };
  state.draftCards = [makeCard('bara', 11), makeCard('arus', 10), makeCard('daun', 12)];
  state.draftCharms = null;
  state.screen = 'win';
  render();
}

function scriptedLoss() {
  const duel = newDuel({
    seed: seedFromText('loss-duel'), rival: rivalAtPort(9), mode: 'campaign', koin: 3,
  });
  duel.turn = 9; duel.wheel = 0;
  duel.player.life = 6; duel.player.tanggul = 2;
  duel.rival.life = 27;
  duel.phase = 'rival';
  duel.rival.chain = ['arus', 'arus'];
  duel.rival.hand = [makeCard('arus', 10), makeCard('batu', 5)];
  playCard(duel, 'rival', 0);
  duel.stats = { bestCombo: 7, totalOverflow: 31, combos: 2 };
  state.duel = duel;
  save.stars = { 1: 3, 2: 3, 3: 2, 4: 3, 5: 2, 6: 3, 7: 3 };
  state.displayStarsOverride = 19;
  state.screen = 'loss';
  render();
}

bindInput(root, handle);
const hash = window.location.hash;
if (hash === '#cover') scriptedCover();
else if (hash === '#win') scriptedWin();
else if (hash === '#loss') scriptedLoss();
else if (hash === '#title-shot') {
  save.stars = { 1: 3, 2: 3, 3: 2, 4: 3, 5: 2, 6: 3, 7: 3 };
  state.displayStarsOverride = 19;
  render();
} else if (hash === '#selftest') {
  root.innerHTML = `<pre id="selftest">${JSON.stringify(runSelfTests())}</pre>`;
} else render();
