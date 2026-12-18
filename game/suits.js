// suits.js — the four river-market suits. Each suit is told apart by colour
// AND shape AND name, never by text alone. Wheel order matters: the current
// doubles the suit it points at and halves the suit opposite it (+2 steps).

export const SUITS = [
  { id: 'arus', name: 'ARUS', en: 'Current', shape: 'wave', color: '#2e9be6', deep: '#0d4d7a', glyph: '≋' },
  { id: 'batu', name: 'BATU', en: 'Stone', shape: 'hexagon', color: '#b8c0cc', deep: '#4a5568', glyph: '⬢' },
  { id: 'daun', name: 'DAUN', en: 'Leaf', shape: 'leaf', color: '#3fce6c', deep: '#14532d', glyph: '❧' },
  { id: 'bara', name: 'BARA', en: 'Ember', shape: 'flame', color: '#ff5a3c', deep: '#7a1d0d', glyph: '♨' },
];

export const SUIT_INDEX = { arus: 0, batu: 1, daun: 2, bara: 3 };

export function suitById(id) { return SUITS[SUIT_INDEX[id]]; }
export function oppositeSuit(id) { return SUITS[(SUIT_INDEX[id] + 2) % 4].id; }
export function nextSuit(id) { return SUITS[(SUIT_INDEX[id] + 1) % 4].id; }
export function prevSuit(id) { return SUITS[(SUIT_INDEX[id] + 3) % 4].id; }

// Inline SVG mark per suit: wave / hexagon / leaf / flame, drawn in suit colour.
export function suitMark(id, size = 34) {
  const s = suitById(id);
  const paths = {
    wave: 'M4 14 Q11 6 18 14 T32 14 M4 24 Q11 16 18 24 T32 24',
    hexagon: 'M18 3 L31 10.5 L31 25.5 L18 33 L5 25.5 L5 10.5 Z',
    leaf: 'M30 5 C16 6 6 16 6 30 C20 29 29 19 30 5 Z M8 28 C14 20 20 14 27 8',
    flame: 'M18 3 C22 11 29 14 29 22 A11 11 0 1 1 7 22 C7 15 13 12 15 6 C16 10 18 12 20 13 C19 9 18 6 18 3 Z',
  };
  const filled = id === 'batu' || id === 'bara';
  return `<svg class="suit-mark" width="${size}" height="${size}" viewBox="0 0 36 36" aria-label="${s.name}">`
    + `<path d="${paths[s.shape]}" fill="${filled ? s.color : 'none'}" stroke="${s.deep}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
