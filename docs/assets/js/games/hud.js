// 遊戲 HUD：任務、分數、連擊、完成結算

let audio = null;

function ctxAudio() {
  if (audio === null) {
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audio = false;
    }
  }
  return audio;
}

export function beep(freq = 660, dur = 0.09, type = 'sine', gain = 0.05) {
  const ac = ctxAudio();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g).connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.stop(ac.currentTime + dur + 0.02);
  } catch {
    /* 靜音環境忽略 */
  }
}

function confetti(stage) {
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#4c6ef5', '#12b886', '#f59f00', '#e8590c', '#e64980'];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i');
    s.style.left = `${12 + Math.random() * 76}%`;
    s.style.background = colors[i % colors.length];
    s.style.animationDelay = `${Math.random() * 0.12}s`;
    s.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(s);
  }
  stage.appendChild(box);
  window.setTimeout(() => box.remove(), 1100);
}

export function createHud(stage, opts = {}) {
  const total = opts.total || 5;
  let score = 0;
  let combo = 0;
  let done = 0;
  let finished = false;

  const bar = document.createElement('div');
  bar.className = 'hud';
  bar.innerHTML = `
    <div class="hud-row">
      <span class="hud-task" id="hud-task"></span>
      <span class="hud-stats"><b id="hud-score">0</b> 分 <em id="hud-combo"></em></span>
    </div>
    <div class="hud-bar"><i id="hud-fill"></i></div>`;
  stage.prepend(bar);

  const taskEl = bar.querySelector('#hud-task');
  const scoreEl = bar.querySelector('#hud-score');
  const comboEl = bar.querySelector('#hud-combo');
  const fill = bar.querySelector('#hud-fill');

  const update = () => {
    scoreEl.textContent = String(score);
    comboEl.textContent = combo >= 2 ? `×${Math.min(combo, 5)} 連擊` : '';
    fill.style.width = `${Math.round((done / total) * 100)}%`;
  };

  const overlay = document.createElement('div');
  overlay.className = 'hud-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="hud-card">
      <div class="hud-stars" id="hud-stars">★★★</div>
      <p class="hud-done" id="hud-done"></p>
      <button class="btn" type="button" id="hud-again">再玩一次</button>
    </div>`;
  stage.appendChild(overlay);

  overlay.querySelector('#hud-again').addEventListener('click', () => {
    overlay.hidden = true;
    finished = false;
    score = 0;
    combo = 0;
    done = 0;
    update();
    if (typeof opts.onRestart === 'function') opts.onRestart();
  });

  return {
    task(text) {
      taskEl.textContent = text ? `任務：${text}` : '';
    },
    hit(points = 10) {
      if (finished) return;
      combo++;
      const mult = Math.min(combo, 5);
      score += points * mult;
      done = Math.min(total, done + 1);
      update();
      beep(520 + mult * 80, 0.08, 'triangle');
      confetti(stage);
      if (done >= total) finish();
    },
    miss() {
      combo = 0;
      update();
      beep(180, 0.12, 'sawtooth', 0.03);
    },
    get done() {
      return done;
    },
    get score() {
      return score;
    },
    finish,
    reset() {
      overlay.hidden = true;
      finished = false;
      score = 0;
      combo = 0;
      done = 0;
      update();
    },
  };

  function finish() {
    finished = true;
    const stars = score >= total * 40 ? 3 : score >= total * 20 ? 2 : 1;
    overlay.querySelector('#hud-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    overlay.querySelector('#hud-done').textContent = `完成 ${total} 個任務，共 ${score} 分！`;
    overlay.hidden = false;
    [660, 784, 988].forEach((f, i) => window.setTimeout(() => beep(f, 0.12, 'sine', 0.06), i * 110));
    confetti(stage);
  }
}
