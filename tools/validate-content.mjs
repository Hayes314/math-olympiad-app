// 內容檢查：node tools/validate-content.mjs [--all]
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { RNG } from '../docs/assets/js/core.js';
import { fromGenerator } from '../docs/assets/js/template.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const curriculum = JSON.parse(readFileSync(join(root, 'docs/content/curriculum.json'), 'utf8'));
const all = process.argv.includes('--all');

const errors = [];
const stats = [];

for (const grade of curriculum.grades) {
  const expected = grade.strands.flatMap((s) => s.topics.map((t) => t.id));
  const file = join(root, `docs/content/topics/${grade.id}.json`);
  if (!existsSync(file)) {
    if (all) errors.push(`${grade.id}: 檔案不存在`);
    continue;
  }
  let list;
  try {
    list = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    errors.push(`${grade.id}: JSON 解析失敗 ${e.message}`);
    continue;
  }
  if (!Array.isArray(list)) {
    errors.push(`${grade.id}: 不是陣列`);
    continue;
  }

  const got = new Set(list.map((t) => t.id));
  for (const id of expected) if (!got.has(id)) errors.push(`${grade.id}: 缺 ${id}`);
  for (const t of list) {
    if (!expected.includes(t.id)) errors.push(`${grade.id}: 多餘 ${t.id}`);
    if (!t.intro || !t.intro.length) errors.push(`${t.id}: 缺 intro`);
    const p = t.practice || {};
    const fixed = p.fixed || [];
    if (!p.generator && fixed.length < 5) errors.push(`${t.id}: 固定題少於 5`);
    for (const q of fixed) {
      if (!q.prompt || q.answer === undefined || !q.solution?.length) errors.push(`${t.id}: 固定題欄位不齊`);
    }
    if (p.generator) {
      const rng = new RNG(1234);
      let ok = 0;
      for (let i = 0; i < 30; i++) {
        const q = fromGenerator(p.generator, rng);
        if (q) ok++;
      }
      if (ok < 30) errors.push(`${t.id}: 生成器 30 次只成功 ${ok} 次`);
      const bad = fromGenerator(p.generator, new RNG(99));
      if (bad) {
        if (!Number.isFinite(Number(bad.answer)) && typeof bad.answer !== 'string') {
          errors.push(`${t.id}: 答案型別異常`);
        }
        if (!bad.prompt || bad.prompt.includes('{')) errors.push(`${t.id}: 題目文字異常`);
      }
    }
  }

  stats.push({ grade: grade.name, topics: list.length, expected: expected.length });
}

for (const s of stats) console.log(`${s.grade}: ${s.topics} 課題（預期 ${s.expected}）`);
if (errors.length) {
  console.error(`\n✗ ${errors.length} 個問題`);
  for (const e of errors.slice(0, 60)) console.error(' -', e);
  process.exit(1);
}
console.log('\n✓ 內容檢查通過');
