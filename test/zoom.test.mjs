import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

const win = new Window({ url: 'https://example.test/' });
globalThis.window = win;
globalThis.document = win.document;
globalThis.HTMLElement = win.HTMLElement;
globalThis.CustomEvent = win.CustomEvent;

const { enableZoomPan } = await import('../docs/assets/js/zoom.js');

test('圖表縮放控制器：放大、縮小、重設', () => {
  const box = document.createElement('div');
  box.innerHTML = '<svg viewBox="0 0 100 100"><rect x="10" y="10" width="40" height="40"/></svg>';
  document.body.appendChild(box);
  const ctl = enableZoomPan(box, { max: 3 });
  assert.ok(ctl, '應回傳控制器');
  assert.ok(box.classList.contains('zoomable'));

  const svg = box.querySelector('svg');
  ctl.zoomIn();
  assert.match(svg.style.transform, /scale\(1\.25\)/);
  ctl.zoomIn();
  assert.match(svg.style.transform, /scale\(1\.5625\)/);
  ctl.zoomOut();
  assert.match(svg.style.transform, /scale\(1\.25\)/);
  ctl.reset();
  assert.match(svg.style.transform, /scale\(1\)/);
  box.remove();
});

test('沒有 SVG 時回傳 null', () => {
  const box = document.createElement('div');
  document.body.appendChild(box);
  assert.equal(enableZoomPan(box), null);
  box.remove();
});

test('雙指拉開會放大圖表', () => {
  const box = document.createElement('div');
  box.innerHTML = '<svg viewBox="0 0 100 100"><rect width="50" height="50"/></svg>';
  document.body.appendChild(box);
  const ctl = enableZoomPan(box, { max: 3 });
  const svg = box.querySelector('svg');
  const fire = (type, id, x, y) => {
    const ev = new win.PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' });
    box.dispatchEvent(ev);
  };
  fire('pointerdown', 1, 50, 50);
  fire('pointerdown', 2, 100, 50);
  fire('pointermove', 2, 150, 50);
  assert.match(svg.style.transform, /scale\(2\)/);
  ctl.reset();
  assert.match(svg.style.transform, /scale\(1\)/);
  box.remove();
});
