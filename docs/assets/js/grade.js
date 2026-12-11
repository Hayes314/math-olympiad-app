// 批改：數值、分數、文字答案

const FULLWIDTH = /[\uFF01-\uFF5E]/g;

export function normalize(s) {
  let t = String(s ?? '').trim();
  t = t.replace(FULLWIDTH, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  t = t.replace(/[\u3000\s]/g, '');
  t = t.replace(/[−–—]/g, '-');
  t = t.replace(/[×✕]/g, '*').replace(/[÷]/g, '/');
  t = t.replace(/[，,。;；]/g, '');
  t = t.replace(/\u00b0/g, '');
  return t;
}

function parseNumber(s) {
  const t = normalize(s).replace(/^\+/, '');
  if (!t) return null;
  if (/^-?\d+(\.\d+)?$/.test(t)) return parseFloat(t);
  const m = t.match(/^(-?\d+)\/(-?\d+)$/);
  if (m) {
    const d = parseFloat(m[2]);
    if (d === 0) return null;
    return parseFloat(m[1]) / d;
  }
  const m2 = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (m2) {
    const d = parseFloat(m2[2]);
    if (d === 0) return null;
    return parseFloat(m2[1]) / d;
  }
  return null;
}

export function isNumericAnswer(expected) {
  if (typeof expected === 'number') return true;
  return parseNumber(expected) !== null;
}

export function check(expected, input) {
  const e = normalize(expected);
  const a = normalize(input);
  if (!a) return false;
  if (e === a) return true;

  const en = parseNumber(expected);
  const an = parseNumber(input);
  if (en !== null && an !== null) {
    const diff = Math.abs(en - an);
    return diff <= Math.max(1e-9, Math.abs(en) * 1e-9);
  }
  return false;
}

/** 產生選擇題選項（4 個，含正確答案） */
export function makeChoices(answer, extra, rng) {
  const key = (v) => normalize(v);
  const out = [String(answer)];
  const seen = new Set([key(answer)]);
  for (const c of extra || []) {
    const s = String(c);
    if (!seen.has(key(s))) {
      seen.add(key(s));
      out.push(s);
    }
  }
  const num = parseNumber(answer);
  if (num !== null) {
    const cands = [num + 1, num - 1, num + 2, num * 2, num / 2, num + 10];
    for (const c of cands) {
      if (out.length >= 4) break;
      if (!Number.isFinite(c)) continue;
      const s = Number.isInteger(c) ? String(c) : String(Math.round(c * 100) / 100);
      if (!seen.has(key(s)) && c !== num) {
        seen.add(key(s));
        out.push(s);
      }
    }
    let k = 1;
    while (out.length < 4) {
      const s = String(num + k * 3);
      if (!seen.has(key(s))) {
        seen.add(key(s));
        out.push(s);
      }
      k++;
    }
    return rng.shuffle(out);
  }

  // 文字答案：補上通用干擾項
  const fillers = ['以上皆不是', '無法確定', '0', '1'];
  for (const f of fillers) {
    if (out.length >= 4) break;
    if (!seen.has(key(f))) {
      seen.add(key(f));
      out.push(f);
    }
  }
  return rng.shuffle(out);
}
