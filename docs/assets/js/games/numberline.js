// 數線：拖動點，看絕對值與距離

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const mode = cfg.mode === 'inequality' ? 'inequality' : 'absolute';
  let a = -3;
  let b = 4;

  stage.innerHTML = `
    <p class="game-hint">${mode === 'inequality' ? '拖動 a，看看不等式在數線上覆蓋哪些整數。' : '拖動兩個點，看看它們的距離和絕對值。'}</p>
    <div class="game-stage-inner"><svg id="nl-svg" viewBox="0 0 400 170" class="game-svg" role="img" aria-label="數線"></svg></div>
    <div class="game-sliders">
      ${mode === 'inequality'
        ? '<label class="game-slider"><span>a</span><input id="nl-a" type="range" min="-8" max="4" value="-3"><b id="nl-av">-3</b></label>'
        : `<label class="game-slider"><span>a</span><input id="nl-a" type="range" min="-8" max="8" value="-3"><b id="nl-av">-3</b></label>
           <label class="game-slider"><span>b</span><input id="nl-b" type="range" min="-8" max="8" value="4"><b id="nl-bv">4</b></label>`}
    </div>
    <div class="game-feedback" id="nl-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#nl-svg');
  const fb = stage.querySelector('#nl-fb');
  let target = 5;
  let roundDone = false;
  const hud = createHud(stage, {
    total: 4,
    onRestart() {
      newTarget();
    },
  });
  const newTarget = () => {
    let guard = 0;
    do {
      target = 1 + ctx.rng.int(0, 7);
    } while (Math.abs(a) === target && guard++ < 30);
    roundDone = false;
    hud.task(mode === 'inequality' ? `令陰影覆蓋 ${target} 個整數` : `令 |a| = ${target}`);
  };
  const X = (v) => 40 + ((v + 10) / 20) * 320;
  const Y = 90;

  const draw = () => {
    let s = `<line x1="30" y1="${Y}" x2="370" y2="${Y}" class="axis"/>`;
    for (let v = -10; v <= 10; v++) {
      s += `<line x1="${X(v)}" y1="${Y - 5}" x2="${X(v)}" y2="${Y + 5}" class="tick"/><text x="${X(v)}" y="${Y + 22}" class="game-svg-label" text-anchor="middle">${v}</text>`;
    }
    if (mode === 'inequality') {
      s += `<rect x="${X(a)}" y="${Y - 26}" width="${370 - X(a)}" height="52" class="shade"/>`;
      s += `<circle cx="${X(a)}" cy="${Y}" r="6" class="dot-end"/>`;
    } else {
      s += `<line x1="${X(a)}" y1="${Y}" x2="${X(b)}" y2="${Y}" class="segment-line"/>`;
      s += `<circle cx="${X(a)}" cy="${Y}" r="7" class="vertex"/><circle cx="${X(b)}" cy="${Y}" r="7" class="vertex"/>`;
    }
    svg.innerHTML = s;
    fb.className = 'game-feedback ok';
    if (mode === 'inequality') {
      const count = Math.max(0, 10 - Math.max(a, 1) + 1);
      fb.innerHTML = `x ≥ ${a}：由 ${a} 開始向右，1 到 10 之中有 <b>${count}</b> 個整數。`;
      if (count === target && !roundDone) {
        roundDone = true;
        hud.hit();
        if (hud.done < 4) window.setTimeout(newTarget, 500);
      }
    } else {
      const dist = Math.abs(a - b);
      fb.innerHTML = `a = ${a}，b = ${b}<br>|a| = ${Math.abs(a)}，|b| = ${Math.abs(b)}，兩點距離 = <b>${dist}</b>`;
      if (Math.abs(a) === target && !roundDone) {
        roundDone = true;
        hud.hit();
        if (hud.done < 4) window.setTimeout(newTarget, 500);
      }
    }
  };

  stage.querySelector('#nl-a').addEventListener('input', (e) => {
    a = Number(e.target.value);
    stage.querySelector('#nl-av').textContent = String(a);
    if (mode === 'inequality') a = Math.min(a, 4);
    draw();
  });
  const bEl = stage.querySelector('#nl-b');
  if (bEl) {
    bEl.addEventListener('input', (e) => {
      b = Number(e.target.value);
      stage.querySelector('#nl-bv').textContent = String(b);
      draw();
    });
  }

  newTarget();
  draw();
  note(ctx, '|x − a| 就是 x 與 a 在數線上的距離。', '');
}
