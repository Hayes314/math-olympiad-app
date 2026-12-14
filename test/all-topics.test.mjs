import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Quiz } from '../docs/assets/js/session.js';
import { renderFigure } from '../docs/assets/js/figure.js';
import { check } from '../docs/assets/js/grade.js';

const dir = new URL('../docs/content/topics/', import.meta.url);
const topics = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  for (const t of JSON.parse(readFileSync(new URL(f, dir), 'utf8'))) topics.push(t);
}

test('每課題 8 題練習不出現重複題目', () => {
  for (const t of topics) {
    for (const seed of [1, 42]) {
      const quiz = new Quiz({ topic: t, count: 8, seed, mcqRatio: 0 });
      const keys = quiz.questions.map((q) => q.key);
      assert.equal(new Set(keys).size, keys.length, `${t.id} 出現重複題目`);
    }
  }
});

test('全部課題：每題都出得成、答得對、圖畫得出', () => {
  assert.equal(topics.length, 121);
  let count = 0;
  for (const t of topics) {
    const quiz = new Quiz({ topic: t, count: 6, seed: t.id.length * 97, mcqRatio: 0.4 });
    assert.equal(quiz.total, 6, `${t.id} 出題數不足`);
    for (let i = 0; i < quiz.total; i++) {
      const q = quiz.current;
      assert.ok(q.prompt && q.prompt.length > 0, `${t.id} 題目空白`);
      assert.ok(!/\{[^}]+\}/.test(q.prompt), `${t.id} 有未代入的佔位符`);
      assert.ok(check(q.answer, q.answer), `${t.id} 答案無法自我比對`);
      if (q.figure) {
        assert.ok(renderFigure(q.figure), `${t.id} 圖形無法渲染`);
      }
      if (q.mode === 'mcq') {
        assert.ok(q.options.length === 4, `${t.id} 選項不是 4 個`);
        assert.ok(q.options.includes(String(q.answer)), `${t.id} 選項缺正確答案`);
      }
      quiz.submit(String(q.answer));
      quiz.next();
      count++;
    }
    assert.equal(quiz.ratio, 1, `${t.id} 全對應該 100%`);
  }
  assert.ok(count >= 700);
});
