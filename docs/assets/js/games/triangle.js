// 三角形：拖動頂點，看內角和與重心

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const showCentroid = cfg.mode !== 'angles';
  const pts = [[90, 210], [310, 210], [200, 70]];

  stage.innerHTML = `
    <p class="game-hint">拖動三個頂點：內角和永遠是 180°，重心會跟着移動。</p>
    <div class="game-stage-inner">
      <svg id="tg-svg" viewBox="0 0 400 270" class="game-svg" role="img" aria-label="可拖動的三角形"></svg>
    </div>
    <div class="game-feedback" id="tg-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#tg-svg');
  const fb = stage.querySelector('#tg-fb');
  let target = 60;
  let roundDone = false;
  const hud = createHud(stage, {
    total: 4,
    onRestart() {
      newTarget();
      draw();
    },
  });
  const newTarget = () => {
    let guard = 0;
    do {
      target = 35 + ctx.rng.int(0, 15) * 5;
    } while (Math.abs(angleAt(pts[0], pts[1], pts[2]) - target) <= 5 && guard++ < 30);
    roundDone = false;
    hud.task(`令左下角的角大約 ${target}°（±5°）`);
  };

  const angleAt = (p, q, r) => {
    const v1 = [q[0] - p[0], q[1] - p[1]];
    const v2 = [r[0] - p[0], r[1] - p[1]];
    const dot = v1[0] * v2[0] + v1[1] * v2[1];
    const m = Math.hypot(...v1) * Math.hypot(...v2) || 1;
    return (Math.acos(Math.max(-1, Math.min(1, dot / m))) * 180) / Math.PI;
  };

  const draw = () => {
    const [A, B, C] = pts;
    const cx = (A[0] + B[0] + C[0]) / 3;
    const cy = (A[1] + B[1] + C[1]) / 3;
    let medians = '';
    if (showCentroid) {
      medians = pts
        .map((p, i) => {
          const q = pts[(i + 1) % 3];
          const r = pts[(i + 2) % 3];
          const mid = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2];
          return `<line x1="${p[0]}" y1="${p[1]}" x2="${mid[0]}" y2="${mid[1]}" class="median"/>`;
        })
        .join('');
    }
    const angles = pts.map((p, i) => angleAt(p, pts[(i + 1) % 3], pts[(i + 2) % 3]));
    fb.className = 'game-feedback';
    fb.innerHTML =
      `三個角：${angles.map((a) => a.toFixed(0)).join('°、')}°　合計 <b>${angles.reduce((x, y) => x + y, 0).toFixed(0)}°</b>` +
      (showCentroid ? '<br>三條中線交於重心（橙點）。' : '');
    if (Math.abs(angles[0] - target) <= 5 && !roundDone) {
      roundDone = true;
      hud.hit();
      if (hud.done < 4) window.setTimeout(newTarget, 700);
    }

    svg.innerHTML = `
      <polygon points="${pts.map((p) => p.join(',')).join(' ')}" class="tri-shape"/>
      ${medians}
      ${showCentroid ? `<circle cx="${cx}" cy="${cy}" r="5" class="centroid"/>` : ''}
      ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="10" class="vertex" data-i="${i}"/>`).join('')}
    `;

    const wrap = svg.closest('.game-stage-inner');
    if (wrap && !wrap.dataset.zoomHooked) {
      wrap.dataset.zoomHooked = '1';
      wrap.addEventListener('zoomstart', () => {
        if (wrap._cancelDrag) wrap._cancelDrag();
      });
    }
    const toSvg = (evt) => {
      try {
        if (svg.getScreenCTM && svg.createSVGPoint) {
          const pt = svg.createSVGPoint();
          pt.x = evt.clientX;
          pt.y = evt.clientY;
          const m = svg.getScreenCTM();
          if (m) {
            const p = pt.matrixTransform(m.inverse());
            return [p.x, p.y];
          }
        }
      } catch {
        /* fallback */
      }
      const r = svg.getBoundingClientRect();
      return [((evt.clientX - r.left) / (r.width || 1)) * 400, ((evt.clientY - r.top) / (r.height || 1)) * 270];
    };

    svg.querySelectorAll('.vertex').forEach((v) => {
      v.addEventListener('pointerdown', (e) => {
        const i = Number(v.dataset.i);
        const move = (evt) => {
          const [x, y] = toSvg(evt);
          pts[i] = [Math.max(20, Math.min(380, x)), Math.max(20, Math.min(250, y))];
          draw();
        };
        const up = () => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          if (wrap) wrap._cancelDrag = null;
        };
        if (wrap) wrap._cancelDrag = up;
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        e.preventDefault();
      });
    });
  };

  newTarget();
  draw();
  note(ctx, '三角形內角和是 180°，與形狀無關。', '');
}
