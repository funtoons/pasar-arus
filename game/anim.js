// anim.js — deterministic CSS-class animations: cards slide/flip in, the
// wheel spins to its new suit, combo banners pop, damage numbers float.
// Animations never change game state; screenshot states render settled.

export function dealClass(index) { return `deal-in delay-${Math.min(index, 6)}`; }

export function wheelRotation(wheel) { return wheel * 90; }

export function bannerHtml(text, kind) {
  return `<div class="combo-banner ${kind}">${text}</div>`;
}

export function floatDamage(total, overflow) {
  const label = overflow > 0 ? `-${overflow} LIFE` : `-${total} TANGGUL`;
  return `<div class="float-dmg ${overflow > 0 ? 'overflow' : ''}">${label}</div>`;
}

export const ANIM_CSS_HINT = 'keyframes live in styles.css: dealIn, popIn, floatUp, wheelSpin, pulseGlow';
