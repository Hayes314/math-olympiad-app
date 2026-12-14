import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const win = new Window({ url: 'https://example.test/' });
globalThis.window = win;
globalThis.document = win.document;
globalThis.location = win.location;
globalThis.HTMLElement = win.HTMLElement;
globalThis.Node = win.Node;

const { mountGame } = await import('../docs/assets/js/games/index.js');
const { RNG } = await import('../docs/assets/js/core.js');

const g1 = JSON.parse(readFileSync(new URL('../docs/content/topics/g1.json', import.meta.url), 'utf8'));
const topic = g1.find((t) => t.id === 'g1.algebra.add-sub-20');

const CASES = [
  ['balance', {}],
  ['pattern', {}],
  ['count', {}],
  ['grid', { m: 3, n: 2 }],
  ['cubes', { cols: 3 }],
  ['fraction', {}],
  ['triangle', {}],
  ['graph', { type: 'quadratic' }],
  ['sieve', { n: 30 }],
  ['dice', {}],
  ['circle', {}],
  ['area', { shape: 'triangle' }],
  ['numberline', { mode: 'inequality' }],
  ['venn', { total: 40 }],
  ['quickfire', { count: 2, timer: false }],
];

test('每個遊戲都載入得成功並有內容', () => {
  for (const [kind, cfg] of CASES) {
    const stage = document.createElement('div');
    document.body.appendChild(stage);
    let noteText = '';
    mountGame(kind, stage, cfg, {
      rng: new RNG(7),
      topic,
      note: (t) => { noteText = t; },
    });
    assert.ok(stage.textContent.trim().length > 0, `${kind} 沒有內容`);
    if (kind !== 'quickfire') assert.ok(stage.querySelector('.hud'), `${kind} 缺 HUD`);
    if (kind !== 'quickfire') assert.ok(stage.querySelector('.hud-task').textContent.includes('任務'), `${kind} 缺任務`);
    assert.ok(!stage.textContent.includes('載入失敗'), `${kind} 載入失敗`);
    stage.remove();
  }
});

test('遊戲設定覆蓋 121 課題且種類有效', () => {
  const data = JSON.parse(readFileSync(new URL('../docs/content/games.json', import.meta.url), 'utf8'));
  const ids = Object.keys(data.games);
  assert.equal(ids.length, 121);
  for (const [id, g] of Object.entries(data.games)) {
    assert.ok(typeof g.kind === 'string', `${id} 缺 kind`);
  }
});
