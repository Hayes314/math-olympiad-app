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

/** 取得課題的所有出題模板（generator / generators / variants 皆可） */
export function generatorsOf(practice = {}) {
  if (Array.isArray(practice.generators) && practice.generators.length) return practice.generators;
  const list = [];
  if (practice.generator) list.push(practice.generator);
  if (Array.isArray(practice.variants)) list.push(...practice.variants);
  return list;
}

/**
 * 建一題：先試所有模板，失敗用固定題。
 * exclude 是本次練習已出現過的題目 key，用來避免重複。
 */
export function buildQuestion(topic, rng, exclude = null) {
  const p = topic.practice || {};
  const gens = generatorsOf(p);
  const pool = p.fixed || [];
  let last = null;

  for (let attempt = 0; attempt < 12; attempt++) {
    let q = null;
    const useFixed = pool.length > 0 && (!gens.length || rng.next() < 0.25);
    if (useFixed) q = fromFixed(rng.pick(pool));
    else if (gens.length) q = fromGenerator(rng.pick(gens), rng);
    if (!q && pool.length) q = fromFixed(rng.pick(pool));
    if (!q) continue;
    q.key = `${q.prompt}|${q.answer}`;
    if (!exclude || !exclude.has(q.key)) return q;
    last = q;
  }
  return last;
}
