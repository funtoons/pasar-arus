// sound.js — procedural WebAudio sounds, no audio files: card slap, wheel
// turn, combo chime, tanggul break, win/lose stings. Mute with M or button.

let ctx = null;
export let muted = false;
export function setMuted(value) { muted = value; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) { /* no audio: silent game */ }
}

export const sfx = {
  card() { tone(220, 0.09, 'triangle', 0.16, 140); },
  wheel() { tone(330, 0.18, 'sine', 0.08, 520); },
  combo() { tone(523, 0.14, 'triangle', 0.14); setTimeout(() => tone(784, 0.2, 'triangle', 0.14), 90); },
  breakTanggul() { tone(120, 0.3, 'sawtooth', 0.12, 55); },
  hurt() { tone(180, 0.16, 'square', 0.07, 110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.15), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.13), i * 150)); },
  click() { tone(660, 0.05, 'sine', 0.06); },
};
