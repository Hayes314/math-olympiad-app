// 介面與路由

import { Quiz } from './session.js';
import { renderFigure } from './figure.js';
import { esc } from './core.js';
import * as store from './store.js';

const app = document.getElementById('app');

const state = {
  content: null,
  filter: { grade: 'all', strand: 'all' },
  quiz: null,
  feedback: null,
  picked: null,
  zoom: 1,
  lastResult: null,
  recordedFor: null,
};

const STATUS = {
  new: { label: '未開始', cls: '' },
  learning: { label: '學習中', cls: 'learning' },
  passed: { label: '已合格', cls: 'passed' },
  mastered: { label: '精熟', cls: 'mastered' },
};

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '/', '-', '°', '∠', '△', '□', '√', 'π', '(', ')', '⌫'];

/* ---------- 初始化 ---------- */

export function init(content) {
  state.content = content;
  const fs = store.get().settings.fontSize || 'md';
  document.documentElement.dataset.fontsize = fs;

  window.addEventListener('hashchange', route);
  app.addEventListener('click', onClick);
  app.addEventListener('keydown', onKeydown);
  route();
}

/* ---------- 路由 ---------- */

function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const appTitle = '奧數練習';
  const [seg = '', id = ''] = raw.split('/');
  const c = state.content;

  if (seg === 'topic' && c.index.has(id)) {
    setNav('');
    document.title = `${c.index.get(id).name} · ${appTitle}`;
    renderTopic(id);
  } else if (seg === 'quiz' && c.index.has(id)) {
    setNav('');
    document.title = `練習 · ${appTitle}`;
    startQuiz(id, true);
  } else if (seg === 'result') {
    setNav('');
    document.title = `成績 · ${appTitle}`;
    renderResult();
  } else if (seg === 'wrongs') {
    setNav('wrongs');
    document.title = `錯題本 · ${appTitle}`;
    renderWrongs();
  } else if (seg === 'settings') {
    setNav('settings');
    document.title = `設定 · ${appTitle}`;
    renderSettings();
  } else {
    setNav('home');
    document.title = `${appTitle} · 小一至中三`;
    renderHome();
  }
  window.scrollTo(0, 0);
}

function setNav(name) {
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === name);
  });
}

/* ---------- 首頁 ---------- */

function renderHome() {
  const { curriculum, index } = state.content;
  const progress = store.get().topics;
  const all = [...index.values()];
  const passed = all.filter((t) => (progress[t.id]?.best || 0) >= 0.75).length;
  const attempts = all.reduce((n, t) => n + (progress[t.id]?.attempts || 0), 0);

  const grades = [{ id: 'all', name: '全部' }, ...curriculum.grades.map((g) => ({ id: g.id, name: g.name }))];
  const strands = [
    { id: 'all', name: '全部' },
    { id: 'logic', name: '邏輯' },
    { id: 'algebra', name: '代數' },
    { id: 'number', name: '數論' },
    { id: 'geo', name: '幾何' },
    { id: 'comb', name: '組合' },
  ];

  const list = all.filter(
    (t) =>
      (state.filter.grade === 'all' || t.grade === state.filter.grade) &&
      (state.filter.strand === 'all' || t.strand === state.filter.strand)
  );

  app.innerHTML = `
    <section class="hero">
      <h1>由小一到中三，一課一課練上去</h1>
      <p>課題講解、隨機出題、即時批改。每課 75% 合格，合格才解鎖下一課。</p>
      <div class="hero-stats">
        <span>已合格 <b>${passed}</b> / ${all.length}</span>
        <span>累計練習 <b>${attempts}</b> 次</span>
        <span>課題總數 <b>${all.length}</b></span>
      </div>
    </section>

    <section class="filters">
      <div class="filter-row" style="margin-bottom:8px">
        <span class="filter-label">年級</span>
        ${grades.map((g) => `<button class="chip ${state.filter.grade === g.id ? 'on' : ''}" data-action="filter-grade" data-value="${g.id}">${g.name}</button>`).join('')}
      </div>
      <div class="filter-row">
        <span class="filter-label">板塊</span>
        ${strands.map((s) => `<button class="chip ${state.filter.strand === s.id ? 'on' : ''}" data-action="filter-strand" data-value="${s.id}">${s.name}</button>`).join('')}
      </div>
    </section>

    <section class="topic-grid">
      ${list.map((t) => cardHtml(t)).join('') || '<div class="empty">這個組合暫時沒有課題</div>'}
    </section>
  `;
}

