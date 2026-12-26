// 界面层（DOM 叠在画布上）：HUD、对话框、试炼面板。
// ui.mode: 'title' | 'play' | 'talk' | 'trial' | 'end'。只有 'play' 时玩家能移动。
import { LEVELS, NUM } from '../game/levels.js';
import { mountPlot } from './plot.js';
import { sfx } from '../engine/audio.js';
import { L } from '../game/lang.js';
const TN = i => L('第' + NUM[i] + '关', 'Trial ' + (i + 1)), ST = t => L(t, { 观测: 'Observe', 建模: 'Model', 推演: 'Derive', 破阵: 'Break' }[t] || t);

/** 各宗门说法不同的几个词，换课时由调用方改写。 */
export const T = { crystal: '数学晶核', fail: '定义域崩溃', exec: '收剑，看看世界的变化', book: '剑谱', chapter: '第一章 · 数学的边界' };

const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const ui = { mode: 'title' };

export function setZone(region, name) { $('zone-sub').textContent = region; $('zone-name').textContent = name; }
export function setQuest(html) { $('quest-text').innerHTML = html; }
export function setStats(c, rank) { $('crystals').textContent = c; $('rank').textContent = rank; }
let lastPrompt;
export function setPages(n, total) { const e = $('pages'); if (e) e.textContent = n + '/' + total; }
export function setPrompt(text) { if (text === lastPrompt) return; lastPrompt = text; const p = $('prompt'); p.hidden = !text; if (text) p.innerHTML = `<kbd>E</kbd> ${text}`; }
let toastTimer;
export function toast(text) { const t = $('toast'); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3200); }

// ---------- 对话 ----------
let queue = [], after = null;
export function say(lines, done) { queue = lines.slice(); after = done || null; ui.mode = 'talk'; $('dialogue').hidden = false; setPrompt(null); advance(); }
export function advance() {
  if (ui.mode !== 'talk') return;
  if (!queue.length) { $('dialogue').hidden = true; ui.mode = 'play'; const f = after; after = null; if (f) f(); return; }
  const l = queue.shift(); $('dlg-who').textContent = l.who; $('dlg-text').innerHTML = l.text; sfx('talk');
  $('dlg-next').textContent = queue.length ? L('继续 (E)', 'Next (E)') : L('好 (E)', 'OK (E)');
}

