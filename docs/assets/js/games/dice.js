// 骰子概率：擲兩粒骰，看點數和的分佈

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const counts = new Array(13).fill(0);
  let rolls = 0;

  stage.innerHTML = `
    <p class="game-hint">擲兩粒骰子，看看點數之和的分佈。擲得越多，形狀越接近理論值。</p>
    <div class="dice-area">
      <div class="die" id="dc-d1">?</div>
      <div class="die" id="dc-d2">?</div>
      <div class="dice-sum" id="dc-sum">和 = ?</div>
    </div>
    <div class="histogram" id="dc-hist"></div>
    <div class="game-row game-center">
      <button class="btn" id="dc-roll" type="button">擲一次</button>
      <button class="btn subtle" id="dc-hundred" type="button">擲 100 次</button>
      <button class="btn ghost" id="dc-reset" type="button">重設</button>
    </div>
    <div class="game-feedback" id="dc-fb" role="status"></div>
  `;

  const d1 = stage.querySelector('#dc-d1');
  const d2 = stage.querySelector('#dc-d2');
  const sumEl = stage.querySelector('#dc-sum');
  const hist = stage.querySelector('#dc-hist');
  const fb = stage.querySelector('#dc-fb');
  const hud = createHud(stage, {
    total: 3,
    onRestart() {
      counts.fill(0);
      rolls = 0;
      draw();
    },
  });
  hud.task('擲出點數和 7（單次）');

  const theoretical = (s) => 6 - Math.abs(s - 7);

  const draw = () => {
    const max = Math.max(1, ...counts);
    hist.innerHTML = Array.from({ length: 11 }, (_, i) => {
      const s = i + 2;
      const h = (counts[s] / max) * 100;
      return `<div class="hist-col"><div class="hist-bar" style="height:${h}%"><span>${counts[s] || ''}</span></div><small>${s}</small></div>`;
    }).join('');
    const top = counts.indexOf(Math.max(...counts));
    fb.className = 'game-feedback';
    fb.innerHTML = `擲了 <b>${rolls}</b> 次${rolls ? `，最常出現的是 ${top} 點（${counts[top]} 次）` : ''}。<br>
      理論上 7 點的組合最多：6 種（1/6）。`;
  };

  const roll = (times = 1) => {
    for (let i = 0; i < times; i++) {
      const a = ctx.rng.int(1, 6);
      const b = ctx.rng.int(1, 6);
      counts[a + b]++;
      rolls++;
      if (times === 1) {
        d1.textContent = String(a);
        d2.textContent = String(b);
        sumEl.textContent = `和 = ${a + b}（理論有 ${6 - Math.abs(a + b - 7)} 種組合）`;
        if (a + b === 7) hud.hit();
      }
    }
    draw();
  };

  stage.querySelector('#dc-roll').addEventListener('click', () => roll(1));
  stage.querySelector('#dc-hundred').addEventListener('click', () => roll(100));
  stage.querySelector('#dc-reset').addEventListener('click', () => {
    counts.fill(0);
    rolls = 0;
    d1.textContent = '?';
    d2.textContent = '?';
    sumEl.textContent = '和 = ?';
    draw();
  });

  draw();
  note(ctx, '概率 = 符合條件的組合數 ÷ 全部組合數（36）。', '');
}
