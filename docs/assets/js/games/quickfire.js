// 快問快答：用課題本身的題庫計時挑戰

import { buildQuestion } from '../template.js';
import { check } from '../grade.js';
import { beep } from './hud.js';

export function mount(stage, cfg, ctx) {
  const total = Number(cfg.count) || 5;
  const limits = Number(cfg.seconds) || 45;
  let qs = [];
  let idx = 0;
  let score = 0;
  let left = limits;
  let timer = null;
  let locked = false;

  stage.innerHTML = `
    <div class="game-top">
      <span class="game-meta" id="qf-progress">第 1 / ${total} 題</span>
      <span class="game-meta" id="qf-time">${left} 秒</span>
    </div>
    <div class="game-prompt" id="qf-prompt">45 秒內答 5 題，準備好就開始。</div>
    <div class="game-row">
      <input id="qf-input" type="text" autocomplete="off" placeholder="輸入答案" aria-label="答案">
      <button class="btn" id="qf-submit" type="button">提交</button>
      <button class="btn" id="qf-start" type="button">開始挑戰</button>
    </div>
    <div class="game-feedback" id="qf-fb" role="status"></div>
    <button class="btn ghost game-restart" id="qf-restart" type="button" hidden>再玩一次</button>
  `;

  const promptEl = stage.querySelector('#qf-prompt');
  const input = stage.querySelector('#qf-input');
  const submit = stage.querySelector('#qf-submit');
  const fb = stage.querySelector('#qf-fb');
  const prog = stage.querySelector('#qf-progress');
  const timeEl = stage.querySelector('#qf-time');
  const restart = stage.querySelector('#qf-restart');
  const startBtn = stage.querySelector('#qf-start');
  input.hidden = true;
  submit.hidden = true;

  const make = () => {
    qs = [];
    for (let i = 0; i < total; i++) {
      const q = buildQuestion(ctx.topic, ctx.rng);
      if (q) qs.push(q);
    }
  };

  const show = () => {
    const q = qs[idx];
    if (!q) return finish();
    prog.textContent = `第 ${idx + 1} / ${qs.length} 題`;
    promptEl.innerHTML = q.prompt;
    fb.textContent = '';
    fb.className = 'game-feedback';
    input.value = '';
    input.focus();
    locked = false;
  };

  const finish = (msg) => {
    clearInterval(timer);
    timer = null;
    promptEl.innerHTML = msg || `時間到！你答對了 ${score} / ${qs.length} 題`;
    input.hidden = true;
    submit.hidden = true;
    restart.hidden = false;
    const stars = score === qs.length ? '★★★' : score >= qs.length * 0.6 ? '★★☆' : '★☆☆';
    fb.textContent = `${stars} ${score === qs.length ? '全對，太厲害了！' : '再試一次，看看能不能全對。'}`;
    fb.className = 'game-feedback ok';
    beep(880, 0.12, 'sine', 0.05);
  };

  const evaluate = () => {
    if (locked) return;
    const q = qs[idx];
    if (!q) return;
    const v = input.value.trim();
    if (!v) return;
    locked = true;
    if (check(q.answer, v)) {
      score++;
      fb.textContent = '✓ 正確';
      fb.className = 'game-feedback ok';
      beep(720, 0.07, 'triangle', 0.04);
    } else {
      fb.textContent = `✗ 正確答案：${q.answer}`;
      fb.className = 'game-feedback bad';
    }
    idx++;
    if (idx >= qs.length) {
      setTimeout(() => finish(), 700);
      return;
    }
    setTimeout(() => {
      if (stage.isConnected) show();
    }, 700);
  };

  submit.addEventListener('click', evaluate);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') evaluate();
  });

  restart.addEventListener('click', () => begin());

  startBtn.addEventListener('click', () => begin());

  function begin() {
    startBtn.hidden = true;
    restart.hidden = true;
    input.hidden = false;
    submit.hidden = false;
    score = 0;
    idx = 0;
    left = limits;
    timeEl.textContent = `${left} 秒`;
    make();
    if (!qs.length) {
      promptEl.textContent = '這個課題暫時沒有題目。';
      input.hidden = true;
      submit.hidden = true;
      return;
    }
    startTimer();
    show();
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      left--;
      if (!stage.isConnected) {
        clearInterval(timer);
        return;
      }
      timeEl.textContent = `${left} 秒`;
      if (left <= 0) finish();
    }, 1000);
  }

  if (cfg.autoStart) begin();
}
