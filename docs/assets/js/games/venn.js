// 文氏圖：兩量容斥

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  let A = 18;
  let B = 15;
  let both = 6;
  const total = Number(cfg.total) || 40;

  stage.innerHTML = `
    <p class="game-hint">拉動三個數字，看看「至少一樣」和「只喜歡一樣」怎樣算。</p>
    <div class="game-stage-inner"><svg id="vn-svg" viewBox="0 0 400 230" class="game-svg" role="img" aria-label="文氏圖"></svg></div>
    <div class="game-sliders">
      <label class="game-slider"><span>A</span><input id="vn-a" type="range" min="0" max="30" value="18"><b id="vn-av">18</b></label>
      <label class="game-slider"><span>B</span><input id="vn-b" type="range" min="0" max="30" value="15"><b id="vn-bv">15</b></label>
      <label class="game-slider"><span>兩樣</span><input id="vn-c" type="range" min="0" max="15" value="6"><b id="vn-cv">6</b></label>
    </div>
    <div class="game-feedback" id="vn-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#vn-svg');
  const fb = stage.querySelector('#vn-fb');
  let target = 25;
  let roundDone = false;
  const hud = createHud(stage, {
    total: 3,
    onRestart() {
      newTarget();
    },
  });
  const newTarget = () => {
    let guard = 0;
    do {
      target = 10 + ctx.rng.int(0, 18);
    } while (A + B - both === target && guard++ < 30);
    roundDone = false;
    hud.task(`令「至少一樣」等於 ${target} 人`);
  };

  const draw = () => {
    both = Math.min(both, A, B);
    svg.innerHTML = `
      <circle cx="165" cy="105" r="78" class="venn-a"/>
      <circle cx="245" cy="105" r="78" class="venn-b"/>
      <text x="120" y="105" class="venn-label" text-anchor="middle">${A - both}</text>
      <text x="200" y="105" class="venn-label" text-anchor="middle">${both}</text>
      <text x="290" y="105" class="venn-label" text-anchor="middle">${B - both}</text>
      <text x="115" y="28" class="venn-name" text-anchor="middle">A = ${A}</text>
      <text x="290" y="28" class="venn-name" text-anchor="middle">B = ${B}</text>
    `;
    const union = A + B - both;
    const onlyA = A - both;
    const onlyB = B - both;
    const neither = Math.max(0, total - union);
    fb.className = 'game-feedback ok';
    fb.innerHTML =
      `至少一樣 = ${A} + ${B} − ${both} = <b>${union}</b><br>` +
      `只喜歡 A = ${onlyA}，只喜歡 B = ${onlyB}，兩樣都不喜歡 = ${total} − ${union} = <b>${neither}</b>`;
    if (union === target && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 3) window.setTimeout(newTarget, 600);
    }
  };

  for (const [id, vid, set] of [
    ['#vn-a', '#vn-av', (v) => (A = v)],
    ['#vn-b', '#vn-bv', (v) => (B = v)],
    ['#vn-c', '#vn-cv', (v) => (both = v)],
  ]) {
    const el = stage.querySelector(id);
    el.addEventListener('input', (e) => {
      set(Number(e.target.value));
      stage.querySelector(vid).textContent = e.target.value;
      draw();
    });
  }

  newTarget();
  draw();
  note(ctx, '先加兩圈，重疊的部分被算了兩次，所以要減一次。', '');
}
