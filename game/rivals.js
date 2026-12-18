// rivals.js — the 12 rival ports of the campaign. Each rival has a home
// suit, a life total, an AI tier and a HOUSE RULE that changes the duel.
// Ports 6 and 12 are bosses: at half life their rule changes (phase 2).

export const RIVALS = [
  { port: 1, name: 'Mak Sari', title: 'Penjual Sirih', suit: 'daun', life: 34, tanggul: 6, ai: 1, rule: {}, ruleText: 'No house rule. A gentle first market.' },
  { port: 2, name: 'Pak Long', title: 'Tukang Dayung', suit: 'arus', life: 38, tanggul: 8, ai: 1, rule: { capacityDelta: -1 }, ruleText: 'Sempit: boat capacity −1 for both.' },
  { port: 3, name: 'Nyi Bara', title: 'Penjaga Dapur', suit: 'bara', life: 42, tanggul: 8, ai: 1, rule: { comboBonus: 10 }, ruleText: 'Rantai Panas: RANTAI PASAR pays 10 here.' },
  { port: 4, name: 'Tuan Batu', title: 'Juragan Karang', suit: 'batu', life: 46, tanggul: 14, ai: 2, rule: { batuAlwaysDoubled: true }, ruleText: 'Batu Abadi: BATU is always ×2 SEARAH here.' },
  { port: 5, name: 'Siti Arus', title: 'Pembaca Sungai', suit: 'arus', life: 48, tanggul: 10, ai: 2, rule: { handSize: 6 }, ruleText: 'Tangan Lebar: both hands hold 6 cards.' },
  { port: 6, name: 'Kapten Rantai', title: 'BOSS · Penguasa Rantai', suit: 'batu', life: 58, tanggul: 16, ai: 2, boss: true,
    rule: { comboBonus: 11 }, ruleText: 'BOSS: RANTAI PASAR pays 11.',
    phase2: { wheelSteps: 2 }, phase2Text: 'Phase 2 (half life): the wheel turns 2 steps per card!' },
  { port: 7, name: 'Dewi Daun', title: 'Tabib Rempah', suit: 'daun', life: 52, tanggul: 12, ai: 2, rule: { halvedRoundsUp: true }, ruleText: 'Arus Lembut: MELAWAN ×½ rounds up here.' },
  { port: 8, name: 'Bang Koin', title: 'Raja Timbangan', suit: 'bara', life: 56, tanggul: 14, ai: 2, rule: { startKoin: 8 }, ruleText: 'Pasar Kaya: you start with +8 koin; rerolls are cheap.' },
  { port: 9, name: 'Nek Sungai', title: 'Penjaga Muara', suit: 'arus', life: 60, tanggul: 16, ai: 3, rule: { currentLocked: false, wheelSteps: 1, capacityDelta: 1 }, ruleText: 'Arus Liar: capacity +1, she reads combos 2 steps deep.' },
  { port: 10, name: 'Raja Arang', title: 'Juragan Bara', suit: 'bara', life: 64, tanggul: 18, ai: 3, rule: { comboBonus: 9, capacityDelta: 1 }, ruleText: 'Pasar Membara: RANTAI pays 9, capacity +1.' },
  { port: 11, name: 'Putri Karang', title: 'Penjaga Benteng', suit: 'batu', life: 68, tanggul: 24, ai: 3, rule: { batuAlwaysDoubled: true, handSize: 6 }, ruleText: 'Benteng: BATU always ×2, hands of 6, tanggul 24.' },
  { port: 12, name: 'Sang Muara', title: 'FINAL BOSS · Mulut Sungai', suit: 'arus', life: 78, tanggul: 22, ai: 3, boss: true,
    rule: { wheelSteps: 2, comboBonus: 10 }, ruleText: 'FINAL BOSS: wheel turns 2 steps, RANTAI pays 10.',
    phase2: { wheelSteps: 2, comboBonus: 14, capacityDelta: 1 }, phase2Text: 'Phase 2 (half life): RANTAI pays 14, capacity +1!' },
];

export function rivalAtPort(port) { return RIVALS[port - 1]; }
