// 遊戲註冊表

import * as balance from './balance.js';
import * as pattern from './pattern.js';
import * as count from './count.js';
import * as grid from './grid.js';
import * as cubes from './cubes.js';
import * as fraction from './fraction.js';
import * as triangle from './triangle.js';
import * as graph from './function.js';
import * as sieve from './sieve.js';
import * as dice from './dice.js';
import * as circle from './circle.js';
import * as area from './area.js';
import * as numberline from './numberline.js';
import * as venn from './venn.js';
import * as quickfire from './quickfire.js';

const GAMES = { balance, pattern, count, grid, cubes, fraction, triangle, graph, sieve, dice, circle, area, numberline, venn, quickfire };

export function mountGame(kind, stage, cfg, ctx) {
  const g = GAMES[kind] || GAMES.quickfire;
  try {
    g.mount(stage, cfg || {}, ctx);
  } catch (err) {
    console.error(err);
    stage.innerHTML = '<p class="muted small">這個互動遊戲載入失敗，請重新整理。</p>';
  }
}

export const GAME_KINDS = Object.keys(GAMES);
