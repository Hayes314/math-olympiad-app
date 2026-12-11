// 由精簡清單生成 curriculum.json（唯一內容來源）
// 執行：node tools/build-curriculum.mjs > curriculum.json
import { writeFileSync } from 'node:fs';

const STRANDS = {
  logic: '邏輯思維',
  algebra: '算術與代數',
  number: '數論',
  geo: '幾何',
  comb: '組合數學',
};

const GRADES = [
  ['g1', '小一', 1],
  ['g2', '小二', 2],
  ['g3', '小三', 3],
  ['g4', '小四', 4],
  ['g5', '小五', 5],
  ['g6', '小六', 6],
  ['g7', '中一', 7],
  ['g8', '中二', 8],
  ['g9', '中三', 9],
];

// [id, 名稱, mode, figure, exam, priority]
// mode: gen=可隨機生成, fix=固定題, mix=兩者, int=互動優先
// figure: none / svg / three
const T = (id, name, mode, figure, exam, prio) => ({ id, name, mode, figure, exam, prio });

const TOPICS = [
  // 小一
  T('g1.logic.balance', '天平代換', 'mix', 'svg', 'HKIMO', 1),
  T('g1.logic.pattern', '圖形與數列規律', 'gen', 'svg', '', 2),
  T('g1.logic.age-date', '年齡與日期問題', 'gen', 'none', '', 2),
  T('g1.logic.digit-guess', '二位數猜謎', 'gen', 'none', '', 2),
  T('g1.algebra.add-sub-20', '20 以內加減速算', 'gen', 'none', '', 1),
  T('g1.algebra.add-sub-trick', '加減法巧算', 'gen', 'none', '', 2),
  T('g1.algebra.cryptarithm', '簡易算式謎', 'fix', 'none', '', 2),
  T('g1.number.parity', '奇偶數性質', 'gen', 'none', '', 2),
  T('g1.geo.count-figures', '有序數圖形', 'mix', 'svg', '華夏盃', 1),
  T('g1.geo.cube-count', '立體正方體計數', 'gen', 'three', '華夏盃,港澳盃', 1),
  T('g1.geo.dissection', '圖形分割與拼組', 'fix', 'svg', '', 2),
  T('g1.comb.queue', '排隊問題', 'gen', 'none', '', 2),
  T('g1.comb.equalize', '移多補少', 'gen', 'none', '', 1),
  T('g1.comb.routing', '搭配與路線', 'gen', 'svg', '', 2),

  // 小二
  T('g2.logic.periodicity', '週期問題', 'gen', 'none', '', 1),
  T('g2.logic.balance-chain', '複雜天平與等量代換', 'gen', 'none', '', 1),
  T('g2.logic.grid', '邏輯推理（排除法）', 'fix', 'none', '', 2),
  T('g2.logic.reverse', '還原問題（逆推法）', 'gen', 'none', '', 2),
  T('g2.algebra.add-sub-benchmark', '加減法進階巧算', 'gen', 'none', '', 2),
  T('g2.algebra.mul-div-trick', '表內乘除與巧算', 'gen', 'none', '', 2),
  T('g2.algebra.sum-diff-planting', '和差與植樹問題', 'gen', 'svg', '', 1),
  T('g2.number.remainder', '帶餘除法', 'gen', 'none', '', 1),
  T('g2.number.multiples', '倍數特徵初步', 'gen', 'none', '', 2),
  T('g2.geo.euler-path', '一筆畫問題', 'gen', 'svg', '', 1),
  T('g2.geo.perimeter-basic', '圖形周長初步', 'gen', 'svg', '', 2),
  T('g2.geo.views-painting', '三視圖與染色', 'mix', 'three', '', 1),
  T('g2.comb.enumerate-digits', '字典序枚舉法', 'gen', 'none', '', 2),
  T('g2.comb.shortest-path', '最短路徑（標數法）', 'gen', 'svg', 'HKIMO', 1),
  T('g2.comb.coin-change', '錢幣兌換組合', 'gen', 'none', '', 2),

  // 小三
  T('g3.logic.pigeonhole', '抽屜原理', 'mix', 'none', 'HKIMO', 1),
  T('g3.logic.magic-array', '複雜數陣圖', 'fix', 'svg', '', 1),
  T('g3.logic.tournament', '體育比賽邏輯推理', 'gen', 'none', '', 2),
  T('g3.algebra.mul-fast', '乘法速算體系', 'gen', 'none', '', 1),
  T('g3.algebra.sequence', '等差數列', 'gen', 'none', '', 1),
  T('g3.algebra.custom-op', '定義新運算', 'gen', 'none', '', 2),
  T('g3.algebra.word-classic', '四大經典應用題', 'gen', 'svg', '', 1),
  T('g3.number.divisibility', '整除特徵（基礎系）', 'gen', 'none', '', 1),
  T('g3.number.primes', '質數與合數初步', 'gen', 'none', '', 2),
  T('g3.geo.perimeter-trick', '巧求周長', 'gen', 'svg', '', 1),
  T('g3.geo.area-dissection', '面積分割與添補', 'gen', 'svg', '華夏盃', 1),
  T('g3.geo.angle-basic', '角度計算初步', 'gen', 'svg', '', 1),
  T('g3.comb.principles', '加法與乘法原理', 'gen', 'none', '', 2),
  T('g3.comb.pages', '頁碼問題', 'gen', 'none', '', 2),
  T('g3.comb.ie2', '容斥原理（兩量）', 'gen', 'svg', '', 1),

  // 小四
  T('g4.logic.scheduling', '統籌規劃', 'fix', 'svg', '', 2),
  T('g4.logic.truth-lie', '真假話推理', 'gen', 'none', '', 2),
  T('g4.algebra.decimal-trick', '小數巧算', 'gen', 'none', '', 2),
  T('g4.algebra.linear-intro', '簡易方程與方程組', 'gen', 'none', '', 1),
  T('g4.algebra.travel', '行程問題', 'gen', 'svg', '華夏盃,港澳盃', 1),
  T('g4.number.divisibility-adv', '整除特徵（進階系）', 'gen', 'none', '', 2),
  T('g4.number.prime-factor', '分解質因數與約數個數', 'gen', 'none', '', 1),
  T('g4.geo.polygon-angle', '三角形邊角與多邊形內角和', 'gen', 'svg', '', 1),
  T('g4.geo.pick', '畢克定理', 'gen', 'svg', 'HKIMO,港澳盃', 1),
  T('g4.geo.equal-area', '等積變形與一半模型', 'gen', 'svg', '', 1),
  T('g4.comb.ie3', '容斥原理（三量）', 'gen', 'svg', '', 1),
  T('g4.comb.perm-intro', '排列初步（捆綁／插空）', 'gen', 'none', '', 2),
  T('g4.comb.pigeonhole-construct', '抽屜原理（構造）', 'fix', 'none', '', 2),

  // 小五
  T('g5.logic.game', '博弈論入門', 'fix', 'none', '', 2),
  T('g5.logic.water-weighing', '倒水與秤重問題', 'fix', 'svg', '', 1),
  T('g5.algebra.telescoping', '分數裂項', 'gen', 'none', '', 1),
  T('g5.algebra.recurring', '循環小數化分數', 'gen', 'none', '', 2),
  T('g5.algebra.fraction-compare', '分數比較與估算', 'gen', 'none', '', 2),
  T('g5.algebra.work', '工程與牛吃草問題', 'gen', 'none', '', 1),
  T('g5.number.divisor-sum', '因數個數與因數和', 'gen', 'none', '', 1),
  T('g5.number.gcd-lcm', 'GCD 與 LCM', 'gen', 'none', '', 1),
  T('g5.number.crt', '同餘與中國剩餘定理', 'gen', 'none', 'HKIMO', 1),
  T('g5.number.base', '進位制轉換', 'gen', 'none', '', 2),
  T('g5.geo.bird-head', '鳥頭模型', 'gen', 'svg', '港澳盃', 1),
  T('g5.geo.kite-butterfly', '風箏與蝴蝶模型', 'gen', 'svg', '', 1),
  T('g5.geo.hourglass', '沙漏模型', 'gen', 'svg', '', 1),
  T('g5.geo.solid', '立體幾何（長方體／正方體）', 'mix', 'three', '華夏盃', 1),
  T('g5.comb.perm-comb', '排列數與組合數', 'gen', 'none', '', 1),
  T('g5.comb.geo-count', '幾何計數', 'gen', 'svg', '', 1),

  // 小六
  T('g6.logic.extremal', '最值與極端構造', 'fix', 'none', '', 2),
  T('g6.logic.cipher', '密碼破譯', 'fix', 'none', '', 2),
  T('g6.algebra.adv-telescoping', '高級裂項與繁分數', 'gen', 'none', '', 1),
  T('g6.algebra.diophantine', '二元一次不定方程', 'gen', 'none', '', 1),
  T('g6.algebra.mixture', '濃度與利潤問題', 'gen', 'none', '', 1),
  T('g6.algebra.adv-travel', '高階行程問題', 'gen', 'svg', '', 1),
  T('g6.number.place-value', '位值原理', 'gen', 'none', '', 1),
  T('g6.number.factorial-zero', '階乘與末尾零', 'gen', 'none', '', 1),
  T('g6.number.fermat', '費馬小定理與循環節', 'gen', 'none', '', 2),
  T('g6.geo.swallowtail', '燕尾模型', 'gen', 'svg', '', 1),
  T('g6.geo.circle-sector', '圓與扇形', 'gen', 'svg', '', 1),
  T('g6.geo.cylinder-cone', '圓柱與圓錐', 'mix', 'three', '', 1),
  T('g6.comb.stars-bars', '隔板法', 'gen', 'none', '', 1),
  T('g6.comb.probability', '古典概率初步', 'gen', 'none', '', 2),

  // 中一
  T('g7.logic.proof', '反證法與分類討論', 'fix', 'none', '', 2),
  T('g7.algebra.absolute', '有理數與絕對值', 'gen', 'none', '', 1),
  T('g7.algebra.identities', '乘法公式', 'gen', 'none', '', 1),
  T('g7.algebra.linear-param', '含參一元一次方程', 'gen', 'none', '', 2),
  T('g7.algebra.inequality', '一元一次不等式', 'gen', 'none', '', 1),
  T('g7.number.square', '完全平方數性質', 'gen', 'none', '', 2),
  T('g7.number.congruence', '同餘方程', 'gen', 'none', '', 2),
  T('g7.geo.parallel-angle', '平行線模型', 'gen', 'svg', '', 1),
  T('g7.geo.congruence', '全等三角形', 'fix', 'svg', '', 1),
  T('g7.comb.sets', '集合與容斥', 'gen', 'svg', '', 2),

  // 中二
  T('g8.logic.invariant', '構造法與不變量', 'fix', 'none', '', 2),
  T('g8.algebra.factorization', '高階因式分解', 'gen', 'none', '', 1),
  T('g8.algebra.rational', '分式與分式方程', 'gen', 'none', '', 1),
  T('g8.algebra.radicals', '二次根式', 'gen', 'none', '', 2),
  T('g8.algebra.linear-function', '坐標與一次函數', 'gen', 'svg', '', 1),
  T('g8.number.floor', '高斯取整函數', 'gen', 'none', '', 2),
  T('g8.number.dioph-factoring', '因式分解求整數解', 'gen', 'none', '', 1),
  T('g8.geo.congruence-models', '全等四大模型', 'fix', 'svg', '', 1),
  T('g8.geo.quadrilateral', '特殊四邊形與中位線', 'fix', 'svg', '', 1),
  T('g8.geo.pythagoras', '畢氏定理與勾股數', 'gen', 'svg', '', 1),
  T('g8.comb.binomial', '二項式定理與楊輝三角', 'gen', 'none', '', 1),
  T('g8.comb.pigeonhole-geo', '抽屜原理（幾何覆蓋）', 'fix', 'svg', '', 2),

  // 中三
  T('g9.logic.descent', '極端原理與無窮遞降', 'fix', 'none', '', 3),
  T('g9.algebra.quadratic', '二次方程與韋達定理', 'gen', 'none', '', 1),
  T('g9.algebra.quadratic-fn', '二次函數', 'gen', 'svg', '', 1),
  T('g9.algebra.am-gm', '均值不等式', 'gen', 'none', '', 1),
  T('g9.number.pell', '高階不定方程', 'gen', 'none', '', 3),
  T('g9.number.euler-phi', '歐拉函數與歐拉定理', 'gen', 'none', '', 2),
  T('g9.geo.similar', '相似三角形模型', 'gen', 'svg', '', 1),
  T('g9.geo.circle-theorems', '圓定理群', 'gen', 'svg', '', 1),
  T('g9.geo.cyclic', '四點共圓', 'gen', 'svg', '', 1),
  T('g9.geo.trig', '三角函數與解三角形', 'gen', 'svg', '', 1),
  T('g9.comb.coloring', '棋盤染色', 'fix', 'svg', '', 2),
  T('g9.comb.graph', '圖論入門', 'fix', 'svg', '', 3),
];

