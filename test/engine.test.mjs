import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RNG, evaluate, interpolate } from '../docs/assets/js/core.js';
import { fromGenerator } from '../docs/assets/js/template.js';
import { check, makeChoices } from '../docs/assets/js/grade.js';
import { renderFigure } from '../docs/assets/js/figure.js';
import { Quiz } from '../docs/assets/js/session.js';

const g1 = JSON.parse(readFileSync(new URL('../docs/content/topics/g1.json', import.meta.url), 'utf8'));
const byId = new Map(g1.map((t) => [t.id, t]));

test('RNG 可重現且落在範圍內', () => {
  const a = new RNG(42);
  const b = new RNG(42);
  for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
  const r = new RNG(7);
  for (let i = 0; i < 200; i++) {
    const n = r.int(3, 9);
    assert.ok(n >= 3 && n <= 9);
    assert.ok(Number.isInteger(n));
  }
});

test('運算式：優先順序、函數、字串、三元', () => {
  assert.equal(evaluate('1 + 2 * 3'), 7);
  assert.equal(evaluate('2 ^ 3 ^ 2'), 512);
  assert.equal(evaluate('(1 + 2) * 3'), 9);
  assert.equal(evaluate('mod(10, 3)'), 1);
  assert.equal(evaluate('gcd(12, 18)'), 6);
  assert.equal(evaluate('lcm(4, 6)'), 12);
  assert.equal(evaluate('sqrt(16)'), 4);
  assert.equal(evaluate('mod(5,2)==1 ? "奇" : "偶"'), '奇');
  assert.equal(evaluate('frac(3,4)').includes('frac'), true);
});

test('插值代入參數', () => {
  assert.equal(interpolate('{a} + {b} = {a+b}', { a: 3, b: 4 }), '3 + 4 = 7');
});

test('生成器：天平代換', () => {
  const rng = new RNG(1);
  const gen = byId.get('g1.logic.balance').practice.generator;
  for (let i = 0; i < 200; i++) {
    const q = fromGenerator(gen, rng);
    assert.ok(q, '應該生成得到題目');
    assert.ok(!q.prompt.includes('{'), '不應殘留佔位符');
    assert.ok(Number.isInteger(Number(q.answer)));
    assert.ok(q.solution.length >= 1);
  }
});

test('批改：數字、分數、文字', () => {
  assert.equal(check('12', '12'), true);
  assert.equal(check('12', ' 12.0 '), true);
  assert.equal(check('3/4', '0.75'), true);
  assert.equal(check('奇數', '奇數'), true);
  assert.equal(check('12', '13'), false);
  assert.equal(check('3/4', '4/3'), false);
  assert.equal(check('奇數', '偶數'), false);
});

test('選擇題選項：4 個且不重複', () => {
  const rng = new RNG(3);
  const opts = makeChoices('6', ['8', '4', '9'], rng);
  assert.equal(opts.length, 4);
  assert.equal(new Set(opts).size, 4);
  assert.ok(opts.includes('6'));
  const text = makeChoices('偶數', [], rng);
  assert.ok(text.includes('偶數'));
  assert.equal(new Set(text).size, 4);
});

test('圖形：三角形與方塊', () => {
  const svg = renderFigure({
    spec: { kind: 'triangle', points: [[0, 0], [8, 0], [0, 6]], labels: [{ edge: 0, text: '8' }], rightAngle: 2 },
    env: {},
  });
  assert.match(svg, /^<svg/);
  assert.match(svg, /fig-label/);

  const cubes = renderFigure({ spec: { kind: 'cubes', heights: [[2, 1, 1]] }, env: {} });
  assert.match(cubes, /fig-cube/);

  const bad = renderFigure({ spec: { kind: 'triangle', points: [['x', 0], [1, 0], [0, 1]] }, env: {} });
  assert.equal(bad, null);
});

test('一課流程：6 題、75% 合格線', () => {
  const topic = { ...byId.get('g1.algebra.add-sub-20'), id: 'g1.algebra.add-sub-20' };
  const quiz = new Quiz({ topic, count: 6, seed: 123, mcqRatio: 0 });
  assert.equal(quiz.total, 6);
  assert.equal(quiz.passMark, 5);
  for (let i = 0; i < quiz.total; i++) {
    quiz.submit(String(quiz.current.answer));
    quiz.next();
  }
  assert.equal(quiz.correctCount, 6);
  assert.equal(quiz.passed, true);
});

test('每課題固定題不少於 3 題', () => {
  for (const t of g1) {
    const fixed = t.practice?.fixed || [];
    const hasGen = Boolean(t.practice?.generator);
    assert.ok(hasGen || fixed.length >= 5, `${t.id} 固定題不足`);
    for (const q of fixed) {
      assert.ok(q.prompt && q.answer !== undefined && q.solution?.length, `${t.id} 題目欄位不齊`);
    }
    assert.ok(t.intro && t.intro.length, `${t.id} 缺講解`);
  }
});
