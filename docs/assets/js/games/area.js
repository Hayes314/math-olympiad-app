// 面積與周長：拉動底和高，看方格

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const shape = cfg.shape === 'triangle' ? 'triangle' : cfg.shape === 'parallelogram' ? 'parallelogram' : 'rect';
  let w = 6;
  let h = 4;

  stage.innerHTML = `
    <p class="game-hint">拉動底和高，數一數方格，看看面積公式怎樣來。</p>
    <div class="game-stage-inner"><svg id="ar-svg" viewBox="0 0 400 260" class="game-svg" role="img" aria-label="面積圖形"></svg></div>
    <div class="game-sliders">
      <label class="game-slider"><span>底</span><input id="ar-w" type="range" min="2" max="10" value="6"><b id="ar-wv">6</b></label>
      <label class="game-slider"><span>高</span><input id="ar-h" type="range" min="2" max="8" value="4"><b id="ar-hv">4</b></label>
    </div>
    <div class="game-feedback" id="ar-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#ar-svg');
  const fb = stage.querySelector('#ar-fb');
  let target = 0;
  let roundDone = false;

  const areaOf = (ww, hh) => (shape === 'triangle' ? (ww * hh) / 2 : ww * hh);
  const hud = createHud(stage, {
    total: 4,
    onRestart() {
      newTarget();
    },
  });

  const newTarget = () => {
    let ww = 2 + ctx.rng.int(0, 8);
    let hh = 2 + ctx.rng.int(0, 6);
    if (shape === 'triangle' && (ww * hh) % 2 === 1) hh += 1;
    target = areaOf(ww, hh);
    let guard = 0;
    while (target === areaOf(w, h) && guard++ < 30) {
      ww = 2 + ctx.rng.int(0, 8);
      hh = 2 + ctx.rng.int(0, 6);
      if (shape === 'triangle' && (ww * hh) % 2 === 1) hh += 1;
      target = areaOf(ww, hh);
    }
    roundDone = false;
    hud.task(`令面積等於 ${target}`);
  };

  const draw = () => {
    const U = Math.min(40, 300 / Math.max(w, 8));
    const ox = 60;
    const oy = 210;
    let dots = '';
    for (let x = 0; x <= w; x++) {
      for (let y = 0; y <= h; y++) {
        dots += `<circle cx="${ox + x * U}" cy="${oy - y * U}" r="1.8" class="dot"/>`;
      }
    }
    let shapeEl = '';
    if (shape === 'triangle') {
      shapeEl = `<polygon points="${ox},${oy} ${ox + w * U},${oy} ${ox},${oy - h * U}" class="tri-shape"/>`;
    } else if (shape === 'parallelogram') {
      shapeEl = `<polygon points="${ox},${oy} ${ox + w * U},${oy} ${ox + w * U + 30},${oy - h * U} ${ox + 30},${oy - h * U}" class="tri-shape"/>`;
    } else {
      shapeEl = `<rect x="${ox}" y="${oy - h * U}" width="${w * U}" height="${h * U}" class="tri-shape"/>`;
    }
    svg.innerHTML = `${dots}${shapeEl}`;
    const area = shape === 'triangle' ? (w * h) / 2 : w * h;
    if (area === target && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 4) window.setTimeout(newTarget, 600);
    }
    const per = shape === 'rect' ? 2 * (w + h) : null;
    fb.className = 'game-feedback ok';
    fb.innerHTML =
      shape === 'triangle'
        ? `三角形面積 = 底 × 高 ÷ 2 = ${w} × ${h} ÷ 2 = <b>${area}</b>`
        : shape === 'parallelogram'
          ? `平行四邊形面積 = 底 × 高 = ${w} × ${h} = <b>${area}</b>`
          : `長方形面積 = 長 × 寬 = ${w} × ${h} = <b>${area}</b>${per ? `，周長 = (${w} + ${h}) × 2 = ${per}` : ''}`;
  };

  stage.querySelector('#ar-w').addEventListener('input', (e) => {
    w = Number(e.target.value);
    stage.querySelector('#ar-wv').textContent = String(w);
    draw();
  });
  stage.querySelector('#ar-h').addEventListener('input', (e) => {
    h = Number(e.target.value);
    stage.querySelector('#ar-hv').textContent = String(h);
    draw();
  });

  newTarget();
  draw();
  note(ctx, '面積單位是「平方」，周長單位是「長度」。', '');
}
