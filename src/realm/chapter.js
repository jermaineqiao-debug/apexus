// 写实版的玩法：坪上九座试炼碑。画面全在 scene.js，这里只做：选一门课 → 走近石碑 → 听一段缘起 → 试炼 → 碑文亮起，殿里的灯火渐明。
// 七门课共用这一套；题目、对话框、试炼面板、存档都沿用 src/game、src/ui 里的模块。
import { DefaultLoadingManager } from 'three';
import { api, ready } from './scene.js';
import { initTouch } from './touch.js';
import { L, getLang, setLang, onLang } from '../game/lang.js';
import * as UI from '../ui/ui.js';
import { LEVELS, NUM } from '../game/levels.js';
import { COURSES, setCourse, rankOf } from '../game/courses.js';
import { state, saveState, resetState, crystals, useSave, peekDone } from '../game/state.js';
import { initAudio, setMuted, isMuted, sfx } from '../engine/audio.js';

const $ = id => document.getElementById(id), N = 9;
const WHERE_EN = ['the first stele from the south on the west side', 'the second stele on the west side', 'the third stele on the west side', 'the fourth stele on the west side', 'the first stele from the south on the east side', 'the second stele on the east side', 'the third stele on the east side', 'the fourth stele on the east side', 'the stele before the hall'];
const qLabel = () => L('画质：', 'Quality: ') + L(['低', '中', '高'], ['low', 'mid', 'high'])[api.state.q];
const WHERE = ['西列由南数第一座', '西列第二座', '西列第三座', '西列第四座', '东列由南数第一座', '东列第二座', '东列第三座', '东列第四座', '殿前'];
const isDone = i => state.done[i] != null, isOpen = i => i === 0 || isDone(i - 1), doneCount = () => LEVELS.reduce((a, l, i) => a + (isDone(i) ? 1 : 0), 0);
let near = -1, started = false, zoneName = '', course = COURSES[1], sceneReady = false;
document.body.classList.add('at-title');   // 标题页上不显示地名和目标两块牌子

