// charms.js — the 18 Jimat Pasar (market charms). Drafted 1-of-3 after a
// port win; every effect below is real and checked in ledger.js / duel.js.

export const CHARMS = [
  { id: 'short-chain', name: 'Rantai Pendek', icon: '⛓', text: 'RANTAI PASAR needs only 2 same suits in a row' },
  { id: 'heavy-chain', name: 'Rantai Berat', icon: '⚓', text: 'RANTAI PASAR bonus +4' },
  { id: 'smooth-turn', name: 'Putaran Halus', icon: '🌀', text: 'PUTARAN ARUS bonus +3' },
  { id: 'bara-anchored', name: 'Jangkar Bara', icon: '⚓', text: 'Playing BARA does not turn the wheel' },
  { id: 'golden-scale', name: 'Timbangan Emas', icon: '⚖', text: 'Every card you play deals +2' },
  { id: 'deep-tanggul', name: 'Tanggul Dalam', icon: '🧱', text: 'Start each duel with +8 tanggul' },
  { id: 'wide-boat', name: 'Perahu Lebar', icon: '⛵', text: 'Boat capacity +2 timbangan each turn' },
  { id: 'big-hand', name: 'Tangan Pasar', icon: '🖐', text: 'Hand size +1 card' },
  { id: 'koin-magnet', name: 'Magnet Koin', icon: '🪙', text: '+1 koin for every card you play' },
  { id: 'overflow-bonus', name: 'Banjir Untung', icon: '🌊', text: '+3 damage whenever you break a tanggul' },
  { id: 'searah-plus', name: 'Layar Searah', icon: '⛵', text: 'SEARAH (×2) cards deal +2 more' },
  { id: 'melawan-shield', name: 'Dayung Melawan', icon: '🚣', text: 'MELAWAN (×½) cards round up and deal +1' },
  { id: 'first-strike', name: 'Sapa Pertama', icon: '🔔', text: 'Your first card each duel deals +5' },
  { id: 'royal-cargo', name: 'Muatan Raja', icon: '👑', text: 'Value-12 cards deal +4' },
  { id: 'cheap-cargo', name: 'Muatan Ringan', icon: '🎈', text: 'Cards costing 2 or less deal +2' },
  { id: 'heavy-cargo', name: 'Muatan Berat', icon: '🏋', text: 'Cards costing 5 or more deal +3' },
  { id: 'river-memory', name: 'Ingatan Sungai', icon: '🧠', text: 'Start each duel with 2 extra cards' },
  { id: 'last-stand', name: 'Nekat Terakhir', icon: '🔥', text: 'At life 15 or less, your cards deal +4' },
];

export function charmById(id) { return CHARMS.find((c) => c.id === id); }
