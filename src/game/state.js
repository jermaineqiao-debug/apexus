// 存档：只存在本机浏览器里，每门课一份。done[关卡序号] = 该关获得的晶核数。
const BASE = 'apexus-rpg-v1';
const keyOf = id => (!id || id === 'calc-ab') ? BASE : BASE + ':' + id;      // 微积分 AB 沿用最早的存档名，旧进度不丢
let KEY = BASE;
export const state = { done: {}, pages: {} };
export function loadState() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.done) state.done = s.done; if (s && s.pages) state.pages = s.pages; } catch (e) {} }
export function saveState() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
export function resetState() { state.done = {}; state.pages = {}; try { localStorage.removeItem(KEY); } catch (e) {} }
/** 换一门课：换存档，读出这门课的进度。 */
export function useSave(id) { KEY = keyOf(id); state.done = {}; state.pages = {}; loadState(); }
/** 不切换，只看某门课已经通过几关。 */
export function peekDone(id) { try { const s = JSON.parse(localStorage.getItem(keyOf(id))); return s && s.done ? Object.keys(s.done).length : 0; } catch (e) { return 0; } }
export const crystals = () => Object.values(state.done).reduce((a, b) => a + b, 0);
export const rank = c => c >= 27 ? '归一剑主' : c >= 22 ? '执剑者' : c >= 14 ? '内门弟子' : c >= 6 ? '外门弟子' : '求知者';