function cardHtml(t) {
  const st = STATUS[store.statusOf(t.id)] || STATUS.new;
  const rec = store.get().topics[t.id];
  const best = rec ? Math.round(rec.best * 100) : null;
  return `
    <a class="topic-card" href="#/topic/${t.id}">
      <div class="meta"><span>${t.gradeName}</span><span>·</span><span>${t.strandName}</span>${t.exam?.length ? `<span class="tag">${esc(t.exam[0])}</span>` : ''}</div>
      <div class="name">${esc(t.name)}</div>
      <div class="foot">
        <span><i class="dot ${st.cls}"></i> ${st.label}</span>
        <span>${best !== null ? `最佳 ${best}%` : ''}</span>
      </div>
    </a>`;
}

/* ---------- 課題頁 ---------- */

function renderTopic(id) {
  const meta = state.content.index.get(id);
  const topic = state.content.topics.get(id);
  const rec = store.get().topics[id];
  const best = rec ? Math.round(rec.best * 100) : null;
  const count = store.get().settings.count || 8;
  const hasPractice = Boolean(topic && (topic.practice?.generator || topic.practice?.fixed?.length));

  app.innerHTML = `
    <div class="breadcrumb"><a href="#/">課題</a> / ${esc(meta.gradeName)} / ${esc(meta.strandName)}</div>
    <div class="topic-head">
      <div>
        <h1>${esc(meta.name)}</h1>
        <div class="tags">
          <span class="tag">${esc(meta.gradeName)}</span>
          <span class="tag">${esc(meta.strandName)}</span>
          ${(meta.exam || []).map((e) => `<span class="tag">${esc(e)}</span>`).join('')}
          ${best !== null ? `<span class="tag">最佳 ${best}%</span>` : ''}
        </div>
      </div>
    </div>

    ${topic ? `
      <div class="card intro" style="margin-top:16px">
        ${(topic.intro || []).map((p) => `<p>${p}</p>`).join('')}
        ${topic.tip ? `<div class="tip"><b>提示：</b>${topic.tip}</div>` : ''}
      </div>
      ${meta.strand === 'geo' ? demoHtml() : ''}
    ` : `<div class="notice" style="margin-top:16px">這個課題的內容仍在整理中，可以先看其他課題。</div>`}

    ${hasPractice ? `
      <div class="start-bar">
        <div class="count-select">
          <span>題數</span>
          <div class="seg">
            ${[6, 8, 10].map((n) => `<button data-action="set-count" data-value="${n}" class="${count === n ? 'on' : ''}">${n}</button>`).join('')}
          </div>
        </div>
        <button class="btn" data-action="start">開始練習</button>
      </div>
    ` : ''}
  `;

  if (meta.strand === 'geo') setupDemo();
}

/* ---------- 互動示範（重心） ---------- */

function demoHtml() {
  return `
    <div class="card demo-card" style="margin-top:16px">
      <div class="demo-head">
        <b>互動示範</b>
        <span class="muted small">拖動三個頂點，看重心怎樣移動</span>
      </div>
      <svg id="demo-svg" viewBox="0 0 380 260" class="demo-svg" role="img" aria-label="可拖動的三角形">
        <polygon id="demo-poly" class="demo-poly"/>
        <g id="demo-medians" class="demo-medians"></g>
        <g id="demo-vertices"></g>
        <circle id="demo-centroid" r="5" class="demo-centroid"/>
      </svg>
      <div id="demo-info" class="demo-info"></div>
    </div>`;
}

