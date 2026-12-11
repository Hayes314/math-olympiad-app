// 進度與設定（localStorage）

const KEY = 'oma:v1';
const DEFAULT = {
  version: 1,
  topics: {},
  wrongs: [],
  settings: { count: 8, mcqRatio: 0.4, fontSize: 'md', theme: 'light' },
};

function safeParse(raw) {
  try {
    const v = JSON.parse(raw);
    if (v && typeof v === 'object') return v;
  } catch {
    /* ignore */
  }
  return null;
}

export function load() {
  try {
    const v = safeParse(localStorage.getItem(KEY));
    if (!v) return structuredClone(DEFAULT);
    return {
      ...structuredClone(DEFAULT),
      ...v,
      settings: { ...DEFAULT.settings, ...(v.settings || {}) },
      topics: v.topics || {},
      wrongs: Array.isArray(v.wrongs) ? v.wrongs : [],
    };
  } catch {
    return structuredClone(DEFAULT);
  }
}

let cache = null;

export function get() {
  if (!cache) cache = load();
  return cache;
}

export function save(state) {
  cache = state;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 空間不足時忽略 */
  }
}

export function recordResult(topicId, result) {
  const s = get();
  const t = s.topics[topicId] || { best: 0, attempts: 0, last: null, mastered: false };
  t.attempts += 1;
  t.last = result.ratio;
  t.best = Math.max(t.best, result.ratio);
  if (result.ratio >= 0.9) t.streak = (t.streak || 0) + 1;
  else t.streak = 0;
  t.mastered = t.streak >= 2;
  t.lastAt = Date.now();
  s.topics[topicId] = t;

  for (const w of result.wrong) {
    s.wrongs.unshift({
      topicId,
      prompt: w.q.prompt,
      answer: String(w.q.answer),
      got: String(w.a.value),
      at: Date.now(),
    });
  }
  s.wrongs = s.wrongs.slice(0, 80);
  save(s);
  return s;
}

export function statusOf(topicId) {
  const t = get().topics[topicId];
  if (!t || !t.attempts) return 'new';
  if (t.mastered) return 'mastered';
  if (t.best >= 0.75) return 'passed';
  return 'learning';
}

export function clearProgress() {
  const s = get();
  s.topics = {};
  s.wrongs = [];
  save(s);
}

export function updateSettings(patch) {
  const s = get();
  s.settings = { ...s.settings, ...patch };
  save(s);
  return s.settings;
}
