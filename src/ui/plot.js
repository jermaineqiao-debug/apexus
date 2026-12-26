// 试炼面板里的互动函数图：一张 canvas + 一个滑块 + 一行说明。
// 用法：mountPlot(容器元素, 关卡序号)。画笔 P 的方法见下方 pen()。
import { VIZ } from '../game/viz.js';

const COL = { ink: '#eef2f8', seal: '#ff7a66', gold: '#e0b95e', line: 'rgba(190,208,236,.3)', mute: '#a9b6cf', paper: '#0f1830' };

function pen(cv) {
  const c = cv.getContext('2d'), col = n => COL[n] || n;
  const d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineWidth = 2; c.lineJoin = 'round';
  let a, b, lo, hi; const X = x => (x - a) / (b - a) * w, Y = y => h - (y - lo) / (hi - lo) * h;
  return {
    set(x0, x1, y0, y1, eq) { lo = y0; hi = y1; a = x0; b = x1; if (eq) { const half = (y1 - y0) / 2 * w / h, m = (x0 + x1) / 2; a = m - half; b = m + half; } },
    axes() { c.strokeStyle = col('line'); c.lineWidth = 1; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(w, Y(0)); c.moveTo(X(0), 0); c.lineTo(X(0), h); c.stroke(); c.lineWidth = 2; },
    fn(f, k) { c.strokeStyle = col(k); c.beginPath(); let on = 0; for (let px = 0; px <= w; px++) { const y = f(a + px / w * (b - a)); if (!isFinite(y)) { on = 0; continue; } on ? c.lineTo(px, Y(y)) : c.moveTo(px, Y(y)); on = 1; } c.stroke(); },
    line(x1, y1, x2, y2, k) { c.strokeStyle = col(k); c.beginPath(); c.moveTo(X(x1), Y(y1)); c.lineTo(X(x2), Y(y2)); c.stroke(); },
    dot(x, y, k, hollow) { c.beginPath(); c.arc(X(x), Y(y), 5, 0, 7); c.fillStyle = hollow ? col('paper') : col(k); c.fill(); c.strokeStyle = col(k); c.stroke(); },
    circle(x, y, r, k, dash) { c.strokeStyle = col(k); c.setLineDash(dash ? [5, 5] : []); c.beginPath(); c.arc(X(x), Y(y), r * w / (b - a), 0, 7); c.stroke(); c.setLineDash([]); },
    rect(x, y, rw, rh) { c.globalAlpha = 0.28; c.fillStyle = col('gold'); c.fillRect(X(x), Y(y + rh), X(x + rw) - X(x), Y(y) - Y(y + rh)); c.globalAlpha = 1; c.strokeStyle = col('gold'); c.lineWidth = 1; c.strokeRect(X(x), Y(y + rh), X(x + rw) - X(x), Y(y) - Y(y + rh)); c.lineWidth = 2; },
    tick(x, y, m) { const dx = w / (b - a), dy = m * h / (hi - lo), n = Math.hypot(dx, dy), ux = dx / n * 9, uy = dy / n * 9; c.strokeStyle = col('mute'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(x) - ux, Y(y) + uy); c.lineTo(X(x) + ux, Y(y) - uy); c.stroke(); c.lineWidth = 2; },
  };
}

export function mountPlot(box, idx) {
  const v = VIZ[idx]; if (!v) return;
  box.innerHTML = `<canvas></canvas><input type="range" id="plot-slider" min="${v.sl[0]}" max="${v.sl[1]}" value="${v.sl[2]}" aria-label="拖动滑块"><div class="cap"></div>`;
  const cv = box.querySelector('canvas'), sl = box.querySelector('input'), cap = box.querySelector('.cap');
  const draw = () => { if (cv.clientWidth) cap.innerHTML = v.draw(pen(cv), +sl.value); };
  sl.oninput = draw; draw();
}
