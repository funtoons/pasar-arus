// puzzles.js — 18 Teka-Teki Arus: fixed positions. Break the rival's
// tanggul and life to zero within the turn limit; the rival does not play
// back, but every card you play still turns the wheel. Solutions are
// verified by the solver in selftest.js.

export const PUZZLES = [
  { name: 'Arus Pertama', turns: 1, wheel: 0, life: 14, tanggul: 0, capacity: 9, hand: [['arus', 8], ['batu', 3], ['daun', 2]], deck: [] },
  { name: 'Dua Dayung', turns: 1, wheel: 3, life: 20, tanggul: 4, capacity: 9, hand: [['bara', 9], ['bara', 4], ['arus', 5]], deck: [] },
  { name: 'Rantai Kecil', turns: 2, wheel: 1, life: 30, tanggul: 6, capacity: 9, hand: [['batu', 6], ['batu', 6], ['batu', 5], ['daun', 4]], deck: [['batu', 7]] },
  { name: 'Putaran Pagi', turns: 2, wheel: 0, life: 26, tanggul: 0, capacity: 10, hand: [['arus', 5], ['batu', 5], ['daun', 5], ['bara', 5]], deck: [['arus', 6]] },
  { name: 'Melawan Arus', turns: 2, wheel: 2, life: 24, tanggul: 8, capacity: 9, hand: [['arus', 11], ['daun', 7], ['daun', 6]], deck: [['daun', 8]] },
  { name: 'Tanggul Tebal', turns: 2, wheel: 3, life: 18, tanggul: 16, capacity: 10, hand: [['bara', 10], ['bara', 8], ['arus', 4]], deck: [['bara', 9]] },
  { name: 'Muatan Ringan', turns: 2, wheel: 1, life: 28, tanggul: 0, capacity: 7, hand: [['batu', 4], ['batu', 3], ['batu', 2], ['batu', 1], ['daun', 9]], deck: [['batu', 8]] },
  { name: 'Raja Terakhir', turns: 1, wheel: 2, life: 24, tanggul: 2, capacity: 9, hand: [['daun', 12], ['arus', 3]], deck: [] },
  { name: 'Urutan Roda', turns: 2, wheel: 1, life: 34, tanggul: 4, capacity: 11, hand: [['batu', 6], ['daun', 6], ['bara', 6], ['arus', 6]], deck: [['batu', 7], ['daun', 7]] },
  { name: 'Dua Rantai', turns: 3, wheel: 0, life: 44, tanggul: 10, capacity: 9, hand: [['arus', 7], ['arus', 6], ['arus', 5], ['batu', 8]], deck: [['arus', 9], ['batu', 6], ['batu', 7]] },
  { name: 'Harga Bara', turns: 2, wheel: 0, life: 30, tanggul: 6, capacity: 9, hand: [['bara', 11], ['arus', 6], ['arus', 5]], deck: [['bara', 8]] },
  { name: 'Kapasitas Sempit', turns: 3, wheel: 3, life: 36, tanggul: 8, capacity: 6, hand: [['bara', 8], ['daun', 10], ['arus', 9], ['batu', 4]], deck: [['bara', 7], ['daun', 6]] },
  { name: 'Searah Terus', turns: 2, wheel: 2, life: 38, tanggul: 0, capacity: 10, hand: [['daun', 9], ['daun', 8], ['bara', 3], ['arus', 3]], deck: [['daun', 10]] },
  { name: 'Balas Dendam', turns: 3, wheel: 1, life: 50, tanggul: 14, capacity: 10, hand: [['batu', 10], ['batu', 9], ['daun', 7], ['bara', 7]], deck: [['batu', 11], ['daun', 8]] },
  { name: 'Empat Suit', turns: 2, wheel: 3, life: 40, tanggul: 6, capacity: 12, hand: [['bara', 7], ['arus', 7], ['batu', 7], ['daun', 7]], deck: [['bara', 9]] },
  { name: 'Muara Sempit', turns: 3, wheel: 0, life: 52, tanggul: 12, capacity: 9, hand: [['arus', 10], ['arus', 8], ['batu', 9], ['daun', 5]], deck: [['arus', 11], ['batu', 8], ['daun', 9]] },
  { name: 'Rantai Raja', turns: 2, wheel: 3, life: 48, tanggul: 10, capacity: 12, hand: [['bara', 12], ['bara', 9], ['bara', 6]], deck: [['bara', 10]] },
  { name: 'Ujian Muara', turns: 3, wheel: 2, life: 64, tanggul: 16, capacity: 11, hand: [['daun', 11], ['daun', 10], ['bara', 9], ['arus', 8]], deck: [['daun', 12], ['bara', 10], ['arus', 9]] },
];