function refresh() {
  const k = doneCount(), next = LEVELS.findIndex((l, i) => !isDone(i));
  UI.setStats(crystals(), rankOf(crystals(), course));
  if (sceneReady) { api.steles.forEach((s, i) => s.light(isDone(i), !started)); api.setHallGlow(k / N); api.setEntropy(1 - k / N, !started); api.setMech(LEVELS.map((l, i) => isDone(i)), !started); api.setBoss(isDone(N - 1) ? 'gone' : 'idle', !started); }   // 亮一座碑，天地就松动一分
  UI.setQuest(next < 0 ? L(`九座试炼碑都已亮起，${course.hall}灯火通明。可以走近任意一座碑重温。`, `All nine steles are lit and ${course.hallName} is ablaze with light. Walk up to any stele to revisit it.`)
    : L(`找到<strong>${WHERE[next]}</strong>的试炼碑：第${NUM[next]}关 <strong>${LEVELS[next].art}</strong>（已亮 ${k} / ${N}）`, `Find <strong>${WHERE_EN[next]}</strong>: Trial ${next + 1}, <strong>${LEVELS[next].art}</strong> (${k} / ${N} lit)`));
  $('reset').hidden = !Object.keys(state.done).length;
  for (const b of $('courses').children) { const c = COURSES.find(x => x.id === b.dataset.id); b.children[0].textContent = c.zh.law; b.children[1].textContent = c.course;   /* 圆章里始终是法则的那个汉字 */ b.lastChild.textContent = `${c.title} · ${peekDone(c.id)} / ${N}${getLang() === 'en' && !c.translated ? ' · 中文' : ''}`; }
}
/** 选一门课：换关卡、换存档、换用语，场景的匾额、碑文和色调跟着换。 */
function pick(id) {
  course = setCourse(id); useSave(course.id);
  Object.assign(UI.T, { crystal: course.crystal, fail: course.fail, exec: course.exec, book: course.book, chapter: course.chapter });
  try { localStorage.setItem('apexus-course', course.id); } catch (e) {}
  $('t-tag').textContent = `${L('阿佩克斯', 'Apexus')} · ${course.chapter}${L('（', ' (')}${course.course}${L('）', ')')}`; $('t-h1').textContent = course.title; $('t-blurb').textContent = course.blurb;
  $('crystal-name').textContent = course.crystal; $('journal-btn').textContent = `${course.book} (J)`;
  $('end-tag').textContent = `${L('阿佩克斯', 'Apexus')} · ${course.chapter}`; $('end-h').textContent = course.ending.h; $('end-p').textContent = course.ending.p; $('end-next').textContent = course.ending.next; $('end-close').textContent = L(`留在${course.zone}`, `Stay on ${course.zone}`);
  for (const b of $('courses').children) b.classList.toggle('on', b.dataset.id === course.id);
  zoneName = '';
  if (sceneReady) { api.setSteleLabels(course.zhLevels.map(l => l.art)); if (api.setTheme) api.setTheme({ hall: course.hall, ...course.theme }); $('start').textContent = Object.keys(state.done).length ? L(`回到${course.zone}`, `Return to ${course.zone}`) : L(`登上${course.zone}`, `Step onto ${course.zone}`); }
  refresh();
}
function act() {
  if (UI.ui.mode !== 'play' || !started || near < 0) return;
  const i = near, l = LEVELS[i];
  if (!isOpen(i)) { UI.toast(L(`碑文黯淡 · 先通过第${NUM[i - 1]}关`, `The inscription is dim · clear Trial ${i} first`)); sfx('wrong'); return; }
  api.faceStele(i);
  UI.say([{ who: L(`试炼碑 · 第${NUM[i]}关 ${l.art}`, `Trial Stele · Trial ${i + 1}: ${l.art}`), text: l.story }], () => openTrial(i));
}
function openTrial(i) {
  api.viewShift(Math.min(470, window.innerWidth));
  if (i === N - 1 && !isDone(i)) api.setBoss('confront');   // 首领关：天色压暗，灰袍人手里的灯亮起来
  UI.openTrial(i, got => {
    const first = !isDone(i);
    state.done[i] = Math.max(state.done[i] || 0, got); saveState(); refresh();
    UI.toast(L(`第${NUM[i]}关 · ${LEVELS[i].art} 已通过`, `Trial ${i + 1} · ${LEVELS[i].art} cleared`));
    if (first && i >= 7) sfx('bell');
    if (first && doneCount() === N) setTimeout(() => { if (UI.ui.mode === 'play') UI.showEnding(crystals(), rankOf(crystals(), course), N * 3); }, 5200);
  }, { onClose: () => { api.viewShift(0); api.faceStele(null); if (!isDone(N - 1)) api.setBoss('idle'); } });
}
/** 回到标题页换一门课。镜头回到自动巡游。 */
function toTitle() {
  if (UI.ui.mode !== 'play') return;
  started = false; UI.ui.mode = 'title'; UI.setPrompt(null); $('title').hidden = false; document.body.classList.add('at-title'); api.viewShift(0); api.faceStele(null); api.walk.on = false; api.tour = true; refresh();
}
// 每帧：界面不在“行走”状态时锁住场景的键鼠；走近石碑时给出提示
api.onFrame = () => {
  const play = UI.ui.mode === 'play' && started; api.locked = !play;
  if (!play) { if (UI.ui.mode !== 'talk' && UI.ui.mode !== 'trial') UI.setPrompt(null); return; }
  near = api.nearStele(3.6);
  UI.setPrompt(near < 0 ? null : !isOpen(near) ? L(`碑文黯淡（先通过第${NUM[near - 1]}关）`, `The inscription is dim (clear Trial ${near} first)`) : L(`${isDone(near) ? '重温' : '试炼'}：第${NUM[near]}关 ${LEVELS[near].art}`, `${isDone(near) ? 'Revisit' : 'Begin'} Trial ${near + 1}: ${LEVELS[near].art}`));
  const zn = api.walk.z < -22 ? L(`${course.hall}前`, `Before ${course.hallName}`) : course.zone; if (zn !== zoneName) { zoneName = zn; UI.setZone(course.region, zn); }
};
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'e' || k === 'enter' || k === ' ') { if (UI.ui.mode === 'talk') { UI.advance(); e.preventDefault(); } else if (UI.ui.mode === 'play' && k !== ' ') { act(); e.preventDefault(); } }
  else if (k === 'j' && UI.ui.mode === 'play' && started) UI.openJournal(state.done);
  else if (k === 'h' && UI.ui.mode === 'play') $('hud').hidden = !$('hud').hidden;
});
$('dlg-next').onclick = () => UI.advance();
$('prompt').onclick = () => act();
$('reset').onclick = () => { resetState(); pick(course.id); };
/** 页面上写死的那些字，按当前语言重写一遍。 */
function staticText() {
  const S = [['#quest .tag', '当前目标', 'Objective'], ['#switch', '换一卷', 'Change course'], ['#keys', 'W A S D 走动 · Shift 快走 · 按住鼠标拖动转视角 · E 交互 · J 图谱 · H 隐藏界面', 'W A S D move · Shift run · drag to look · E interact · J journal · H hide interface'], ['#classic', '旧版完整地图', 'Old full-map version'], ['#reset', '清除进度重新开始', 'Clear progress and restart'],
    ['#title .small', '开发版 0.13 · 十二门课各九关 · 十二处各是一种文明的建筑，各有自己的天地、机关和首领 · 每门课的进度分开保存，只存在本机浏览器', 'Dev build 0.13 · twelve courses, nine trials each · twelve places, each built by a different civilisation, each with its own sky, mechanisms and boss · progress is saved per course, in this browser only'], ['#t-act', '交互', 'Act'], ['#lang', 'English', '中文'], ['#t-lang', 'English', '中文']];
  for (const [q, zh, en] of S) { const e = document.querySelector(q); if (e) e.textContent = L(zh, en); }
  $('mute').textContent = isMuted() ? L('声音：关', 'Sound: off') : L('声音：开', 'Sound: on'); if (sceneReady) $('quality').textContent = qLabel(); document.title = L('阿佩克斯 无限剑阁', 'Apexus');
  $('courses').setAttribute('aria-label', L('选一门课', 'Choose a course')); $('view').setAttribute('aria-label', L('游戏画面', 'Game view'));
}
for (const [id, host] of [['lang', $('stats')], ['t-lang', document.querySelector('#title .row')]]) { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.onclick = () => { if (UI.ui.mode === 'talk' || UI.ui.mode === 'trial') return; setLang(getLang() === 'en' ? 'zh' : 'en'); }; host.appendChild(b); }
onLang(() => { staticText(); pick(course.id); zoneName = ''; });
$('journal-btn').onclick = () => { if (UI.ui.mode === 'play' && started) UI.openJournal(state.done); };
$('switch').onclick = toTitle;
$('mute').onclick = () => { setMuted(!isMuted()); $('mute').textContent = isMuted() ? L('声音：关', 'Sound: off') : L('声音：开', 'Sound: on'); };
$('quality').onclick = () => { api.autoQ = false; api.setQuality((api.state.q + 2) % 3); $('quality').textContent = qLabel(); };
$('start').onclick = () => {
  initAudio(); $('title').hidden = true; started = true; UI.ui.mode = 'play'; document.body.classList.remove('at-title');
  Object.assign(api.walk, { x: 0, z: 26.4, yaw: 0, pitch: 0.02 }); api.startWalk(); $('view').focus();
  UI.toast(`${course.region} · ${course.zone}`); refresh();
};
// 标题页上的课程卡片
for (const c of COURSES) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.id = c.id;
  const law = document.createElement('i'); law.textContent = c.law; const name = document.createElement('b'); name.textContent = c.course; const sub = document.createElement('span');
  b.append(law, name, sub); b.onclick = () => pick(c.id); $('courses').append(b);
}
// 素材有几十兆，第一次载入要等一会儿：把进度写在按钮上
DefaultLoadingManager.onProgress = (url, n, total) => { const sb = $('start'); if (sb && sb.disabled) sb.textContent = L(`载入中… ${n} / ${total}`, `Loading… ${n} / ${total}`); };

let saved = 'calc-ab'; try { saved = localStorage.getItem('apexus-course') || saved; } catch (e) {}
pick(saved);
staticText(); if ($('start').disabled) $('start').textContent = L('载入中…', 'Loading…');   // 场景还在载入时，界面文字也先按当前语言写好
export const chapter = { act, refresh, pick, isDone, isOpen };
ready.then(() => {
  sceneReady = true; api.noTourKey = true; $('quality').textContent = qLabel(); $('start').disabled = false; pick(course.id); initTouch(act); staticText();
}).catch(e => { const sb = $('start'); sb.textContent = L('载入失败', 'Failed to load'); const box = $('err'); if (box) { box.hidden = false; box.textContent += '场景载入失败：' + (e && (e.stack || e.message) || e) + '\n'; } });
