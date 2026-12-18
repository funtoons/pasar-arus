// events.js — 12 pasar events between ports. Each is a choice with real
// numeric consequences, applied to the campaign run (koin / life / deck).

export const EVENTS = [
  { id: 'flood', name: 'Banjir Kecil', text: 'The river rises overnight.', choices: [
    { label: 'Help sandbag the market', effect: { koin: 6 }, result: 'The traders pay you 6 koin.' },
    { label: 'Sail through it', effect: { life: -5, koin: 10 }, result: 'Rough water: −5 life, but +10 koin of salvage.' } ] },
  { id: 'festival', name: 'Pesta Panen', text: 'A harvest festival blocks the dock.', choices: [
    { label: 'Join the feast', effect: { life: 8 }, result: 'You eat well: +8 life next duel.' },
    { label: 'Sell cargo to the crowd', effect: { koin: 9 }, result: 'Sold out: +9 koin.' } ] },
  { id: 'thief', name: 'Pencuri Perahu', text: 'A thief eyes your cargo at night.', choices: [
    { label: 'Pay a guard', effect: { koin: -4 }, result: 'Safe night: −4 koin.' },
    { label: 'Sleep on the cargo', effect: { life: -4, koin: 5 }, result: 'You fight him off: −4 life, +5 koin reward.' } ] },
  { id: 'smith', name: 'Pandai Perak', text: 'A silversmith offers to gild a card.', choices: [
    { label: 'Gild a random card (6 koin)', effect: { koin: -6, upgrade: 1 }, result: 'One card raised a tier.' },
    { label: 'Walk on', effect: {}, result: 'You keep your koin.' } ] },
  { id: 'oracle', name: 'Nek Peramal', text: 'An old fortune-teller reads the current.', choices: [
    { label: 'Pay 3 koin for the reading', effect: { koin: -3, life: 6 }, result: 'Her herbs restore +6 life.' },
    { label: 'Trust your own reading', effect: { koin: 3 }, result: 'You sell your own forecast: +3 koin.' } ] },
  { id: 'storm', name: 'Badai Muara', text: 'A storm pins every boat to the dock.', choices: [
    { label: 'Wait it out', effect: { life: 5 }, result: 'Rest: +5 life.' },
    { label: 'Run the storm for a bounty', effect: { life: -7, koin: 14 }, result: '−7 life, +14 koin bounty.' } ] },
  { id: 'auction', name: 'Lelang Muatan', text: 'A royal cargo goes to auction.', choices: [
    { label: 'Bid 8 koin', effect: { koin: -8, card: 1 }, result: 'You win a strong card for your deck.' },
    { label: 'Just watch', effect: { koin: 2 }, result: 'You learn prices: +2 koin of tips.' } ] },
  { id: 'shrine', name: 'Kuil Sungai', text: 'A river shrine, candles still lit.', choices: [
    { label: 'Leave an offering (4 koin)', effect: { koin: -4, life: 10 }, result: 'The river blesses you: +10 life.' },
    { label: 'Take the candles', effect: { koin: 6, life: -3 }, result: '+6 koin, but a guilty −3 life.' } ] },
  { id: 'regatta', name: 'Lomba Perahu', text: 'A boat race, winner takes the purse.', choices: [
    { label: 'Race hard', effect: { life: -4, koin: 12 }, result: 'You win: −4 life of effort, +12 koin.' },
    { label: 'Bet small on a friend', effect: { koin: 4 }, result: 'She places second: +4 koin.' } ] },
  { id: 'plague', name: 'Demam Pasar', text: 'A market fever spreads through the port.', choices: [
    { label: 'Buy medicine (5 koin)', effect: { koin: -5, life: 4 }, result: 'Treated early: +4 life.' },
    { label: 'Tough it out', effect: { life: -6 }, result: 'A rough night: −6 life.' } ] },
  { id: 'merchant', name: 'Saudagar Kaya', text: 'A rich merchant wants your route map.', choices: [
    { label: 'Sell a copy', effect: { koin: 11 }, result: '+11 koin. He will compete later…' },
    { label: 'Keep your secrets', effect: { life: 3 }, result: 'Peace of mind: +3 life.' } ] },
  { id: 'whirlpool', name: 'Pusaran Air', text: 'A whirlpool spins cargo in circles.', choices: [
    { label: 'Fish the whirlpool', effect: { card: 1, life: -3 }, result: 'You haul out a card: −3 life.' },
    { label: 'Sail wide around', effect: {}, result: 'Safe and slow. Nothing happens.' } ] },
];