function setupDemo() {
  const svg = document.getElementById('demo-svg');
  if (!svg) return;
  const pts = [[80, 200], [300, 200], [180, 70]];
  const gv = document.getElementById('demo-vertices');
  const poly = document.getElementById('demo-poly');
  const med = document.getElementById('demo-medians');
  const cen = document.getElementById('demo-centroid');
  const info = document.getElementById('demo-info');
  const NS = 'http://www.w3.org/2000/svg';

  for (let i = 0; i < 3; i++) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', '10');
    c.setAttribute('class', 'demo-vertex');
    c.dataset.i = String(i);
    gv.appendChild(c);
  }

  const draw = () => {
    poly.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
    [...gv.children].forEach((c, i) => {
      c.setAttribute('cx', pts[i][0]);
      c.setAttribute('cy', pts[i][1]);
    });
    const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
    const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    cen.setAttribute('cx', cx);
    cen.setAttribute('cy', cy);
    med.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 3];
      const c2 = pts[(i + 2) % 3];
      const m = [(b[0] + c2[0]) / 2, (b[1] + c2[1]) / 2];
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', a[0]);
      line.setAttribute('y1', a[1]);
      line.setAttribute('x2', m[0]);
      line.setAttribute('y2', m[1]);
      med.appendChild(line);
    }
    const dist = (p, q) => Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 10);
    info.innerHTML = `邊長比：${dist(pts[0], pts[1])} : ${dist(pts[1], pts[2])} : ${dist(pts[2], pts[0])}（格）　重心坐標：(${Math.round(cx)}, ${Math.round(cy)})`;
  };

  let dragging = -1;

  const toLocal = (evt) => {
    const r = svg.getBoundingClientRect();
    return [((evt.clientX - r.left) / r.width) * 380, ((evt.clientY - r.top) / r.height) * 260];
  };

  svg.addEventListener('pointerdown', (evt) => {
    const t = evt.target.closest('.demo-vertex');
    if (!t) return;
    dragging = Number(t.dataset.i);
    svg.setPointerCapture(evt.pointerId);
    evt.preventDefault();
  });
  svg.addEventListener('pointermove', (evt) => {
    if (dragging < 0) return;
    const [x, y] = toLocal(evt);
    pts[dragging] = [Math.max(18, Math.min(362, x)), Math.max(18, Math.min(242, y))];
    draw();
  });
  const end = () => { dragging = -1; };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  draw();
}

/* ---------- 練習 ---------- */

function startQuiz(id, fromRoute) {
  const topic = state.content.topics.get(id);
  const meta = state.content.index.get(id);
  if (!topic) {
    location.hash = `#/topic/${id}`;
    return;
  }
  if (!state.quiz || state.quiz.topic.id !== id || !fromRoute) {
    state.quiz = new Quiz({
      topic: { ...topic, id, name: meta ? meta.name : id },
      count: store.get().settings.count || 8,
      mcqRatio: store.get().settings.mcqRatio ?? 0.4,
    });
    state.feedback = null;
    state.picked = null;
    state.lastAnswer = '';
    state.zoom = 1;
  }
  if (!state.quiz.total) {
    app.innerHTML = `<div class="notice">這個課題暫時未能出題，請先看講解。</div>
      <p style="margin-top:14px"><a href="#/topic/${id}">← 返回課題</a></p>`;
    return;
  }
  renderQuiz();
}

function renderQuiz() {
  const quiz = state.quiz;
  const q = quiz.current;
  if (!q) return renderResult();
  const fb = state.feedback;
  const pct = Math.round((quiz.index / quiz.total) * 100);

  app.innerHTML = `
    <div class="quiz-top">
      <div class="title">${esc(quiz.topic.name)}</div>
      <div class="count">第 ${quiz.index + 1} / ${quiz.total} 題</div>
    </div>
    <div class="progress"><i style="width:${pct}%"></i></div>

    <div class="card">
      <div class="question">${q.prompt}</div>
      ${q.figure ? `<div class="figure">${(renderFigure(q.figure) || '').replace('<svg class="fig-svg"', `<svg class="fig-svg" style="transform:scale(${state.zoom || 1})"`)}
        <div class="figure-tools">
          <button data-action="zoom" data-value="1.25" aria-label="放大">＋</button>
          <button data-action="zoom" data-value="0.8" aria-label="縮小">－</button>
          <button data-action="zoom" data-value="1" aria-label="重設">⟲</button>
        </div>
      </div>` : ''}

      <div class="answer-area">
        ${q.mode === 'mcq' ? choicesHtml(q, fb) : inputHtml(q, fb)}
      </div>

      ${fb ? feedbackHtml(fb, quiz) : `<button class="btn wide" data-action="submit" style="margin-top:14px">提交答案</button>`}
    </div>
  `;

  const input = document.getElementById('answer-input');
  if (input && !fb) input.focus();
}

function choicesHtml(q, fb) {
  return `<div class="choices">${q.options
    .map((opt, i) => {
      let cls = '';
      if (state.picked === i) cls = 'sel';
      if (fb) {
        if (i === q.options.indexOf(String(q.answer))) cls = 'ok';
        else if (state.picked === i) cls = 'bad';
      }
      return `<button class="choice ${cls}" data-action="pick" data-value="${i}" ${fb ? 'disabled' : ''}>${String.fromCharCode(65 + i)}. ${esc(opt)}</button>`;
    })
    .join('')}</div>`;
}

