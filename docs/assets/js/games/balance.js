// 天平遊戲：加減橙，令天平平衡

import { note } from './util.js';
import { createHud } from './hud.js';

export function mount(stage, cfg, ctx) {
  let ratio = Number(cfg.ratio) || 3;
  let oranges = 0;
  const item = cfg.item || '蘋果';
  const unit = cfg.unit || '橙';

  stage.innerHTML = `
    <p class="game-hint">左邊有 1 個${item}。加${unit}到右邊，令天平平衡。</p>
    <div class="game-stage-inner">
      <svg id="bal-svg" viewBox="0 0 400 230" class="game-svg" role="img" aria-label="天平"></svg>
    </div>
    <div class="game-row game-center">
      <button class="btn subtle" id="bal-minus" type="button">−</button>
      <span class="game-meta" id="bal-count">0 個${unit}</span>
      <button class="btn subtle" id="bal-plus" type="button">＋</button>
      <button class="btn ghost" id="bal-reset" type="button">重設</button>
    </div>
    <div class="game-feedback" id="bal-fb" role="status"></div>
  `;

  const svg = stage.querySelector('#bal-svg');
  const countEl = stage.querySelector('#bal-count');
  const fb = stage.querySelector('#bal-fb');
  let roundDone = false;

  const hud = createHud(stage, {
    total: 5,
    onRestart() {
      ratio = 2 + ctx.rng.int(0, 2);
      oranges = 0;
      roundDone = false;
      draw();
    },
  });
  hud.task('加橙，令天平平衡');

  const newRound = () => {
    ratio = 2 + ctx.rng.int(0, 2);
    oranges = 0;
    roundDone = false;
    draw();
  };

  const draw = () => {
    const tilt = Math.max(-13, Math.min(13, (oranges - ratio) * 3.5));
    const fruits = Array.from({ length: Math.min(oranges, 9) }, (_, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      return `<circle cx="${300 + (col - 1) * 15}" cy="${104 - row * 13}" r="9" class="fruit"/>`;
    }).join('');

    svg.innerHTML = `
      <polygon points="190,196 210,196 200,70" class="stand"/>
      <rect x="160" y="196" width="80" height="9" rx="4" class="stand"/>
      <g transform="rotate(${tilt} 200 70)">
        <line x1="95" y1="70" x2="305" y2="70" class="beam"/>
        <line x1="95" y1="70" x2="95" y2="108" class="string"/>
        <line x1="305" y1="70" x2="305" y2="108" class="string"/>
        <ellipse cx="95" cy="112" rx="42" ry="9" class="pan"/>
        <ellipse cx="305" cy="112" rx="42" ry="9" class="pan"/>
        <circle cx="95" cy="98" r="10" class="apple"/>
        <text x="95" y="140" class="pan-label" text-anchor="middle">${item} × 1</text>
        ${fruits}
        <text x="305" y="140" class="pan-label" text-anchor="middle">${unit} × ${oranges}</text>
      </g>
    `;
    countEl.textContent = `${oranges} 個${unit}`;
    fb.className = 'game-feedback';
    if (oranges === ratio) {
      fb.textContent = `✓ 平衡了！1 個${item} = ${ratio} 個${unit}。`;
      fb.className = 'game-feedback ok';
      if (!roundDone) {
        roundDone = true;
        hud.hit();
        if (hud.done < 5) window.setTimeout(newRound, 650);
      }
    } else if (oranges > ratio) {
      fb.textContent = `右邊太重，拿走一些${unit}。`;
      fb.className = 'game-feedback bad';
    } else if (oranges > 0) {
      fb.textContent = `右邊還不夠重，再加${unit}。`;
    } else {
      fb.textContent = '天平向右傾斜，加一些吧。';
    }
  };

  stage.querySelector('#bal-plus').addEventListener('click', () => {
    oranges = Math.min(ratio + 4, oranges + 1);
    draw();
  });
  stage.querySelector('#bal-minus').addEventListener('click', () => {
    oranges = Math.max(0, oranges - 1);
    draw();
  });
  stage.querySelector('#bal-reset').addEventListener('click', () => {
    oranges = 0;
    draw();
  });

  draw();
  note(ctx, '先估一估：1 個蘋果大約等於幾個橙？', '');
}
