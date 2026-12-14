// 隨機參數統計：node tools/audit-params.mjs [--low]
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatorsOf } from '../docs/assets/js/template.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const curriculum = JSON.parse(readFileSync(join(root, 'docs/content/curriculum.json'), 'utf8'));
const topics = new Map();
for (const f of readdirSync(join(root, 'docs/content/topics'))) {
  for (const t of JSON.parse(readFileSync(join(root, 'docs/content/topics', f), 'utf8'))) topics.set(t.id, t);
}

const showLow = process.argv.includes('--low');
let allT = 0;
let allP = 0;

for (const grade of curriculum.grades) {
  const ids = grade.strands.flatMap((s) => s.topics.map((t) => t.id));
  let tpl = 0;
  let params = 0;
  const low = [];
  for (const id of ids) {
    const t = topics.get(id);
    if (!t) continue;
    for (const g of generatorsOf(t.practice || {})) {
      tpl++;
      const p = Object.keys(g.params || {}).length;
      params += p;
      if (p <= 2) low.push({ id, p, prompt: g.prompt.slice(0, 45) });
    }
  }
  allT += tpl;
  allP += params;
  console.log(`${grade.name}: ${tpl} 模板，平均 ${(params / Math.max(1, tpl)).toFixed(2)} 個參數，≤2 個的有 ${low.length}`);
  if (showLow) for (const l of low) console.log(`   - ${l.id} (${l.p}) ${l.prompt}`);
}

console.log(`\n全站：${allT} 模板，平均 ${(allP / Math.max(1, allT)).toFixed(2)} 個參數`);
