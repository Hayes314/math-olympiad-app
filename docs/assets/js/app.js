import { loadContent } from './data.js';
import { init } from './ui.js';

const VERSION = '1.0.0';
const app = document.getElementById('app');

async function boot() {
  try {
    const content = await loadContent();
    if (content.missing.length) {
      console.warn('未載入的年級內容：', content.missing.join(', '));
    }
    init(content);
    const info = document.getElementById('build-info');
    if (info) info.textContent = `v${VERSION} · ${content.topics.size} 課題`;
  } catch (err) {
    console.error(err);
    app.innerHTML = `
      <div class="notice">
        <b>載入失敗</b><br>
        ${String(err.message || err)}<br><br>
        請確認是透過網站伺服器開啟（不是直接雙擊 index.html），然後重新整理。
      </div>`;
  }
}

boot();

