import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Window } from 'happy-dom';

const win = new Window({ url: 'https://example.test/' });
globalThis.window = win;
globalThis.document = win.document;
globalThis.location = win.location;
globalThis.localStorage = win.localStorage;
globalThis.HTMLElement = win.HTMLElement;
globalThis.Node = win.Node;

document.body.innerHTML = `
  <header><nav class="nav">
    <a href="#/" data-nav="home"></a><a href="#/wrongs" data-nav="wrongs"></a><a href="#/settings" data-nav="settings"></a>
  </nav></header>
  <main id="app"></main><span id="build-info"></span>`;

const curriculum = JSON.parse(readFileSync(new URL('../docs/content/curriculum.json', import.meta.url), 'utf8'));
const gamesData = JSON.parse(readFileSync(new URL('../docs/content/games.json', import.meta.url), 'utf8'));

const topics = new Map();
const lessons = new Map();
for (const f of readdirSync(new URL('../docs/content/topics/', import.meta.url))) {
  for (const t of JSON.parse(readFileSync(new URL(`../docs/content/topics/${f}`, import.meta.url), 'utf8'))) topics.set(t.id, t);
}
for (const f of readdirSync(new URL('../docs/content/lessons/', import.meta.url))) {
  for (const l of JSON.parse(readFileSync(new URL(`../docs/content/lessons/${f}`, import.meta.url), 'utf8'))) lessons.set(l.id, l);
}
const index = new Map();
for (const grade of curriculum.grades) {
  for (const strand of grade.strands) {
    for (const t of strand.topics) index.set(t.id, { ...t, gradeName: grade.name, strandName: strand.name });
  }
}
const games = new Map(Object.entries(gamesData.games));

const ui = await import('../docs/assets/js/ui.js');
const app = document.getElementById('app');

test('121 個課題頁都渲染得出教材與遊戲', () => {
  ui.init({ curriculum, topics, lessons, games, index, missing: [] });
  assert.equal(lessons.size, 121);
  for (const id of index.keys()) {
    location.hash = `#/topic/${id}`;
    ui.__route();
    assert.ok(app.querySelector('.lesson'), `${id} 缺教材`);
    assert.ok(app.querySelector('.game-card'), `${id} 缺遊戲`);
    assert.ok(app.querySelector('[data-action="start"]'), `${id} 缺開始練習`);
    assert.ok(!app.textContent.includes('載入失敗'), `${id} 遊戲載入失敗`);
  }
});
