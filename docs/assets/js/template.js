// 由課題內容建構題目（隨機生成 / 固定題）

import { evaluate, interpolate, fmt } from './core.js';

export function sampleParams(spec, rng) {
  const env = {};
  for (const [k, v] of Object.entries(spec || {})) {
    env[k] = evaluate(v, env, rng);
  }
  return env;
}

function checkConstraints(constraints, env, rng) {
  for (const c of constraints || []) {
    let v;
    try {
      v = evaluate(c, env, rng);
    } catch {
      return false;
    }
    if (!v) return false;
  }
  return true;
}

/** 從 generator 抽一題；失敗回傳 null */
export function fromGenerator(gen, rng, maxTries = 60) {
  for (let i = 0; i < maxTries; i++) {
    let env;
    try {
      env = sampleParams(gen.params, rng);
    } catch {
      continue;
    }
    if (!checkConstraints(gen.constraints, env, rng)) continue;
    try {
      const prompt = interpolate(gen.prompt, env, rng);
      const answer = evaluate(gen.answer, env, rng);
      if (answer === undefined || answer === null || (typeof answer === 'number' && !Number.isFinite(answer))) continue;
      const solution = (gen.solution || []).map((s) => interpolate(s, env, rng));
      const choices = (gen.choices || []).map((c) => fmt(evaluate(c, env, rng)));
      const figure = gen.figure ? { spec: gen.figure, env } : null;
      return { prompt, answer, solution, choices, figure };
    } catch {
      continue;
    }
  }
  return null;
}

/** 固定題 */
export function fromFixed(item) {
  return {
    prompt: item.prompt,
    answer: item.answer,
    solution: item.solution || [],
    choices: item.choices || [],
    figure: item.figure ? { spec: item.figure, env: {} } : null,
  };
}

/** 建一題：先試 generator，失敗用固定題 */
export function buildQuestion(topic, rng) {
  const p = topic.practice || {};
  if (p.generator) {
    const q = fromGenerator(p.generator, rng);
    if (q) return q;
  }
  const pool = p.fixed || [];
  if (!pool.length) return null;
  return fromFixed(pool[rng.int(0, pool.length - 1)]);
}
