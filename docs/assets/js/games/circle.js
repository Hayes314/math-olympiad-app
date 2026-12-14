// 圓與扇形：拉動半徑與圓心角

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  let r = 5;
  let deg = 90;

  stage.innerHTML = `
    <p class="game-hint">拉動半徑和圓心角，看看扇形面積與弧長怎樣改變。</p>
    <div class="game-stage-inner"><svg id="ci-svg" viewBox="0 0 400 260" class="game-svg" role="img" aria-label="扇形"></svg></div>
    <div class="game-sliders">
      <label class="game-slider"><span>半徑</span><input id="ci-r" type="range" min="2" max="9" value="5"><b id="ci-rv">5</b></label>
      <label class="game-slider"><span>圓心角</span><input id="ci-d" type="range" min="30" max="360" step="30" value="90"><b id="ci-dv">90°</b></label>
    </div>
    <div class="game-feedback" id="ci-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#ci-svg');
  const fb = stage.querySelector('#ci-fb');
  let target = 60;
  let roundDone = false;
  const hud = createHud(stage, {
    total: 3,
    onRestart() {
      newTarget();
    },
  });
  const newTarget = () => {
    const current = (Math.PI * r * r * deg) / 360;
    let guard = 0;
    do {
      target = 40 + ctx.rng.int(0, 16) * 10;
    } while (Math.abs(current - target) <= 2 && guard++ < 30);
    roundDone = false;
    hud.task(`令扇形面積大約 ${target}（±2）`);
  };

  const draw = () => {
    const cx = 130;
    const cy = 130;
    const rad = r * 11;
    const a0 = -Math.PI / 2;
    const a1 = a0 + (deg * Math.PI) / 180;
    const x0 = cx + Math.cos(a0) * rad;
    const y0 = cy + Math.sin(a0) * rad;
    const x1 = cx + Math.cos(a1) * rad;
    const y1 = cy + Math.sin(a1) * rad;
    const large = deg > 180 ? 1 : 0;
    svg.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${rad}" class="circle-guide"/>
      <path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${rad},${rad} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" class="sector"/>
      <text x="${cx}" y="${cy + rad + 24}" class="game-svg-label" text-anchor="middle">半徑 ${r}</text>
    `;
    const area = (Math.PI * r * r * deg) / 360;
    const arc = (2 * Math.PI * r * deg) / 360;
    if (Math.abs(area - target) <= 2 && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 3) window.setTimeout(newTarget, 600);
    }
    fb.className = 'game-feedback';
    fb.innerHTML = `
      圓面積 = π × ${r}² = ${(Math.PI * r * r).toFixed(2)}<br>
      扇形面積 = π × ${r}² × ${deg}/360 ≈ <b>${area.toFixed(2)}</b><br>
      弧長 = 2π × ${r} × ${deg}/360 ≈ <b>${arc.toFixed(2)}</b>`;
  };

  stage.querySelector('#ci-r').addEventListener('input', (e) => {
    r = Number(e.target.value);
    stage.querySelector('#ci-rv').textContent = String(r);
    draw();
  });
  stage.querySelector('#ci-d').addEventListener('input', (e) => {
    deg = Number(e.target.value);
    stage.querySelector('#ci-dv').textContent = `${deg}°`;
    draw();
  });

  newTarget();
  draw();
  note(ctx, '扇形就是圓的一個分數：圓心角 ÷ 360。', '');
}
