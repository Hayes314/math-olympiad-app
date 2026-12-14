// 質數篩：逐個篩走合數，剩下就是質數

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const n = Math.max(20, Math.min(60, Number(cfg.n) || 40));
  const marked = new Set();
  let revealed = false;
  const isPrime = (v) => {
    if (v < 2) return false;
    for (let i = 2; i * i <= v; i++) if (v % i === 0) return false;
    return true;
  };

  stage.innerHTML = `
    <p class="game-hint">點擊數字，把合數篩走（質數不要點）。剩下來的黃色數字就是質數。</p>
    <div class="sieve-grid" id="sv-grid"></div>
    <div class="game-row game-center">
      <button class="btn subtle" id="sv-auto" type="button">自動篩選</button>
      <button class="btn ghost" id="sv-reset" type="button">重設</button>
    </div>
    <div class="game-feedback" id="sv-fb" role="status"></div>
  `;

  const grid = stage.querySelector('#sv-grid');
  const fb = stage.querySelector('#sv-fb');
  let roundDone = false;
  const hud = createHud(stage, {
    total: 3,
    onRestart() {
      marked.clear();
      revealed = false;
      roundDone = false;
      draw();
    },
  });
  hud.task('篩走所有合數，留下質數');

  const draw = () => {
    grid.innerHTML = Array.from({ length: n }, (_, i) => {
      const v = i + 1;
      const cls = marked.has(v) ? 'marked' : revealed && isPrime(v) ? 'prime' : '';
      return `<button class="sieve-cell ${cls}" data-v="${v}" type="button">${v}</button>`;
    }).join('');
    grid.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => toggle(Number(b.dataset.v)));
    });
    const composites = Array.from({ length: n }, (_, i) => i + 1).filter((v) => v > 1 && !isPrime(v));
    if (composites.every((v) => marked.has(v))) {
      revealed = true;
      if (!roundDone) {
        roundDone = true;
        hud.hit();
        if (hud.done < 3) {
          window.setTimeout(() => {
            marked.clear();
            revealed = false;
            roundDone = false;
            draw();
          }, 1000);
        }
      }
    }
    const left = Array.from({ length: n }, (_, i) => i + 1).filter((v) => isPrime(v) && !marked.has(v));
    fb.className = 'game-feedback';
    fb.innerHTML = `已篩走 ${marked.size} 個合數，還在的質數有 ${left.length} 個。`;
  };

  const toggle = (v) => {
    if (v < 2) {
      fb.textContent = '1 不是質數，也不是合數。';
      fb.className = 'game-feedback bad';
      return;
    }
    if (isPrime(v)) {
      fb.textContent = `${v} 是質數，不可以篩走！`;
      fb.className = 'game-feedback bad';
      return;
    }
    if (marked.has(v)) marked.delete(v);
    else marked.add(v);
    draw();
  };

  stage.querySelector('#sv-auto').addEventListener('click', () => {
    for (let i = 2; i <= n; i++) if (!isPrime(i)) marked.add(i);
    revealed = true;
    draw();
    fb.className = 'game-feedback ok';
    fb.innerHTML = `剩下的都是質數：${Array.from({ length: n }, (_, i) => i + 1).filter(isPrime).join('、')}`;
  });
  stage.querySelector('#sv-reset').addEventListener('click', () => {
    marked.clear();
    revealed = false;
    draw();
  });

  draw();
  note(ctx, '由 2 開始，把它的倍數全部篩走，剩下的就是質數。', '');
}