const gradeMap = new Map(GRADES.map(([id, name, level]) => [id, {
  id, name, level, strands: new Map(),
}]));

for (const t of TOPICS) {
  const [gid, sid] = t.id.split('.');
  const g = gradeMap.get(gid);
  if (!g) throw new Error(`unknown grade in ${t.id}`);
  if (!STRANDS[sid]) throw new Error(`unknown strand in ${t.id}`);
  if (!g.strands.has(sid)) g.strands.set(sid, { id: sid, name: STRANDS[sid], topics: [] });
  g.strands.get(sid).topics.push({
    id: t.id,
    name: t.name,
    grade: gid,
    strand: sid,
    exam: t.exam ? t.exam.split(',') : [],
    priority: t.prio,
    mode: t.mode,
    figure: t.figure,
    interactive: t.figure !== 'none',
    status: 'planned',
  });
}

const grades = GRADES.map(([gid]) => {
  const g = gradeMap.get(gid);
  const order = ['logic', 'algebra', 'number', 'geo', 'comb'];
  return {
    id: g.id,
    name: g.name,
    level: g.level,
    strands: order.filter((s) => g.strands.has(s)).map((s) => {
      const st = g.strands.get(s);
      return { id: st.id, name: st.name, topics: st.topics };
    }),
  };
});

const all = grades.flatMap((g) => g.strands.flatMap((s) => s.topics));
const count = (fn) => all.filter(fn).length;

const out = {
  version: '0.1',
  locale: 'zh-HK',
  generatedAt: new Date().toISOString().slice(0, 10),
  stats: {
    grades: grades.length,
    topics: all.length,
    generator: count((t) => t.mode === 'gen'),
    mixed: count((t) => t.mode === 'mix'),
    fixed: count((t) => t.mode === 'fix'),
    withFigure: count((t) => t.figure !== 'none'),
    with3D: count((t) => t.figure === 'three'),
  },
  exams: ['HKIMO', '華夏盃', '港澳盃', 'SASMO', 'AMC 8'],
  grades,
};

if (process.argv.includes('--check')) {
  const byGrade = grades.map((g) => `${g.name}:${g.strands.reduce((n, s) => n + s.topics.length, 0)}`);
  console.log(byGrade.join(' '));
  console.log(out.stats);
} else {
  writeFileSync(new URL('../docs/content/curriculum.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
  console.log('wrote curriculum.json:', out.stats);
}
