// 课程表：十二门课共用一套玩法和同一个世界观，每门课九关。
// 界面和图示模块始终读 levels.js 的 LEVELS 与 viz.js 的 VIZ 这两个数组，换课就是把数组里的内容换掉。
import { LEVELS, fx } from './levels.js';
import { isEn, onLang } from './lang.js';
import { VIZ } from './viz.js';
import * as precalc from './courses/precalc.js';
import * as bc from './courses/calc_bc.js';
import * as mech from './courses/phys_mech.js';
import * as em from './courses/phys_em.js';
import * as chem from './courses/chem.js';
import * as csa from './courses/csa.js';
import * as bio from './courses/bio.js';
import * as econ from './courses/econ.js';
import * as calc3 from './courses/calc3.js';
import * as diffeq from './courses/diffeq.js';
import * as linalg from './courses/linalg.js';

import en_calc_ab from './courses/en/calc_ab.js';
import en_precalc from './courses/en/precalc.js';
import en_calc_bc from './courses/en/calc_bc.js';
import en_phys_mech from './courses/en/phys_mech.js';
import en_phys_em from './courses/en/phys_em.js';
import en_chem from './courses/en/chem.js';
import en_csa from './courses/en/csa.js';
import en_bio from './courses/en/bio.js';
import en_econ from './courses/en/econ.js';
import en_calc3 from './courses/en/calc3.js';
import en_diffeq from './courses/en/diffeq.js';
import en_linalg from './courses/en/linalg.js';
const AB = { LEVELS: LEVELS.slice(), VIZ: VIZ.slice(), META: {
  id: 'calc-ab', course: 'AP Calculus AB', law: '数', chapter: '第一章 · 数学的边界', title: '无限剑阁', region: '中州 · 无限剑阁', zone: '试剑坪', hall: '藏锋殿',
  crystal: '数学晶核', fail: '定义域崩溃', exec: '收剑，看看世界的变化', book: '剑谱', ranks: ['求知者', '外门弟子', '内门弟子', '执剑者', '归一剑主'],
  blurb: '万物皆有理，规律即魔力。雪脊之巅的试剑坪上立着九座试炼碑。山上的人用剑研究变化，他们管求导叫析剑，管积分叫聚剑。走近石碑，看懂它，碑文就会亮起来。',
  ending: { h: '数学的边界', p: '你用析剑看清了变化，用聚剑收拢了无穷，九座试炼碑都亮了起来，藏锋殿灯火通明。', next: '剑阁给了你描述变化的语言，却推不动一滴水。推得动的力量，要到西域的天工雷音堡去找。' },
  theme: { prop: 'censer', wall: [0.95, 0.27, 0.2], lacquer: [0.86, 0.2, 0.15], door: [0.88, 0.26, 0.19], accent: [0.3, 0.62, 0.58], roof: [1, 1, 1], exposure: 1 } } };

// 英文稿：译好一门登记一门。没登记的课在英文界面下仍显示中文内容。
const EN = { 'calc-ab': en_calc_ab, 'precalc': en_precalc, 'calc-bc': en_calc_bc, 'phys-mech': en_phys_mech, 'phys-em': en_phys_em, 'chem': en_chem, 'csa': en_csa, 'bio': en_bio, 'econ': en_econ, 'calc3': en_calc3, 'diffeq': en_diffeq, 'linalg': en_linalg };
const TEXT = ['course', 'law', 'chapter', 'title', 'region', 'zone', 'crystal', 'fail', 'exec', 'book', 'ranks', 'blurb', 'ending'], FX = /<span class="fx">.*?<\/span>/g;
/** 英文稿里的 {0}、{1} 指中文原句里的第几个算式（保证两种语言的算式一字不差），[[…]] 是英文稿自己写的算式。 */
export const fill = (en, zh) => { const f = String(zh).match(FX) || []; return String(en).replace(/\{(\d+)\}/g, (m, n) => f[+n] || m).replace(/\[\[(.+?)\]\]/g, (m, t) => fx(t)); };
function build(c) {
  const e = EN[c.id]; c.zh = Object.fromEntries(TEXT.map(k => [k, c[k]])); c.zh.hallName = c.hall; c.zhLevels = c.levels;
  if (e) { c.en = { ...e.meta }; c.enLevels = c.levels.map((z, i) => { const t = e.levels[i]; return { ...z, art: t.art, unit: t.unit, place: t.place, story: fill(t.story, z.story), scroll: fill(t.scroll, z.scroll), done: fill(t.done, z.done),
    qs: z.qs.map((q, j) => { const u = t.qs[j]; return { ...q, q: fill(u.q, q.q), o: q.o.map((o, m) => u.o && u.o[m] != null ? fill(u.o[m], o) : o), why: fill(u.why, q.why), bk: fill(u.bk, q.bk) }; }) }; }); }
  return c;
}
export const COURSES = [precalc, AB, bc, calc3, diffeq, linalg, mech, em, chem, bio, csa, econ].map(c => build({ ...c.META, levels: c.LEVELS, viz: c.VIZ }));
export let current = COURSES[1];
/** 按当前语言把每门课的文字换好。hall 始终是匾额上的三个汉字，界面里用 hallName。 */
function applyLang() { for (const c of COURSES) { const en = isEn() && c.en; Object.assign(c, en ? c.en : c.zh); c.levels = en ? c.enLevels : c.zhLevels; c.translated = !!c.en; } LEVELS.splice(0, LEVELS.length, ...current.levels); }
applyLang(); onLang(applyLang);
/** 换课：把这门课的关卡和图示装进界面读的那两个数组。 */
export function setCourse(id) {
  current = COURSES.find(c => c.id === id) || COURSES[1];
  LEVELS.splice(0, LEVELS.length, ...current.levels); VIZ.splice(0, VIZ.length, ...current.viz);
  return current;
}
/** 位阶：晶核数达到 6、14、22、27 各升一阶。 */
export const rankOf = (c, n = current) => n.ranks[c >= 27 ? 4 : c >= 22 ? 3 : c >= 14 ? 2 : c >= 6 ? 1 : 0];
