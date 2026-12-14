// 格點路徑：只可向右或向上，走到終點

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  const m = Math.max(2, Math.min(5, Number(cfg.m) || 3));
  const n = Math.max(2, Math.min(5, Number(cfg.n) || 3));
  const gap = 260 / Math.max(m, n);
  const ox = 70;
  const oy = 170;
  let path = [[0, 0]];
  let done = false;

  stage.innerHTML = `
    <p class="game-hint">由左下角開始，只可向右或向上，走到右上角。數一數你走了幾步。</p>
    <div class="game-stage-inner"><svg id="gd-svg" viewBox="0 0 400 210" class="game-svg" role="img" aria-label="格點"></svg></div>
    <div class="game-row game-center">
      <button class="btn subtle" id="gd-undo" type="button">退回一步</button>
      <button class="btn ghost" id="gd-reset" type="button">重設</button>
      <button class="btn ghost" id="gd-count" type="button">路線總數</button>
    </div>
    <div class="game-feedback" id="gd-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#gd-svg');
  const fb = stage.querySelector('#gd-fb');
  const hud = createHud(stage, {
    total: 3,
    onRestart() {
      path = [[0, 0]];
      done = false;
      draw();
    },
  });
  hud.task('由左下角走到右上角');
  const pos = (c, r) => [ox + c * gap, oy - r * gap];

  const routes = () => {
    let r = 1;
    for (let i = 1; i <= m; i++) r = (r * (n + i)) / i;
    return Math.round(r);
  };

  const draw = () => {
    let grid = '';
    for (let c = 0; c <= m; c++) {
      for (let r = 0; r <= n; r++) {
        const [x, y] = pos(c, r);
        grid += `<circle cx="${x}" cy="${y}" r="4" class="dot"/>`;
      }
    }
    let lines = '';
    for (let i = 1; i < path.length; i++) {
      const [x1, y1] = pos(...path[i - 1]);
      const [x2, y2] = pos(...path[i]);
      lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="path"/>`;
    }
    const [sx, sy] = pos(0, 0);
    const [ex, ey] = pos(m, n);
    svg.innerHTML = `
      ${grid}
      <circle cx="${sx}" cy="${sy}" r="7" class="dot-start"/>
      <circle cx="${ex}" cy="${ey}" r="7" class="dot-end"/>
      ${lines}
      ${path.map(([c, r]) => { const [x, y] = pos(c, r); return `<circle cx="${x}" cy="${y}" r="5" class="path-dot"/>`; }).join('')}
    `;
    svg.querySelectorAll('circle.dot').forEach((dot, i) => {
      const c = i % (m + 1);
      const r = Math.floor(i / (m + 1));
      dot.style.cursor = 'pointer';
      dot.addEventListener('click', () => move(c, r));
    });
  };

  const move = (c, r) => {
    if (done) return;
    const [pc, pr] = path[path.length - 1];
    const ok = (c === pc + 1 && r === pr) || (c === pc && r === pr + 1);
    if (!ok) {
      fb.textContent = '只可以走到右邊或上面的點。';
      fb.className = 'game-feedback bad';
      return;
    }
    path.push([c, r]);
    if (c === m && r === n) {
      done = true;
      const steps = path.length - 1;
      fb.className = 'game-feedback ok';
      fb.innerHTML = `到達終點！你走了 <b>${steps}</b> 步${steps === m + n ? '，這是最短路線。' : '。'}<br>最短路線一共有 <b>${routes()}</b> 條（C(${m + n}, ${m})）。`;
      hud.hit();
      if (hud.done < 3) {
        window.setTimeout(() => {
          path = [[0, 0]];
          done = false;
          draw();
        }, 900);
      }
    } else {
      fb.textContent = `已走 ${path.length - 1} 步。`;
      fb.className = 'game-feedback';
    }
    draw();
  };

  stage.querySelector('#gd-undo').addEventListener('click', () => {
    if (path.length > 1 && !done) {
      path.pop();
      draw();
    }
  });
  stage.querySelector('#gd-reset').addEventListener('click', () => {
    path = [[0, 0]];
    done = false;
    fb.textContent = '';
    fb.className = 'game-feedback';
    draw();
  });
  stage.querySelector('#gd-count').addEventListener('click', () => {
    fb.className = 'game-feedback ok';
    fb.innerHTML = `由左下到右上，共要走 ${m} 步向右、${n} 步向上。路線數 = C(${m + n}, ${m}) = <b>${routes()}</b>。`;
  });

  draw();
  note(ctx, '每一步只能右或上，路線數就是「選哪幾步向右」。', '');
}
