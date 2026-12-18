// input.js — mouse (click delegation) and keyboard: 1-7 select a card,
// Enter plays it, Space ends the turn, H help, M mute.

export function bindInput(root, handler) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    handler(el.dataset.action, el.dataset);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '7') handler('key-select', { index: String(Number(event.key) - 1) });
    else if (event.key === 'Enter') handler('play', {});
    else if (event.key === ' ') { event.preventDefault(); handler('end-turn', {}); }
    else if (event.key === 'h' || event.key === 'H') handler('help', {});
    else if (event.key === 'm' || event.key === 'M') handler('mute', {});
    else if (event.key === 'Escape') handler('close-help', {});
  });
}
