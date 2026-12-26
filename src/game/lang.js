// 语言：zh 或 en。界面文字和课程内容都从这里取；选了哪种记在本机浏览器里。
// 没选过时跟随浏览器：中文浏览器用中文，其余用英文。命令行工具里（没有 window）固定用中文。
let lang = 'zh', saved = null;
try { saved = localStorage.getItem('apexus-lang'); } catch (e) {}
if (saved === 'en' || saved === 'zh') lang = saved;
else if (typeof window !== 'undefined' && typeof navigator !== 'undefined') lang = /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
try { document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'; } catch (e) {}
const subs = [];
export const getLang = () => lang, isEn = () => lang === 'en';
/** 取当前语言的那一份。没有英文稿时退回中文。 */
export const L = (zh, en) => lang === 'en' && en != null ? en : zh;
/** 图示说明专用的同一个取法，起个不容易和作图里的变量撞名的名字。 */
export const LC = (zh, en) => L(zh, en);
export function setLang(l) { lang = l === 'en' ? 'en' : 'zh'; try { localStorage.setItem('apexus-lang', lang); } catch (e) {} document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'; for (const f of subs) f(lang); }
export const onLang = f => { subs.push(f); };
