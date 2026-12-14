// 數圖形：拉動點數，看線段／角怎樣增加

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const mode = cfg.mode === 'angles' ? 'angles' : 'segments';
  let n = 4;
  let revealed = false;

  stage.innerHTML = `
    <p class="game-hint">${mode === 'angles' ? '拖動滑桿改變射線數，看看角有多少個。' : '拖動滑桿改變點的數目，看看線段有多少條。'}</p>
    <div class="game-stage-inner"><svg id="ct-svg" viewBox="0 0 400 200" class="game-svg" role="img" aria-label="圖形"></svg></div>
    <div class="game-row game-center">
      <span class="game-meta">數目</span>
      <input id="ct-range" type="range" min="2" max="7" value="4" aria-label="點或射線的數目">
      <span class="game-meta" id="ct-n">4</span>
    </div>
    <div class="game-row game-center">
      <input id="ct-answer" type="text" inputmode="numeric" placeholder="你數到幾個？" aria-label="答案">
      <button class="btn" id="ct-check" type="button">檢查</button>
      <button class="btn subtle" id="ct-reveal" type="button">顯示算法</button>
    </div>
    <div class="game-feedback" id="ct-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#ct-svg');
  const range = stage.querySelector('#ct-range');
  const nEl = stage.querySelector('#ct-n');
  const fb = stage.querySelector('#ct-fb');
  const answerEl = stage.querySelector('#ct-answer');
  const hud = createHud(stage, {
    total: 5,
    onRestart() {
      n = 4;
      range.value = '4';
      revealed = false;
      draw();
    },
  });
  hud.task(mode === 'angles' ? '數出正確的角數' : '數出正確的線段數');

  const total = () => (n * (n - 1)) / 2;

  const draw = () => {
    nEl.textContent = n;
    if (mode === 'angles') {
      const rays = Array.from({ length: n }, (_, i) => {
        const a = (-90 + (i * 120) / Math.max(1, n - 1)) * (Math.PI / 180);
        const x = 200 + Math.cos(a) * 130;
        const y = 160 + Math.sin(a) * 130;
        return `<line x1="200" y1="160" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="ray"/>`;
      }).join('');
      svg.innerHTML = `<circle cx="200" cy="160" r="4" class="dot"/>${rays}<text x="200" y="190" class="game-svg-label" text-anchor="middle">${n} 條射線</text>`;
    } else {
      const pts = Array.from({ length: n }, (_, i) => 40 + (i * 320) / Math.max(1, n - 1));
      const dots = pts.map((x) => `<circle cx="${x}" cy="100" r="6" class="dot"/>`).join('');
      svg.innerHTML = `<line x1="30" y1="100" x2="370" y2="100" class="ray"/>${dots}<text x="200" y="150" class="game-svg-label" text-anchor="middle">${n} 個點</text>`;
    }
    fb.className = 'game-feedback';
    if (revealed) {
      fb.innerHTML = `每兩${mode === 'angles' ? '條射線' : '個點'}配一次：${n} × ${n - 1} ÷ 2 = <b>${total()}</b>`;
      fb.className = 'game-feedback ok';
    } else {
      fb.textContent = `你估有幾${mode === 'angles' ? '個角' : '條線段'}？`;
    }
  };

  stage.querySelector('#ct-check').addEventListener('click', () => {
    const v = Number(answerEl.value.trim());
    if (!answerEl.value.trim()) return;
    if (v === total()) {
      fb.textContent = `✓ 正確，是 ${total()} 個！`;
      fb.className = 'game-feedback ok';
      hud.hit();
      answerEl.value = '';
      if (hud.done < 5) {
        n = 2 + ctx.rng.int(0, 5);
        range.value = String(n);
        revealed = false;
        draw();
      }
    } else {
      fb.textContent = '✗ 再數一次，試試「先數基本，再數組合」。';
      fb.className = 'game-feedback bad';
      hud.miss();
    }
  });

  stage.querySelector('#ct-reveal').addEventListener('click', () => {
    revealed = !revealed;
    draw();
  });
  range.addEventListener('input', () => {
    n = Number(range.value);
    revealed = false;
    draw();
  });

  draw();
  note(ctx, '有序地數：先數基本，再數組合，才不會重複。', '');
}