function inputHtml(q, fb) {
  return `
    <div class="input-row">
      <input id="answer-input" type="text" inputmode="text" autocomplete="off" placeholder="輸入答案" value="${esc(fb ? (state.lastAnswer || '') : '')}" ${fb ? 'disabled' : ''}>
    </div>
    ${fb ? '' : `<div class="keypad">${KEYS.map((k) => `<button data-action="key" data-value="${esc(k)}">${esc(k)}</button>`).join('')}</div>`}
  `;
}

function feedbackHtml(fb, quiz) {
  return `
    <div class="feedback ${fb.ok ? 'ok' : 'bad'}">
      <div class="verdict">${fb.ok ? '✓ 答對了' : `✗ 答錯了，正確答案：${esc(String(fb.answer))}`}</div>
      ${(fb.solution || []).length ? `<ol class="solution">${fb.solution.map((s) => `<li>${s}</li>`).join('')}</ol>` : ''}
    </div>
    <button class="btn wide" data-action="next" style="margin-top:14px">${quiz.index >= quiz.total - 1 ? '看成績' : '下一題'}</button>
  `;
}

/* ---------- 成績 ---------- */

function renderResult() {
  const quiz = state.quiz;
  if (!quiz) return renderHome();
  const result = quiz.result();
  state.lastResult = result;

  if (state.recordedFor !== `${quiz.topic.id}:${quiz.seed}`) {
    store.recordResult(quiz.topic.id, result);
    state.recordedFor = `${quiz.topic.id}:${quiz.seed}`;
  }

  const pct = Math.round(result.ratio * 100);
  const nextId = nextTopicId(quiz.topic.id);

  app.innerHTML = `
    <div class="card">
      <div class="score-ring" style="--p:${pct}">
        <div class="val"><b>${pct}%</b><span>${result.correct} / ${result.total} 題</span></div>
      </div>
      <div class="verdict-line ${result.passed ? 'pass' : 'fail'}">
        ${result.passed ? '合格！可以進入下一課' : `未達 75%（需答對 ${result.passMark} 題），請重考`}
      </div>
      <p class="muted small" style="text-align:center">${esc(quiz.topic.name)} · 種子 ${result.seed}</p>

      <div class="result-actions">
        <button class="btn ghost" data-action="retry">重新考</button>
        ${result.passed && nextId ? `<a class="btn" href="#/topic/${nextId}">下一課 →</a>` : ''}
        <a class="btn subtle" href="#/topic/${quiz.topic.id}">返回課題</a>
      </div>

      ${result.wrong.length ? `
        <h2>錯題回顧</h2>
        <div class="wrong-list">
          ${result.wrong.map((w) => `
            <div class="wrong-item">
              <div class="q">${w.q.prompt}</div>
              <div class="muted small">你的答案：${esc(String(w.a.value))}　正確答案：${esc(String(w.q.answer))}</div>
            </div>`).join('')}
        </div>` : ''}
    </div>
  `;
}

function nextTopicId(id) {
  const ids = [...state.content.index.keys()];
  const i = ids.indexOf(id);
  return i >= 0 && i < ids.length - 1 ? ids[i + 1] : null;
}

/* ---------- 錯題本 ---------- */

function renderWrongs() {
  const wrongs = store.get().wrongs;
  app.innerHTML = `
    <h1>錯題本</h1>
    <p class="muted small">最近 80 題做錯的題目，重做時會再隨機出題。</p>
    ${wrongs.length ? `<div class="wrong-list">${wrongs.map((w) => `
      <div class="wrong-item">
        <div class="q">${w.prompt}</div>
        <div class="muted small">${esc(w.topicId)} · 正確答案：${esc(w.answer)} · 你的答案：${esc(w.got)}</div>
        <div style="margin-top:6px"><a class="small" href="#/topic/${w.topicId}">去練習 →</a></div>
      </div>`).join('')}</div>` : `<div class="empty">還沒有錯題，去練習吧。</div>`}
  `;
}

/* ---------- 設定 ---------- */

