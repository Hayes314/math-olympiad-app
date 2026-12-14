// 分數條：拉動分子分母，比較兩個分數

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  let a = 1, b = 2, c = 1, d = 3;

  stage.innerHTML = `
    <p class="game-hint">拖動滑桿改變兩個分數，看看哪一個較大。</p>
    <div class="frac-game">
      <div class="frac-block">
        <div class="frac-name" id="fg-a"></div>
        <div class="frac-bar" id="fg-bar-a"></div>
        <div class="frac-sliders">
          <label>分子 <input id="fg-an" type="range" min="0" max="8" value="1"></label>
          <label>分母 <input id="fg-ad" type="range" min="1" max="8" value="2"></label>
        </div>
      </div>
      <div class="frac-block">
        <div class="frac-name" id="fg-b"></div>
        <div class="frac-bar" id="fg-bar-b"></div>
        <div class="frac-sliders">
          <label>分子 <input id="fg-cn" type="range" min="0" max="8" value="1"></label>
          <label>分母 <input id="fg-cd" type="range" min="1" max="8" value="3"></label>
        </div>
      </div>
    </div>
    <div class="game-feedback" id="fg-fb" role="status"></div>
  `;

  const barA = stage.querySelector('#fg-bar-a');
  const barB = stage.querySelector('#fg-bar-b');
  const nameA = stage.querySelector('#fg-a');
  const nameB = stage.querySelector('#fg-b');
  const fb = stage.querySelector('#fg-fb');
  let roundDone = false;

  const hud = createHud(stage, {
    total: 4,
    onRestart() {
      randomize();
    },
  });
  hud.task('拉動滑桿，令兩個分數相等');

  const setSlider = (id, value, max) => {
    const el = stage.querySelector(id);
    el.max = String(max);
    el.value = String(value);
  };

  const randomize = () => {
    const b2 = 2 + ctx.rng.int(0, 5);
    const d2 = 2 + ctx.rng.int(0, 5);
    a = ctx.rng.int(0, b2 - 1);
    b = b2;
    c = ctx.rng.int(0, d2 - 1);
    d = d2;
    if (a * d === c * b) c = (c + 1) % d2;
    roundDone = false;
    setSlider('#fg-an', a, b);
    setSlider('#fg-ad', b, 8);
    setSlider('#fg-cn', c, d);
    setSlider('#fg-cd', d, 8);
    draw();
  };

  const bar = (el, num, den) => {
    el.innerHTML = Array.from({ length: den }, (_, i) => `<i class="${i < num ? 'on' : ''}"></i>`).join('');
    el.style.gridTemplateColumns = `repeat(${den}, 1fr)`;
  };

  const draw = () => {
    a = Math.min(a, b);
    c = Math.min(c, d);
    bar(barA, a, b);
    bar(barB, c, d);
    nameA.innerHTML = `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
    nameB.innerHTML = `<span class="frac"><span>${c}</span><span>${d}</span></span>`;
    const left = a * d;
    const right = c * b;
    const sign = left > right ? '>' : left < right ? '<' : '=';
    fb.className = 'game-feedback ok';
    fb.innerHTML = `交叉相乘：${a} × ${d} = ${left}，${c} × ${b} = ${right}　→　${sign}<br>所以 <b>${a}/${b} ${sign} ${c}/${d}</b>`;
    if (left === right && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 4) window.setTimeout(randomize, 800);
    }
  };

  const bind = (id, set, maxOf) => {
    const el = stage.querySelector(id);
    el.addEventListener('input', () => {
      set(Number(el.value));
      const m = maxOf();
      el.max = String(m);
      if (Number(el.value) > m) el.value = String(m);
      draw();
    });
  };

  bind('#fg-an', (v) => (a = v), () => b);
  bind('#fg-ad', (v) => (b = Math.max(1, v)), () => 8);
  bind('#fg-cn', (v) => (c = v), () => d);
  bind('#fg-cd', (v) => (d = Math.max(1, v)), () => 8);

  draw();
  note(ctx, '分母相同比分子；分子相同比分母；都不同就交叉相乘。', '');
}
