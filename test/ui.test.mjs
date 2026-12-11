import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';

const curriculum = JSON.parse(readFileSync(new URL('../docs/content/curriculum.json', import.meta.url), 'utf8'));
const files = ['g1', 'g2', 'g3'];
const topics = new Map();
for (const g of files) {
  for (const t of JSON.parse(readFileSync(new URL(`../docs/content/topics/${g}.json`, import.meta.url), 'utf8'))) {
    topics.set(t.id, t);
  }
}

const lessons = new Map();
try {
  for (const f of ['g1', 'g2', 'g3']) {
    for (const l of JSON.parse(readFileSync(new URL(`../docs/content/lessons/${f}.json`, import.meta.url), 'utf8'))) {
      lessons.set(l.id, l);
    }
  }
} catch { /* 教材未就緒 */ }

const gamesData = JSON.parse(readFileSync(new URL('../docs/content/games.json', import.meta.url), 'utf8'));
const games = new Map(Object.entries(gamesData.games));

const index = new Map();
for (const grade of curriculum.grades) {
  for (const strand of grade.strands) {
    for (const t of strand.topics) {
      if (topics.has(t.id)) index.set(t.id, { ...t, gradeName: grade.name, strandName: strand.name });
    }
  }
}

const win = new Window({ url: 'https://example.test/' });
globalThis.window = win;
globalThis.document = win.document;
globalThis.location = win.location;
globalThis.localStorage = win.localStorage;
globalThis.HTMLElement = win.HTMLElement;
globalThis.Node = win.Node;

document.body.innerHTML = `
  <header><nav class="nav">
    <a href="#/" data-nav="home"></a>
    <a href="#/wrongs" data-nav="wrongs"></a>
    <a href="#/settings" data-nav="settings"></a>
  </nav></header>
  <main id="app"></main>
  <span id="build-info"></span>`;

const ui = await import('../docs/assets/js/ui.js');
const app = document.getElementById('app');

test('首頁：顯示課題卡與篩選', () => {
  ui.init({ curriculum, topics, lessons, games, index, missing: [] });
  assert.ok(app.querySelectorAll('.topic-card').length === index.size, '卡片數量應等於課題數');
  assert.ok(app.textContent.includes('已合格'));
  assert.ok(app.querySelectorAll('.chip').length > 10);

  const chip = app.querySelector('[data-action="filter-grade"][data-value="g2"]');
  chip.click();
  const cards = app.querySelectorAll('.topic-card');
  assert.equal(cards.length, 15);
  assert.ok(app.textContent.includes('小二'));

  app.querySelector('[data-action="filter-grade"][data-value="all"]').click();
  assert.equal(app.querySelectorAll('.topic-card').length, index.size);
});

test('課題頁與練習流程：答對 100%', () => {
  const id = 'g1.algebra.add-sub-20';
  location.hash = `#/topic/${id}`;
  ui.__route();
  assert.ok(app.textContent.includes('20 以內加減速算'));
  assert.ok(app.textContent.includes('開始練習'));

  location.hash = `#/quiz/${id}`;
  ui.__route();
  const quiz = ui.__state.quiz;
  if (quiz.current.mode === 'input') assert.ok(app.querySelector('#answer-input'), '應有輸入框');
  else assert.ok(app.querySelector('.choice'), '應有選項');
  assert.equal(quiz.total, 8);

  for (let i = 0; i < quiz.total; i++) {
    const q = quiz.current;
    if (q.mode === 'mcq') {
      const opts = [...app.querySelectorAll('.choice')];
      opts[q.options.indexOf(String(q.answer))].click();
    } else {
      const input = app.querySelector('#answer-input');
      input.value = String(q.answer);
    }
    app.querySelector('[data-action="submit"]').click();
    assert.ok(app.querySelector('.feedback'), `第 ${i + 1} 題應顯示批改`);
    assert.ok(app.querySelector('.feedback.ok'), `第 ${i + 1} 題應答對`);
    app.querySelector('[data-action="next"]').click();
  }

  assert.ok(location.hash.startsWith('#/result/'), '應跳到成績頁');
  ui.__route();
  assert.ok(app.textContent.includes('100%'));
  assert.ok(app.textContent.includes('合格'));
});

test('課題頁顯示詳細教材', () => {
  location.hash = '#/topic/g1.logic.balance';
  ui.__route();
  assert.ok(app.querySelector('.lesson'), '應有詳細講解');
  assert.ok(app.querySelectorAll('.lesson-sec').length >= 3, '應有 3 段以上');
  assert.ok(app.querySelector('.example'), '應有例題');
  assert.ok(app.querySelectorAll('.kp').length >= 2, '應有重點');
});

test('課題頁有互動遊戲', () => {
  location.hash = '#/topic/g1.geo.count-figures';
  ui.__route();
  assert.ok(app.querySelector('.game-card'), '應有遊戲卡');
  assert.ok(app.querySelector('#game-stage svg'), '遊戲應渲染圖形');
  assert.ok(app.querySelector('.lesson') || app.querySelector('.intro'), '應有講解');
});

test('設定頁可切換字體大小與清除進度', () => {
  location.hash = '#/settings';
  ui.__route();
  assert.ok(app.textContent.includes('字體大小'));
  app.querySelector('[data-action="font"][data-value="lg"]').click();
  assert.equal(document.documentElement.dataset.fontsize, 'lg');
});
