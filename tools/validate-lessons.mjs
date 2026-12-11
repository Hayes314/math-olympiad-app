// 教材檢查：node tools/validate-lessons.mjs [--all]
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const curriculum = JSON.parse(readFileSync(join(root, 'docs/content/curriculum.json'), 'utf8'));
const all = process.argv.includes('--all');

let errors = 0;
const stats = [];

for (const grade of curriculum.grades) {
  const expected = grade.strands.flatMap((s) => s.topics.map((t) => t.id));
  const file = join(root, `docs/content/lessons/${grade.id}.json`);
  if (!existsSync(file)) {
    if (all) {
      console.error(`✗ ${grade.id}: 教材檔不存在`);
      errors++;
    }
    continue;
  }
  let list;
  try {
    list = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    console.error(`✗ ${grade.id}: JSON 解析失敗 ${e.message}`);
    errors++;
    continue;
  }
  const got = new Set(list.map((l) => l.id));
  for (const id of expected) if (!got.has(id)) { console.error(`✗ ${grade.id}: 缺 ${id}`); errors++; }
  let total = 0;
  for (const l of list) {
    const body = (l.sections || []).flatMap((s) => s.body || []).join('');
    total += body.length;
    if (!l.summary) { console.error(`✗ ${l.id}: 缺 summary`); errors++; }
    if ((l.sections || []).length < 3) { console.error(`✗ ${l.id}: 段落少於 3`); errors++; }
    if (body.length < 300) { console.error(`✗ ${l.id}: 正文只有 ${body.length} 字`); errors++; }
    const hasExample = (l.sections || []).some((s) => s.example && s.example.steps?.length >= 2);
    if (!hasExample) { console.error(`✗ ${l.id}: 缺例題步驟`); errors++; }
    if (!(l.keyPoints || []).length) { console.error(`✗ ${l.id}: 缺 keyPoints`); errors++; }
    if (JSON.stringify(l).includes('```')) { console.error(`✗ ${l.id}: 含 code fence`); errors++; }
  }
  stats.push({ grade: grade.name, count: list.length, avg: Math.round(total / list.length) });
}

for (const s of stats) console.log(`${s.grade}: ${s.count} 篇，平均 ${s.avg} 字`);
if (errors) {
  console.error(`\n✗ ${errors} 個問題`);
  process.exit(1);
}
console.log('\n✓ 教材檢查通過');