function renderSettings() {
  const s = store.get().settings;
  app.innerHTML = `
    <h1>設定</h1>
    <div class="card" style="margin-top:12px">
      <div class="setting-row">
        <div class="label"><b>字體大小</b><span>影響全站文字</span></div>
        <div class="seg">
          ${[['sm', '小'], ['md', '中'], ['lg', '大']].map(([v, l]) => `<button data-action="font" data-value="${v}" class="${s.fontSize === v ? 'on' : ''}">${l}</button>`).join('')}
        </div>
      </div>
      <div class="setting-row">
        <div class="label"><b>每課題數</b><span>合格線為 75%</span></div>
        <div class="seg">
          ${[6, 8, 10].map((n) => `<button data-action="count" data-value="${n}" class="${s.count === n ? 'on' : ''}">${n}</button>`).join('')}
        </div>
      </div>
      <div class="setting-row">
        <div class="label"><b>清除進度</b><span>會刪除所有成績與錯題</span></div>
        <button class="btn ghost" data-action="reset">清除</button>
      </div>
    </div>
    <div class="notice" style="margin-top:16px">
      進度只存在這部裝置的瀏覽器。換裝置或清除瀏覽器資料後會消失。
    </div>
  `;
}

/* ---------- 事件 ---------- */

function onClick(e) {
  const el = e.target.closest('[data-action]');
  if (el) {
    const action = el.dataset.action;
    const value = el.dataset.value;
    switch (action) {
      case 'filter-grade':
        state.filter.grade = value;
        renderHome();
        return;
      case 'filter-strand':
        state.filter.strand = value;
        renderHome();
        return;
      case 'set-count':
        store.updateSettings({ count: Number(value) });
        renderTopic(currentTopicId());
        return;
      case 'start':
        location.hash = `#/quiz/${currentTopicId()}`;
        return;
      case 'zoom': {
        state.zoom = Math.min(2.2, Math.max(0.6, (state.zoom || 1) * Number(value)));
        const svg = document.querySelector('.fig-svg');
        if (svg) svg.style.transform = `scale(${state.zoom})`;
        return;
      }
      case 'key':
        insertKey(value);
        return;
      case 'pick':
        state.picked = Number(value);
        document.querySelectorAll('.choice').forEach((b, i) => b.classList.toggle('sel', i === Number(value)));
        return;
      case 'submit':
        submitAnswer();
        return;
      case 'next':
        if (state.quiz.next()) {
          state.feedback = null;
          state.picked = null;
          state.lastAnswer = '';
          state.zoom = 1;
          renderQuiz();
        } else {
          location.hash = `#/result/${state.quiz.topic.id}`;
        }
        return;
      case 'retry':
        state.recordedFor = null;
        state.feedback = null;
        state.picked = null;
        location.hash = `#/quiz/${state.quiz.topic.id}`;
        startQuiz(state.quiz.topic.id, false);
        return;
      case 'font':
        store.updateSettings({ fontSize: value });
        document.documentElement.dataset.fontsize = value;
        renderSettings();
        return;
      case 'count':
        store.updateSettings({ count: Number(value) });
        renderSettings();
        return;
      case 'reset':
        if (window.confirm('確定清除所有進度？')) {
          store.clearProgress();
          renderSettings();
        }
        return;
      default:
        return;
    }
  }

}

function onKeydown(e) {
  if (!e.target.matches('#answer-input')) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    if (state.feedback) {
      const btn = document.querySelector('[data-action="next"]');
      if (btn) btn.click();
    } else {
      submitAnswer();
    }
  }
}

function currentTopicId() {
  const m = location.hash.match(/^#\/(?:topic|quiz)\/(.+)$/);
  return m ? m[1] : '';
}

function insertKey(k) {
  const input = document.getElementById('answer-input');
  if (!input) return;
  if (k === '⌫') {
    input.value = input.value.slice(0, -1);
  } else {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, start) + k + input.value.slice(end);
    input.selectionStart = input.selectionEnd = start + k.length;
  }
  input.focus();
}

function submitAnswer() {
  const q = state.quiz.current;
  const fbEl = document.querySelector('.feedback');
  if (fbEl) return;
  let value = '';
  if (q.mode === 'mcq') {
    if (state.picked === null) return;
    value = q.options[state.picked];
  } else {
    const input = document.getElementById('answer-input');
    value = input ? input.value : '';
    if (!value.trim()) {
      if (input) input.focus();
      return;
    }
  }
  state.lastAnswer = value;
  state.feedback = state.quiz.submit(value);
  renderQuiz();
}

// 測試用
export { route as __route, state as __state };
