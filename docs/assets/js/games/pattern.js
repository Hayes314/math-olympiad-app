// 數列規律：找出下一個數

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const mode = cfg.mode === 'period' ? 'period' : 'sequence';
  let answer = 0;
  let shown = [];

  stage.innerHTML = `
    <p class="game-hint">${mode === 'period' ? '看看循環，算出指定位置是甚麼。' : '看看數列每次加減多少，填下一個數。'}</p>
    <div class="game-terms" id="pt-terms"></div>
    <div class="game-row">
      <input id="pt-input" type="text" inputmode="numeric" autocomplete="off" placeholder="答案" aria-label="答案">
      <button class="btn" id="pt-check" type="button">檢查</button>
      <button class="btn ghost" id="pt-new" type="button">換一題</button>
    </div>
    <div class="game-feedback" id="pt-fb" role="status"></div>
  `;

  const termsEl = stage.querySelector('#pt-terms');
  const input = stage.querySelector('#pt-input');
  const fb = stage.querySelector('#pt-fb');
  const hud = createHud(stage, {
    total: 5,
    onRestart() {
      gen();
    },
  });
  hud.task('答對 5 條數列');

  const gen = () => {
    fb.textContent = '';
    fb.className = 'game-feedback';
    input.value = '';
    if (mode === 'period') {
      const t = 2 + ctx.rng.int(0, 2);
      const n = 10 + ctx.rng.int(0, 20);
      shown = Array.from({ length: 6 }, (_, i) => (i % t) + 1);
      answer = ((n - 1) % t) + 1;
      termsEl.innerHTML = `${shown.join('、')} …<div class="term-ask">第 ${n} 個是多少？</div>`;
    } else {
      const s = 1 + ctx.rng.int(0, 6);
      const d = 2 + ctx.rng.int(0, 4);
      shown = [0, 1, 2, 3].map((i) => s + i * d);
      answer = s + 4 * d;
      termsEl.innerHTML = `${shown.join('、')}、<b>?</b>`;
    }
    note(ctx, '口訣：先找「相差」，再看「餘數」。', '');
  };

  const checkIt = () => {
    const v = input.value.trim();
    if (!v) return;
    if (Number(v) === answer) {
      fb.textContent = '✓ 答對了！';
      fb.className = 'game-feedback ok';
      hud.hit();
      if (hud.done < 5) window.setTimeout(gen, 800);
      else input.disabled = true;
    } else {
      fb.textContent = `✗ 正確答案是 ${answer}，再想想。`;
      fb.className = 'game-feedback bad';
      hud.miss();
    }
  };

  stage.querySelector('#pt-check').addEventListener('click', checkIt);
  stage.querySelector('#pt-new').addEventListener('click', gen);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkIt();
  });

  gen();
}
