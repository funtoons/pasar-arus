// save.js — local progress only (localStorage, no network). Guarded so the
// game also runs where storage is unavailable.

const KEY = 'pasar-arus-save-v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* storage unavailable: play unsaved */ }
  return { stars: {}, bestEndless: 0, puzzlesDone: [], muted: false };
}

export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
}

export function totalStars(save) {
  return Object.values(save.stars || {}).reduce((a, b) => a + b, 0);
}
