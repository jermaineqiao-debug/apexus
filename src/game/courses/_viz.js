// 各门课的图示共用的小工具。P 是 src/ui/plot.js 的画笔。
/** 参数曲线：xy(t) 返回 [x, y]，从 t0 画到 t1。 */
export const curve = (P, xy, t0, t1, k = 'ink', n = 120) => { let p = xy(t0); for (let i = 1; i <= n; i++) { const q = xy(t0 + (t1 - t0) * i / n); P.line(p[0], p[1], q[0], q[1], k); p = q; } };
/** 一排格子（数组、字符串）：hot(i) 为真的格子涂金。 */
export const cells = (P, n, hot, y = 0) => { for (let i = 0; i < n; i++) if (hot(i)) P.rect(i, y, 1, 1); for (let i = 0; i <= n; i++) P.line(i, y, i, y + 1, 'line'); P.line(0, y, n, y, 'line'); P.line(0, y + 1, n, y + 1, 'line'); };
/** 箭头（力、速度、场）。 */
export const arrow = (P, x, y, dx, dy, k = 'seal') => { const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, h = Math.min(0.25 * n, 0.4); P.line(x, y, x + dx, y + dy, k); P.line(x + dx, y + dy, x + dx - h * (ux - uy * 0.5), y + dy - h * (uy + ux * 0.5), k); P.line(x + dx, y + dy, x + dx - h * (ux + uy * 0.5), y + dy - h * (uy - ux * 0.5), k); };
/** 代码片段。正文里用的数学减号在代码里要换回键盘上的减号。 */
export const code = s => `<code>${s.replace(/−/g, '-')}</code>`;
