// 互動遊戲共用小工具

export function h(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export function note(ctx, text, kind = '') {
  if (typeof ctx.note === 'function') ctx.note(text, kind);
}

export function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function pickInt(rng, a, b) {
  return a + Math.floor(rng.next() * (b - a + 1));
}

export function svgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}
