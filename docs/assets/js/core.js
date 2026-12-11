// 核心工具：亂數、運算式解析、字串插值

/* ---------- 亂數 ---------- */

export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class RNG {
  constructor(seed = Date.now()) {
    this.state = (typeof seed === 'number' ? seed : hashSeed(String(seed))) >>> 0;
    if (this.state === 0) this.state = 0x9e3779b9;
  }
  next() {
    let t = (this.state += 0x6d2b79f5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min, max) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }
  bool(p = 0.5) {
    return this.next() < p;
  }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  seed() {
    return this.state;
  }
}

/* ---------- 數字格式 ---------- */

export function fmt(n) {
  if (typeof n === 'string') return n;
  if (typeof n === 'boolean') return n ? '是' : '否';
  if (!Number.isFinite(n)) return String(n);
  if (Number.isInteger(n)) return String(n);
  const r = Math.round(n * 1e6) / 1e6;
  return String(r);
}

/* ---------- 運算式 ---------- */

const OPS = ['<=', '>=', '==', '!=', '&&', '||', '+', '-', '*', '/', '%', '^', '<', '>', '!', '?', ':', '(', ')', ','];
const PREC = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6, '^': 8 };

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      out.push({ t: 'num', v: parseFloat(src.slice(i, j)) });
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== c) { s += src[j]; j++; }
      out.push({ t: 'str', v: s });
      i = j + 1;
      continue;
    }
    if (/[A-Za-z_\u4e00-\u9fff]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_\u4e00-\u9fff]/.test(src[j])) j++;
      out.push({ t: 'id', v: src.slice(i, j) });
      i = j;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new Error(`無法解析：${src.slice(i, i + 5)}`);
    out.push({ t: 'op', v: op });
    i += op.length;
  }
  return out;
}

const FUNCS = {
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  sqrt: Math.sqrt,
  sign: Math.sign,
  pow: (a, b) => Math.pow(a, b),
  gcd: (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; },
  lcm: (a, b) => (a && b ? Math.abs(a * b) / FUNCS.gcd(a, b) : 0),
  mod: (a, b) => ((a % b) + b) % b,
  fact: (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; },
  comb: (n, k) => {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return Math.round(r);
  },
  isprime: (n) => {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  },
  primecount: (n) => {
    let c = 0;
    for (let i = 2; i <= n; i++) if (FUNCS.isprime(i)) c++;
    return c;
  },
  reduce: (n, d) => {
    const g = FUNCS.gcd(Math.round(n), Math.round(d)) || 1;
    const num = Math.round(n) / g;
    let den = Math.round(d) / g;
    let sgn = 1;
    if (den < 0) { den = -den; sgn = -1; }
    if (den === 1) return String(num * sgn);
    return `${num * sgn}/${den}`;
  },
  digitsum: (n) => String(Math.abs(n)).split('').reduce((a, d) => a + Number(d), 0),
};

export function evaluate(src, env = {}, rng = null) {
  const tokens = tokenize(String(src));
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (v) => {
    const t = tokens[pos];
    if (!t || (v !== undefined && t.v !== v)) throw new Error(`預期 ${v}，得到 ${t ? t.v : '結尾'}`);
    pos++;
    return t;
  };

  function call(name, args) {
    if (name === 'int') return rng ? rng.int(Math.round(args[0]), Math.round(args[1])) : Math.round(args[0]);
    if (name === 'pick') return rng ? rng.pick(args) : args[0];
    if (name === 'frac') return `<span class="frac"><span>${fmt(args[0])}</span><span>${fmt(args[1])}</span></span>`;
    if (name === 'choice') return args[0];
    const fn = FUNCS[name];
    if (!fn) throw new Error(`未知函數：${name}`);
    return fn(...args);
  }

  function parseUnary() {
    const t = peek();
    if (t && t.t === 'op' && (t.v === '-' || t.v === '+' || t.v === '!')) {
      pos++;
      const v = parseUnary();
      return t.v === '-' ? -v : t.v === '!' ? !v : v;
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error('運算式不完整');
    if (t.t === 'num') { pos++; return t.v; }
    if (t.t === 'str') { pos++; return t.v; }
    if (t.t === 'op' && t.v === '(') {
      pos++;
      const v = parseExpr();
      eat(')');
      return v;
    }
    if (t.t === 'id') {
      pos++;
      if (peek() && peek().v === '(') {
        pos++;
        const args = [];
        if (!(peek() && peek().v === ')')) {
          args.push(parseExpr());
          while (peek() && peek().v === ',') { pos++; args.push(parseExpr()); }
        }
        eat(')');
        return call(t.v, args);
      }
      if (t.v === 'true') return true;
      if (t.v === 'false') return false;
      if (Object.prototype.hasOwnProperty.call(env, t.v)) return env[t.v];
      throw new Error(`未知變數：${t.v}`);
    }
    throw new Error(`無法解析：${t.v}`);
  }

  function parseExpr() {
    const cond = parseBinary(0);
    const t = peek();
    if (t && t.t === 'op' && t.v === '?') {
      pos++;
      const a = parseExpr();
      eat(':');
      const b = parseExpr();
      return cond ? a : b;
    }
    return cond;
  }

  function parseBinary(minPrec) {
    let left = parseUnary();
    for (;;) {
      const t = peek();
      if (!t || t.t !== 'op' || !(t.v in PREC) || PREC[t.v] < minPrec) break;
      pos++;
      const p = PREC[t.v];
      const right = parseBinary(t.v === '^' ? p : p + 1);
      switch (t.v) {
        case '+': left = left + right; break;
        case '-': left = left - right; break;
        case '*': left = left * right; break;
        case '/': left = left / right; break;
        case '%': left = left % right; break;
        case '^': left = Math.pow(left, right); break;
        case '<': left = left < right; break;
        case '<=': left = left <= right; break;
        case '>': left = left > right; break;
        case '>=': left = left >= right; break;
        case '==': left = left == right; break; // eslint-disable-line eqeqeq
        case '!=': left = left != right; break; // eslint-disable-line eqeqeq
        case '&&': left = left && right; break;
        case '||': left = left || right; break;
        default: throw new Error(`未知運算子：${t.v}`);
      }
    }
    return left;
  }

  const value = parseExpr();
  if (pos !== tokens.length) throw new Error('運算式有多餘內容');
  return value;
}

/* ---------- 插值：把 {expr} 換成計算結果 ---------- */

export function interpolate(text, env, rng = null) {
  if (typeof text !== 'string') return String(text ?? '');
  return text.replace(/\{([^{}]+)\}/g, (_, expr) => {
    try {
      return fmt(evaluate(expr, env, rng));
    } catch {
      return `{${expr}}`;
    }
  });
}

/* ---------- 其他 ---------- */

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
