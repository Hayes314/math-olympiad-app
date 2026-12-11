// 圖表雙指縮放／平移／旋轉（只作用於圖表，不影響頁面）

export function enableZoomPan(container, opts = {}) {
  const svg = container.querySelector('svg');
  if (!svg) return null;

  const min = opts.min ?? 1;
  const max = opts.max ?? 4;
  const canRotate = Boolean(opts.rotate);
  const panMode = opts.panMode || 'auto'; // auto: 放大後單指平移；two: 只准雙指平移
  const st = { s: 1, x: 0, y: 0, r: 0 };
  const pointers = new Map();
  let pinch = null;
  let pan = null;
  let suppressClick = false;

  container.classList.add('zoomable');

  const apply = () => {
    svg.style.transformOrigin = '0 0';
    svg.style.transform = `translate(${st.x}px, ${st.y}px) scale(${st.s}) rotate(${st.r}deg)`;
    svg.style.transition = 'none';
  };

  const local = (e) => {
    const r = container.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const clampScale = (v) => Math.max(min, Math.min(max, v));

  const zoomAt = (point, factor) => {
    const next = clampScale(st.s * factor);
    const k = next / st.s;
    st.x = point.x - (point.x - st.x) * k;
    st.y = point.y - (point.y - st.y) * k;
    st.s = next;
    if (st.s <= min + 1e-6) {
      st.s = min;
      st.x = 0;
      st.y = 0;
      st.r = 0;
    }
    apply();
  };

  const reset = () => {
    st.s = 1;
    st.x = 0;
    st.y = 0;
    st.r = 0;
    apply();
  };

  const startPinch = () => {
    const [a, b] = [...pointers.values()];
    pinch = {
      dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      angle: Math.atan2(b.y - a.y, b.x - a.x),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      s0: st.s,
      x0: st.x,
      y0: st.y,
      r0: st.r,
    };
    pan = null;
    suppressClick = true;
    container.dispatchEvent(new CustomEvent('zoomstart', { bubbles: true }));
  };

  const movePinch = () => {
    if (!pinch || pointers.size < 2) return;
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const s = clampScale(pinch.s0 * (dist / pinch.dist));
    const k = s / pinch.s0;
    st.s = s;
    st.x = mid.x - (pinch.mid.x - pinch.x0) * k;
    st.y = mid.y - (pinch.mid.y - pinch.y0) * k;
    if (canRotate) {
      let da = Math.atan2(b.y - a.y, b.x - a.x) - pinch.angle;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      st.r = pinch.r0 + (da * 180) / Math.PI;
    }
    if (st.s <= min + 1e-6) {
      st.s = min;
      st.x = 0;
      st.y = 0;
      st.r = 0;
    }
    apply();
  };

  container.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointers.set(e.pointerId, local(e));
      try {
        container.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      if (pointers.size === 2) startPinch();
      else if (pointers.size === 1 && panMode !== 'two' && st.s > min + 1e-6) {
        pan = { ...local(e), x0: st.x, y0: st.y };
      }
    },
    { passive: true }
  );

  container.addEventListener(
    'pointermove',
    (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, local(e));
      if (pointers.size >= 2) movePinch();
      else if (pan) {
        const p = local(e);
        st.x = pan.x0 + (p.x - pan.x);
        st.y = pan.y0 + (p.y - pan.y);
        apply();
      }
    },
    { passive: true }
  );

  const end = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2 && pinch) {
      pinch = null;
      container.dispatchEvent(new CustomEvent('zoomend', { bubbles: true }));
      window.setTimeout(() => {
        suppressClick = false;
      }, 60);
    }
    if (pointers.size === 0) pan = null;
  };
  container.addEventListener('pointerup', end);
  container.addEventListener('pointercancel', end);

  container.addEventListener(
    'click',
    (e) => {
      if (suppressClick) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );

  container.addEventListener('dblclick', (e) => {
    e.preventDefault();
    reset();
  });

  container.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && st.s <= min + 1e-6) return; // 普通滾輪先讓頁面捲動
      e.preventDefault();
      zoomAt(local(e), Math.exp(-e.deltaY * 0.0015));
    },
    { passive: false }
  );

  apply();

  return {
    zoomIn: () => zoomAt({ x: container.clientWidth / 2, y: container.clientHeight / 2 }, 1.25),
    zoomOut: () => zoomAt({ x: container.clientWidth / 2, y: container.clientHeight / 2 }, 0.8),
    reset,
    get state() {
      return { ...st };
    },
  };
}
