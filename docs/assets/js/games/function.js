// 函數圖形：拉動係數，看直線／拋物線怎樣變

import { note } from './util.js';
import { createHud } from './hud.js';

const W = 400;
const H = 280;
const CX = 200;
const CY = 150;
const U = 26;

const px = (x) => CX + x * U;
const py = (y) => CY - y * U;

export function mount(stage, cfg, ctx) {
  const quad = cfg.type === 'quadratic';
  let a = quad ? 1 : 1;
  let b = quad ? 0 : 0;
  let c = 0;

  stage.innerHTML = `
    <p class="game-hint">${quad ? '拉動 a、b、c，看拋物線的開口、對稱軸和頂點。' : '拉動 a、b，看直線的斜率和截距。'}</p>
    <div class="game-stage-inner"><svg id="fn-svg" viewBox="0 0 ${W} ${H}" class="game-svg" role="img" aria-label="函數圖形"></svg></div>
    <div class="game-sliders" id="fn-controls"></div>
    <div class="game-feedback" id="fn-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#fn-svg');
  const controls = stage.querySelector('#fn-controls');
  const fb = stage.querySelector('#fn-fb');
  let target = 2;
  let roundDone = false;
  const hud = createHud(stage, {
    total: 4,
    onRestart() {
      newTarget();
    },
  });
  const newTarget = () => {
    const current = quad ? (b === 0 ? 0 : -b / (2 * a)) : a;
    let guard = 0;
    do {
      target = ctx.rng.int(-3, 3) || 2;
    } while (Math.abs(current - target) < 0.2 && guard++ < 30);
    roundDone = false;
    hud.task(quad ? `令拋物線頂點的 x 坐標等於 ${target}` : `令直線的斜率等於 ${target}`);
  };

  const axes = () => {
    let s = '';
    for (let i = -7; i <= 7; i++) {
      s += `<line x1="${px(i)}" y1="0" x2="${px(i)}" y2="${H}" class="grid-line"/>`;
      s += `<line x1="0" y1="${py(i)}" x2="${W}" y2="${py(i)}" class="grid-line"/>`;
    }
    s += `<line x1="0" y1="${CY}" x2="${W}" y2="${CY}" class="axis"/><line x1="${CX}" y1="0" x2="${CX}" y2="${H}" class="axis"/>`;
    return s;
  };

  const f = (x) => (quad ? a * x * x + b * x + c : a * x + b);

  const draw = () => {
    const pts = [];
    for (let x = -7; x <= 7; x += 0.1) {
      const y = f(x);
      if (Math.abs(y) < 30) pts.push(`${px(x).toFixed(1)},${py(y).toFixed(1)}`);
    }
    let extra = '';
    let text = '';
    let vx = 0;
    if (quad) {
      vx = -b / (2 * a);
      const vy = f(vx);
      extra = `<circle cx="${px(vx)}" cy="${py(vy)}" r="5" class="centroid"/>`;
      const disc = b * b - 4 * a * c;
      text = `頂點 (${vx.toFixed(1)}, ${vy.toFixed(1)})，${disc > 0 ? '兩個實根' : disc === 0 ? '一個重根' : '沒有實根'}`;
    } else {
      text = `斜率 ${a}，y 軸截距 ${b}${a === 0 ? '（水平線）' : ''}`;
    }
    svg.innerHTML = `${axes()}<polyline points="${pts.join(' ')}" class="curve"/>${extra}`;
    const pass = quad ? Math.abs(vx - target) < 0.15 : a === target;
    if (pass && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 4) window.setTimeout(newTarget, 600);
    }
    fb.className = 'game-feedback';
    fb.innerHTML = `<b>y = ${quad ? `${a}x² + ${b}x + ${c}` : `${a}x + ${b}`}</b><br>${text}`;
  };

  const sliders = quad
    ? [['a', -3, 3, 0.5], ['b', -5, 5, 1], ['c', -5, 5, 1]]
    : [['a', -4, 4, 1], ['b', -6, 6, 1]];

  controls.innerHTML = sliders
    .map(
      ([name, min, max, step]) => `
      <label class="game-slider"><span>${name}</span>
        <input type="range" data-k="${name}" min="${min}" max="${max}" step="${step}" value="${name === 'a' ? 1 : 0}">
        <b data-v="${name}">${name === 'a' ? 1 : 0}</b>
      </label>`
    )
    .join('');

  controls.querySelectorAll('input').forEach((el) => {
    el.addEventListener('input', () => {
      const k = el.dataset.k;
      const v = Number(el.value);
      if (k === 'a') a = v;
      if (k === 'b') b = v;
      if (k === 'c') c = v;
      controls.querySelector(`[data-v="${k}"]`).textContent = String(v);
      draw();
    });
  });

  newTarget();
  draw();
  note(ctx, quad ? 'a 影響開口方向，對稱軸是 x = −b/2a。' : 'y = ax + b：a 是斜率，b 是與 y 軸的交點。', '');
}
