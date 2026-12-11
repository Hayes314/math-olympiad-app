// 產生 docs/content/games.json（課題 → 互動遊戲）
import { writeFileSync } from 'node:fs';

// 未列出的課題一律用 quickfire（45 秒 5 題快問快答）
const MAP = {
  // 小一
  'g1.logic.balance': ['balance', { ratio: 3, item: '蘋果', unit: '橙' }],
  'g1.logic.pattern': 'pattern',
  'g1.logic.age-date': ['pattern', { mode: 'period' }],
  'g1.geo.count-figures': ['count', { mode: 'angles' }],
  'g1.geo.cube-count': ['cubes', { cols: 3 }],

  // 小二
  'g2.logic.periodicity': ['pattern', { mode: 'period' }],
  'g2.logic.balance-chain': ['balance', { ratio: 4, item: '豬', unit: '兔' }],
  'g2.number.multiples': ['sieve', { n: 40 }],
  'g2.geo.views-painting': ['cubes', { cols: 3 }],
  'g2.comb.shortest-path': ['grid', { m: 2, n: 2 }],
  'g2.geo.perimeter-basic': ['area', { shape: 'rect' }],
  'g2.algebra.mul-div-trick': 'quickfire',

  // 小三
  'g3.algebra.sequence': 'pattern',
  'g3.number.divisibility': ['sieve', { n: 40 }],
  'g3.number.primes': ['sieve', { n: 50 }],
  'g3.geo.angle-basic': ['triangle', { mode: 'angles' }],
  'g3.geo.perimeter-trick': ['area', { shape: 'rect' }],
  'g3.geo.area-dissection': ['area', { shape: 'rect' }],
  'g3.comb.ie2': ['venn', { total: 40 }],

  // 小四
  'g4.algebra.linear-intro': ['graph', { type: 'linear' }],
  'g4.number.divisibility-adv': ['sieve', { n: 60 }],
  'g4.number.prime-factor': ['sieve', { n: 60 }],
  'g4.geo.equal-area': 'triangle',
  'g4.comb.ie3': ['venn', { total: 40 }],
  'g4.geo.polygon-angle': ['triangle', { mode: 'angles' }],

  // 小五
  'g5.algebra.telescoping': 'fraction',
  'g5.algebra.recurring': 'fraction',
  'g5.algebra.fraction-compare': 'fraction',
  'g5.number.divisor-sum': ['sieve', { n: 50 }],
  'g5.geo.bird-head': 'triangle',
  'g5.geo.kite-butterfly': 'triangle',
  'g5.geo.hourglass': 'triangle',
  'g5.geo.solid': ['cubes', { cols: 3 }],
  'g5.comb.geo-count': 'count',

  // 小六
  'g6.algebra.adv-telescoping': 'fraction',
  'g6.algebra.mixture': 'fraction',
  'g6.geo.swallowtail': 'triangle',
  'g6.geo.circle-sector': 'circle',
  'g6.comb.probability': 'dice',
  'g6.geo.cylinder-cone': ['cubes', { cols: 3 }],

  // 中一
  'g7.algebra.linear-param': ['graph', { type: 'linear' }],
  'g7.geo.parallel-angle': ['triangle', { mode: 'angles' }],
  'g7.algebra.absolute': ['numberline', { mode: 'absolute' }],
  'g7.algebra.inequality': ['numberline', { mode: 'inequality' }],
  'g7.comb.sets': ['venn', { total: 40 }],

  // 中二
  'g8.algebra.linear-function': ['graph', { type: 'linear' }],
  'g8.geo.congruence-models': 'triangle',
  'g8.geo.pythagoras': 'triangle',

  // 中三
  'g9.algebra.quadratic': ['graph', { type: 'quadratic' }],
  'g9.algebra.quadratic-fn': ['graph', { type: 'quadratic' }],
  'g9.geo.similar': 'triangle',
  'g9.geo.circle-theorems': 'circle',
  'g9.geo.cyclic': 'circle',
  'g9.geo.trig': 'triangle',
  'g9.number.euler-phi': ['sieve', { n: 50 }],
};

const curriculum = JSON.parse((await import('node:fs')).readFileSync(new URL('../docs/content/curriculum.json', import.meta.url), 'utf8'));

const games = {};
let covered = 0;
for (const grade of curriculum.grades) {
  for (const strand of grade.strands) {
    for (const topic of strand.topics) {
      const v = MAP[topic.id];
      let kind = 'quickfire';
      let cfg = { count: 5, seconds: 45 };
      if (Array.isArray(v)) {
        kind = v[0];
        cfg = v[1] || {};
      } else if (typeof v === 'string') {
        kind = v;
        cfg = {};
      }
      games[topic.id] = { kind, cfg };
      covered++;
    }
  }
}

const out = {
  version: 1,
  games,
};

writeFileSync(new URL('../docs/content/games.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`games.json: ${covered} 課題`);
const byKind = {};
for (const g of Object.values(games)) byKind[g.kind] = (byKind[g.kind] || 0) + 1;
console.log(byKind);
