// 方塊堆疊：加減層數，數方塊

import { note } from './util.js';
import { createHud } from './hud.js';

const U = 26;
const K = 0.866;

function cube(x, y, z) {
  const sx = (x - y) * U * K;
  const sy = (x + y) * U * 0.5 - z * U;
  return `<polygon points="${sx},${sy} ${sx + U * K},${sy + U * 0.25} ${sx},${sy + U * 0.5} ${sx - U * K},${sy + U * 0.25}" class="cube-face top"/>
  <polygon points="${sx - U * K},${sy + U * 0.25} ${sx},${sy + U * 0.5} ${sx},${sy + 1.5 * U} ${sx - U * K},${sy + 1.25 * U}" class="cube-face left"/>
  <polygon points="${sx + U * K},${sy + U * 0.25} ${sx},${sy + U * 0.5} ${sx},${sy + 1.5 * U} ${sx + U * K},${sy + 1.25 * U}" class="cube-face right"/>`;
}

export function mount(stage, cfg, ctx) {
  const cols = Math.max(2, Math.min(4, Number(cfg.cols) || 3));
  let heights = Array.from({ length: cols }, (_, i) => 1 + (i % 2));

  stage.innerHTML = `
    <p class="game-hint">按 ＋／− 改變層數；雙指可縮放、旋轉這個立體圖。</p>
    <div class="game-stage-inner" data-rotate="1"><svg id="cb-svg" viewBox="0 0 400 240" class="game-svg" role="img" aria-label="方塊堆疊"></svg></div>
    <div class="game-controls" id="cb-controls"></div>
    <div class="game-feedback" id="cb-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#cb-svg');
  const controls = stage.querySelector('#cb-controls');
  const fb = stage.querySelector('#cb-fb');
  let target = 0;
  let roundDone = false;

  const newTarget = () => {
    let guard = 0;
    do {
      target = 3 + ctx.rng.int(0, cols * 3);
    } while (target === heights.reduce((a, b) => a + b, 0) && guard++ < 30);
    roundDone = false;
    hud.task(`堆出 ${target} 個小正方體`);
  };

  const hud = createHud(stage, {
    total: 5,
    onRestart() {
      heights = Array.from({ length: cols }, (_, i) => 1 + (i % 2));
      newTarget();
      draw();
    },
  });

  const draw = () => {
    const maxH = Math.max(...heights);
    let shapes = '';
    heights.forEach((h, i) => {
      for (let z = 0; z < h; z++) shapes += cube(i, 0, z);
    });
    svg.innerHTML = `<g transform="translate(200, ${215 - maxH * 10})">${shapes}</g>`;
    controls.innerHTML = heights
      .map(
        (h, i) => `
      <div class="cube-ctl">
        <span class="game-meta">第 ${i + 1} 行</span>
        <button class="btn subtle" data-cb="-1" data-i="${i}" type="button">−</button>
        <b>${h}</b>
        <button class="btn subtle" data-cb="1" data-i="${i}" type="button">＋</button>
      </div>`
      )
      .join('');
    controls.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.i);
        heights[i] = Math.max(1, Math.min(4, heights[i] + Number(b.dataset.cb)));
        draw();
      });
    });
    const total = heights.reduce((a, b) => a + b, 0);
    if (total === target && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 5) window.setTimeout(newTarget, 500);
    }
    fb.className = 'game-feedback ok';
    fb.innerHTML = `一共 <b>${total}</b> 個小正方體（${heights.join(' + ')}）。<br>從上往下看，每一直行分別有 ${heights.join('、')} 個。`;
  };

  newTarget();
  draw();
  note(ctx, '被壓住的方塊也要算；俯視圖標數字最不容易漏。', '');
}
