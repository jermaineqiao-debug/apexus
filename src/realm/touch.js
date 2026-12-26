// 触屏操作：左下摇杆走动（推到底是快走），右下按钮交互，其余地方拖动转视角。只在触屏设备上出现。
import { api } from './scene.js';

export function initTouch(act) {
  if (!(window.matchMedia && matchMedia('(pointer:coarse)').matches) && !('ontouchstart' in window)) return;
  const root = document.createElement('div'); root.id = 'touch';
  root.innerHTML = '<div id="stick"><i></i></div><div id="tbtns"><button id="t-act" type="button">交互</button></div>'; document.body.appendChild(root);
  const stick = root.querySelector('#stick'), nub = stick.firstChild; let id = null;
  const set = (x, y) => { const k = api.walk.keys; nub.style.transform = 'translate(' + x * 38 + 'px,' + y * 38 + 'px)'; k.w = y < -0.3; k.s = y > 0.3; k.a = x < -0.3; k.d = x > 0.3; k.shift = Math.hypot(x, y) > 0.92; };
  const move = e => { if (e.pointerId !== id) return; const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } set(x, y); e.preventDefault(); };
  const end = e => { if (e.pointerId === id) { id = null; set(0, 0); } };
  stick.addEventListener('pointerdown', e => { id = e.pointerId; try { stick.setPointerCapture(id); } catch (err) {} if (!api.locked) api.startWalk(); move(e); });
  stick.addEventListener('pointermove', move); stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  root.querySelector('#t-act').addEventListener('click', e => { e.preventDefault(); act(); });
}
