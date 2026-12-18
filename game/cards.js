// cards.js — the 48 named cargo cards: 4 suits x values 1-12. Every card
// carries two readable numbers: its VALUE (damage before the current) and
// its COST in timbangan (boat-weight; a turn's plays must fit the capacity).
// Drafts can raise a card to Silver (+2) then Gold (+4): 48 x 3 = 144 forms.

const CARGO = {
  arus: ['Arus Kecil', 'Sampan Pagi', 'Ikan Seluang', 'Jala Sutra', 'Dayung Perak', 'Perahu Layar', 'Muatan Garam', 'Arus Deras', 'Naga Sungai', 'Bendungan Tua', 'Sungai Emas', 'Raja Arus'],
  batu: ['Kerikil', 'Batu Kali', 'Lesung Kecil', 'Tembok Pasar', 'Batu Asah', 'Pilar Dermaga', 'Batu Bara Muda', 'Benteng Karang', 'Gunung Kecil', 'Batu Nisan Kuno', 'Karang Raksasa', 'Raja Batu'],
  daun: ['Pucuk Daun', 'Sirih Pinang', 'Daun Pisang', 'Rempah Pasar', 'Daun Sirih Emas', 'Kebun Rempah', 'Daun Ajaib', 'Pohon Beringin', 'Hutan Kecil', 'Daun Teratai', 'Kebun Raja', 'Raja Daun'],
  bara: ['Percik Api', 'Lilin Pasar', 'Arang Kecil', 'Dapur Perahu', 'Bara Dapur', 'Obor Dermaga', 'Api Unggun', 'Bara Membara', 'Lidah Api', 'Kawah Kecil', 'Api Naga', 'Raja Bara'],
};

// Weight (cost) per value: cheap small cargo, heavy royal cargo.
const COST_BY_VALUE = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7];

export const TIER_NAMES = ['', 'PERAK', 'EMAS'];
export const TIER_BONUS = [0, 2, 4];

export function cardSpecial(value) {
  if (value === 1) return { id: 'draw', text: 'draw 1 card' };
  if (value === 6) return { id: 'koin', text: '+3 koin' };
  if (value === 12) return { id: 'tanggul', text: '+4 your tanggul' };
  return null;
}

export const ALL_CARDS = [];
for (const suit of ['arus', 'batu', 'daun', 'bara']) {
  for (let value = 1; value <= 12; value++) {
    ALL_CARDS.push({
      id: `${suit}-${value}`, suit, value,
      cost: COST_BY_VALUE[value - 1],
      name: CARGO[suit][value - 1],
      tier: 0,
    });
  }
}

export function makeCard(suit, value, tier = 0) {
  const base = ALL_CARDS.find((c) => c.suit === suit && c.value === value);
  return { ...base, tier };
}

export function cardLabel(card) {
  const tier = card.tier ? ` ${TIER_NAMES[card.tier]}` : '';
  return `${card.name}${tier} (${card.suit.toUpperCase()} ${card.value}, cost ${card.cost})`;
}