// ---------- 试炼：观测 → 建模 → 推演 → 执行 ----------
export function openTrial(idx, onWin, hooks = {}) {
  const l = LEVELS[idx], box = $('trial'); let qi = 0, stab = 3, miss = 0, hinted = false;
  ui.mode = 'trial'; box.hidden = false; setPrompt(null); sfx('open');
  box.innerHTML = `<header><div><div class="tag">${TN(idx)} · ${l.unit}</div><h2>${l.art}</h2></div><button id="trial-close">${L('稍后再来', 'Later')}</button></header>
    <details class="scroll" open><summary>${L('知识卷轴', 'Scroll of Knowledge')}</summary>${l.scroll}</details>
    <div class="viz" id="viz"></div>
    <div class="stab" id="stab"></div><div id="qs"></div>`;
  box.scrollTop = 0;
  const step = (k, ok) => { try { if (hooks.onStep) hooks.onStep(k, l.qs.length, ok); } catch (e) {} };
  const close = () => { box.hidden = true; ui.mode = 'play'; try { if (hooks.onClose) hooks.onClose(); } catch (e) {} };
  $('trial-close').onclick = close;
  const drawStab = () => { $('stab').innerHTML = L('术式稳定度 ', 'Stability ') + [0, 1, 2].map(i => `<i class="${i < stab ? '' : 'off'}"></i>`).join(''); };
  const ask = () => {
    const q = l.qs[qi], card = el('div', 'q', `<p><span class="stage">${ST(q.st)}</span>${q.q}</p>`), opts = el('div', 'opts'), fb = el('div', 'fb');
    q.o.map((t, i) => [t, i]).sort(() => Math.random() - 0.5).forEach(([t, i]) => {
      const b = el('button', '', t); if (i === 0) b.dataset.ok = '1';
      b.onclick = () => {
        if (i === 0) {
          b.className = 'right'; opts.querySelectorAll('button').forEach(x => { x.disabled = true; }); card.querySelectorAll('.hint').forEach(x => x.remove());
          fb.className = 'fb good'; fb.textContent = L('推演无误。', 'Correct.'); card.append(el('div', 'why', q.why)); sfx('right');
          qi++; step(qi, true); qi < l.qs.length ? ask() : win();
        } else {
          b.className = 'wrong'; b.disabled = true; stab--; miss++; drawStab(); sfx('wrong'); step(qi, false);
          if (stab <= 0) {
            opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
            fb.className = 'fb bad'; fb.textContent = L(`反噬：${q.bk}。稳定度归零，${T.fail}。`, `Backlash: ${q.bk}. Stability is gone: ${T.fail}.`);
            const r = el('button', 'act', L('稳住心神，重来', 'Steady yourself and retry')); r.onclick = () => openTrial(idx, onWin, hooks); card.append(r);
          } else { fb.className = 'fb bad'; fb.textContent = L(`反噬：${q.bk}。稳定度 −1，再想想。`, `Backlash: ${q.bk}. Stability −1. Think again.`); }
        }
      };
      opts.append(b);
    });
    card.append(opts);
    if (!hinted) {
      const hb = el('button', 'hint', L('请教前辈：去掉一个错项（本关少得一枚晶核）', 'Ask a senior: remove one wrong option (costs one crystal this trial)'));
      hb.onclick = () => { const wrong = [...opts.querySelectorAll('button')].filter(x => !x.disabled && x.dataset.ok !== '1'); if (wrong.length > 1) { const w = wrong[Math.floor(Math.random() * wrong.length)]; w.disabled = true; w.className = 'wrong'; } hinted = true; document.querySelectorAll('#qs .hint').forEach(x => x.remove()); };
      card.append(hb);
    }
    card.append(fb); $('qs').append(card); card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const win = () => {
    const got = Math.max(1, 3 - miss - (hinted ? 1 : 0)); sfx('done');
    const x = el('div', 'exec', `<p><span class="stage gold">${L('执行', 'Execute')}</span>${l.done}</p><p>${L(`获得${T.crystal} <strong>${got}</strong> 枚${got < 3 ? '（零失误可得 3 枚）' : ''}。`, `You earn <strong>${got}</strong> ${T.crystal}${got < 3 ? ' (3 for a flawless run)' : ''}.`)}</p>`);
    const b = el('button', 'act', T.exec); b.onclick = () => { close(); onWin(got); }; x.append(b);
    $('trial-close').hidden = true; $('qs').append(x); x.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  mountPlot($('viz'), idx); drawStab(); step(0, true); ask();
}

// ---------- 章节结语 ----------
export function showEnding(crystals, rank, total) {
  const e = $('ending'); if (!e) return;
  $('end-stats').innerHTML = `${T.crystal} <b>${crystals}</b> / ${total}　${L('位阶', 'Rank')} <b>${rank}</b>`;
  e.hidden = false; ui.mode = 'end';
  $('end-close').onclick = () => { e.hidden = true; ui.mode = 'play'; };
}

// ---------- 小地图 ----------
export function drawMap(m, px, pz, yaw, isDone) {
  const cv = $('minimap'); if (!cv || !m) return;
  try {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, S = H / 190, X = x => W / 2 + x * S, Z = z => (z + 122) * S;
  c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(238,242,248,.16)'; c.beginPath(); c.arc(X(m.court.x), Z(m.court.z), m.court.r * S, 0, 7); c.fill();        // 试剑坪
  c.fillRect(X(-17), Z(m.hall.z - 9), 34 * S, 17 * S);                                                                          // 藏锋殿
  c.strokeStyle = 'rgba(238,242,248,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), Z(m.bridge.z0)); c.lineTo(X(0), Z(m.bridge.z1)); c.stroke();   // 桥
  c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(0), Z(62)); c.lineTo(X(0), Z(m.bridge.z0)); c.moveTo(X(0), Z(m.bridge.z1)); c.lineTo(X(0), Z(m.court.z + m.court.r)); c.stroke();   // 路
  c.strokeStyle = '#cf4433'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(-9), Z(m.gateZ)); c.lineTo(X(9), Z(m.gateZ)); c.stroke();   // 山门
  const dot = (x, z, col, r = 3) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Z(z), r, 0, 7); c.fill(); };
  for (const [x, z, lv] of m.npcs) dot(x, z, isDone(lv) ? '#63cfa2' : '#e0b95e', 3.5);
  for (const [lv, x, z] of m.anchors) dot(x, z, isDone(lv) ? '#63cfa2' : isDone(lv - 1) ? '#e0b95e' : 'rgba(169,182,207,.6)');
  c.save(); c.translate(X(px), Z(pz)); c.rotate(-yaw + Math.PI);                 // 玩家：朝向箭头
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -7); c.lineTo(5, 6); c.lineTo(0, 3); c.lineTo(-5, 6); c.closePath(); c.fill(); c.restore();
  } catch (e) {}
}

// ---------- 剑谱：九关一览，已开启的关卡可以重读知识卷轴和函数图 ----------
export function openJournal(done) {
  const box = $('trial'); ui.mode = 'trial'; box.hidden = false; setPrompt(null); sfx('open');
  const close = () => { box.hidden = true; ui.mode = 'play'; };
  const list = () => {
    box.innerHTML = `<header><div><div class="tag">${T.chapter}</div><h2>${T.book}</h2></div><button id="trial-close">${L('合上', 'Close')}</button></header><div class="jlist" id="jlist"></div>`;
    box.scrollTop = 0; $('trial-close').onclick = close;
    LEVELS.forEach((l, i) => {
      const open = i === 0 || done[i - 1] != null, got = done[i];
      const b = el('button', '', `<span class="n">${L(NUM[i], i + 1)}</span><span><span class="a">${l.art}</span><span class="u">${l.unit}</span></span><span class="s">${got != null ? L('晶核 ', 'Crystals ') + got + ' / 3' : open ? L('可挑战', 'Open') : L('未开启', 'Locked')}</span>`);
      b.disabled = !open; b.onclick = () => page(i); $('jlist').append(b);
    });
  };
  const page = i => {
    const l = LEVELS[i];
    box.innerHTML = `<header><div><div class="tag">${TN(i)} · ${l.unit}</div><h2>${l.art}</h2></div><button id="trial-close">${L('返回' + T.book, 'Back to ' + T.book)}</button></header>
      <p class="tag">${l.place}</p><div class="scroll">${l.scroll}</div><div class="viz" id="viz"></div>`;
    box.scrollTop = 0; $('trial-close').onclick = list; mountPlot($('viz'), i);
  };
  list();
}
