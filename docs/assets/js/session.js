// 一次練習（一課）

import { RNG } from './core.js';
import { buildQuestion } from './template.js';
import { check, makeChoices } from './grade.js';

export const PASS_RATE = 0.75;

export class Quiz {
  constructor({ topic, count = 8, seed, mcqRatio = 0.4 }) {
    this.topic = topic;
    this.rng = new RNG(seed ?? Date.now());
    this.seed = this.rng.seed();
    this.count = count;
    this.questions = [];
    this.answers = [];
    this.index = 0;

    const seen = new Set();
    for (let i = 0; i < count; i++) {
      const q = buildQuestion(topic, this.rng, seen);
      if (!q) break;
      seen.add(q.key || `${q.prompt}|${q.answer}`);
      const canMcq = (q.choices || []).length > 0;
      const mode = canMcq && this.rng.next() < mcqRatio ? 'mcq' : 'input';
      const options = mode === 'mcq' ? makeChoices(q.answer, q.choices, this.rng) : null;
      this.questions.push({ ...q, mode, options });
    }
  }

  get current() {
    return this.questions[this.index] || null;
  }

  get total() {
    return this.questions.length;
  }

  get passMark() {
    return Math.ceil(this.total * PASS_RATE);
  }

  /** 作答目前題目；回傳批改結果 */
  submit(value) {
    const q = this.current;
    if (!q) return null;
    const ok = check(q.answer, value);
    this.answers[this.index] = { value, ok };
    return { ok, answer: q.answer, solution: q.solution, figure: q.figure };
  }

  next() {
    if (this.index < this.total - 1) {
      this.index++;
      return true;
    }
    return false;
  }

  get correctCount() {
    return this.answers.filter((a) => a && a.ok).length;
  }

  get ratio() {
    return this.total ? this.correctCount / this.total : 0;
  }

  get passed() {
    return this.correctCount >= this.passMark;
  }

  result() {
    return {
      total: this.total,
      correct: this.correctCount,
      ratio: this.ratio,
      passMark: this.passMark,
      passed: this.passed,
      seed: this.seed,
      wrong: this.questions
        .map((q, i) => ({ q, i, a: this.answers[i] }))
        .filter((x) => x.a && !x.a.ok),
    };
  }
}
