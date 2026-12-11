// SVG 圖形繪製（三角形、多邊形、長方形、格點、方塊堆疊）

import { evaluate, interpolate, fmt, esc } from './core.js';

const W = 400;
const H = 280;
const PAD = 34;

function num(v, env) {
  if (typeof v === 'number') return v;
  return Number(evaluate(String(v), env));
}

function project(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = Math.max(maxX - minX, 1e-6);
  const h = Math.max(maxY - minY, 1e-6);
  const s = Math.min((W - PAD * 2) / w, (H - PAD * 2) / h);
  const ox = (W - w * s) / 2;
  const oy = (H - h * s) / 2;
  return points.map(([x, y]) => [ox + (x - minX) * s, oy + (maxY - y) * s]);
}

function centroid(pts) {
  const n = pts.length;
  return [pts.reduce((a, p) => a + p[0], 0) / n, pts.reduce((a, p) => a + p[1], 0) / n];
}

function polygonSvg(pts, spec, env) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';
  const c = centroid(pts);
  let out = `<path d="${d}" class="fig-shape"/>`;

  const labels = spec.labels || [];
  for (const lb of labels) {
    const i = Math.max(0, Math.min(pts.length - 1, Number(lb.edge) || 0));
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    if ((mx - c[0]) * nx + (my - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
    const raw = lb.text ?? '';
    const text = esc(fmt(typeof raw === 'string' && raw.includes('{') ? interpolate(raw, env) : raw));
    out += `<text x="${(mx + nx * 18).toFixed(1)}" y="${(my + ny * 18 + 4).toFixed(1)}" class="fig-label" text-anchor="middle">${text}</text>`;
  }

  if (spec.rightAngle !== undefined) {
    const i = Number(spec.rightAngle) || 0;
    const v = pts[i];
    const a = pts[(i + pts.length - 1) % pts.length];
    const b = pts[(i + 1) % pts.length];
    const u1 = [a[0] - v[0], a[1] - v[1]];
    const u2 = [b[0] - v[0], b[1] - v[1]];
    const n1 = Math.hypot(...u1) || 1;
    const n2 = Math.hypot(...u2) || 1;
    const s = 13;
    const p1 = [v[0] + (u1[0] / n1) * s, v[1] + (u1[1] / n1) * s];
    const p2 = [v[0] + (u2[0] / n2) * s, v[1] + (u2[1] / n2) * s];
    const p3 = [p1[0] + (p2[0] - v[0]), p1[1] + (p2[1] - v[1])];
    out += `<path d="M${p1[0].toFixed(1)},${p1[1].toFixed(1)} L${p3[0].toFixed(1)},${p3[1].toFixed(1)} L${p2[0].toFixed(1)},${p2[1].toFixed(1)}" class="fig-mark"/>`;
  }
  return out;
}

function gridSvg(spec) {
  const cols = Number(spec.cols) || 3;
  const rows = Number(spec.rows) || 3;
  const gap = Math.min((W - PAD * 2) / cols, (H - PAD * 2) / rows);
  const ox = (W - gap * cols) / 2;
  const oy = (H - gap * rows) / 2;
  let out = '';
  for (let r = 0; r <= rows; r++) {
    out += `<line x1="${ox}" y1="${oy + r * gap}" x2="${ox + cols * gap}" y2="${oy + r * gap}" class="fig-line"/>`;
  }
  for (let c = 0; c <= cols; c++) {
    out += `<line x1="${ox + c * gap}" y1="${oy}" x2="${ox + c * gap}" y2="${oy + rows * gap}" class="fig-line"/>`;
  }
  const walls = new Set((spec.walls || []).map(([c, r]) => `${c},${r}`));
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      if (walls.has(`${c},${r}`)) {
        out += `<g class="fig-wall"><line x1="${ox + c * gap - 5}" y1="${oy + r * gap - 5}" x2="${ox + c * gap + 5}" y2="${oy + r * gap + 5}"/><line x1="${ox + c * gap + 5}" y1="${oy + r * gap - 5}" x2="${ox + c * gap - 5}" y2="${oy + r * gap + 5}"/></g>`;
      } else {
        out += `<circle cx="${ox + c * gap}" cy="${oy + r * gap}" r="2.6" class="fig-dot"/>`;
      }
    }
  }
  return out;
}

const U = 30;
const K = 0.866;

function cubeAt(x, y, z) {
  const sx = (x - y) * U * K;
  const sy = (x + y) * U * 0.5 - z * U;
  const top = `${sx},${sy - U * 0.5} ${sx + U * K},${sy - U * 0.5 + U * 0.25} ${sx},${sy - U * 0.5 + U * 0.5} ${sx - U * K},${sy - U * 0.5 + U * 0.25}`;
  const left = `${sx - U * K},${sy - U * 0.5 + U * 0.25} ${sx},${sy - U * 0.5 + U * 0.5} ${sx},${sy + U * 0.5} ${sx - U * K},${sy + U * 0.25}`;
  const right = `${sx + U * K},${sy - U * 0.5 + U * 0.25} ${sx},${sy - U * 0.5 + U * 0.5} ${sx},${sy + U * 0.5} ${sx + U * K},${sy + U * 0.25}`;
  return `<g class="fig-cube"><polygon points="${left}" class="cube-left"/><polygon points="${right}" class="cube-right"/><polygon points="${top}" class="cube-top"/></g>`;
}

function cubesSvg(spec) {
  const rows = spec.heights || [];
  let out = '';
  const offsetX = 200;
  const offsetY = 120;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const h = Number(rows[r][c]) || 0;
      for (let z = 0; z < h; z++) {
        out += `<g transform="translate(${offsetX},${offsetY})">${cubeAt(c, r, z)}</g>`;
      }
    }
  }
  return out;
}

/** 回傳 SVG 字串；失敗回傳 null */
export function renderFigure(figure) {
  if (!figure || !figure.spec) return null;
  const spec = figure.spec;
  const env = figure.env || {};
  try {
    if (spec.kind === 'triangle' || spec.kind === 'polygon') {
      const raw = (spec.points || []).map((p) => [num(p[0], env), num(p[1], env)]);
      if (raw.length < 3 || raw.some((p) => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) return null;
      const pts = project(raw);
      return wrap(polygonSvg(pts, spec, env), spec.note);
    }
    if (spec.kind === 'rect') {
      const x = num(spec.x ?? 0, env), y = num(spec.y ?? 0, env);
      const w = num(spec.w, env), h = num(spec.h, env);
      const pts = project([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
      return wrap(polygonSvg(pts, spec, env), spec.note);
    }
    if (spec.kind === 'grid') {
      return wrap(gridSvg(spec), spec.note);
    }
    if (spec.kind === 'cubes') {
      return wrap(cubesSvg(spec), spec.note);
    }
  } catch {
    return null;
  }
  return null;
}

function wrap(inner, note) {
  const noteSvg = note
    ? `<text x="${W / 2}" y="${H - 6}" class="fig-note" text-anchor="middle">${esc(note)}</text>`
    : '';
  return `<svg class="fig-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="題目圖形" preserveAspectRatio="xMidYMid meet">${inner}${noteSvg}</svg>`;
}
