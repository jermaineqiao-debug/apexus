// AP Calculus BC · 第一章续：无尽阶井（印度）。只收 AB 之外的内容。每题第一个选项为正确答案，显示时打乱。
import { fx } from '../levels.js';
import { curve } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'calc-bc', course: 'AP Calculus BC', law: '数', chapter: '第一章 · 续 无穷的边界', title: '无尽阶井', region: '恒河 · 无尽阶井', zone: '归藏坪', hall: '归藏阁',
  crystal: '数学晶核', fail: '定义域崩溃', exec: '收剑，看看世界的变化', book: '剑谱', ranks: ['求知者', '入室弟子', '阶井弟子', '执卷者', '无穷剑主'],
  blurb: '过了剑阁九关的人，才下得了大河边的无尽阶井。阶井练的是无穷：加不完的项，走不到头的路。熵蚀教团的散尽使放话说，无穷多项永远加不出一个确定的数，世上没有什么算得准。',
  ending: { h: '无穷的边界', p: '你让无穷多项收拢成一个数，又说清了它在哪里收得住、哪里收不住。散尽使的术式被一个收敛区间框住，归藏阁的灯全亮了。', next: '数之法则到这里讲完了：它给结构和预言，不给能量。能量在爱琴海边，天工神殿。' },
  // 建筑：印度的阶井与观星台。天地是雨季过后的山地：青苔、绿色的山、暖光、常绿的树
  theme: { arch: 'stepwell', realm: 'peak', prop: 'sword', exposure: 1,
    env: { snow: 0.5, snowC: [0.14, 0.2, 0.08], drift: null, roofSnow: false, part: 'none', rock: [0.98, 0.82, 0.68], msat: 0.8, cover: [0.28, 0.46, 0.18], coverK: 0.24, cloud: [1, 1, 1, 0.8, 6], fog: [1.0, 1.02, 0.96, 1.2], sun: [1, 0.96, 0.86, 1.05], tint: [1.03, 1, 0.95], tree: 'green' } },
};

export const LEVELS = [
{art:'分部',unit:'单元六 · 分部积分',place:'无尽阶井 · 拆剑台',
 story:'拆剑台上横着一柄双股剑，两股缠在一起，整柄聚不动。教习说：“乘在一起的东西，一股拿去析，一股拿去聚。析过的那股会变简单。”',
 scroll:`<p><strong>分部积分</strong> ${fx('∫u dv = uv − ∫v du')}，是乘积法则倒过来用。</p><ul><li>选 ${fx('u')}：求导后会变简单的那一个（多项式、对数）。</li><li>选 ${fx('dv')}：容易积出来的那一个（指数、三角）。</li><li>定积分照样用，${fx('uv')} 也要代上下限。</li></ul>`,
 qs:[
 {st:'观测',q:`聚 ${fx('∫x eˣ dx')}，该怎么分两股？`,o:[fx('u = x，dv = eˣ dx'),fx('u = eˣ，dv = x dx'),fx('u = x eˣ，dv = dx'),fx('u = 1，dv = x eˣ dx')],why:`${fx('x')} 求导变成 1，式子变简单；${fx('eˣ')} 积分还是自己。`,bk:'把 eˣ 拿去求导、x 拿去积分，式子越积越繁'},
 {st:'建模',q:'照这样分，下一步是什么？',o:[fx('x eˣ − ∫eˣ dx'),fx('x eˣ + ∫eˣ dx'),fx('eˣ − ∫x eˣ dx'),fx('(x²/2) eˣ')],why:`${fx('uv − ∫v du')}，其中 ${fx('v = eˣ')}，${fx('du = dx')}。`,bk:'把公式里的减号记成了加号'},
 {st:'推演',q:`${fx('∫₀¹ x eˣ dx')} 等于多少？`,o:['1',fx('e'),fx('e − 1'),'0'],why:`原函数 ${fx('x eˣ − eˣ')}。上限得 ${fx('e − e = 0')}，下限得 ${fx('0 − 1 = −1')}，相减得 1。`,bk:'代下限时忘了 e⁰ = 1'}],
 done:'你把双股剑一股析、一股聚，剑身在台上合成一柄。拆剑台的铜铃响了一声。'},

{art:'拆式',unit:'单元六 · 部分分式',place:'无尽阶井 · 分水堰',
 story:'分水堰把一股急流分成两道缓水。教习指着一个分母是乘积的式子：“整股聚不动，就拆成两股各自聚。每一股都是一个对数。”',
 scroll:`<p>分母能分解成一次因式之积时，把分式拆开：</p><ul><li>${fx('1/[(x−a)(x−b)] = A/(x−a) + B/(x−b)')}。</li><li>求 A：两边乘 ${fx('(x−a)')}，再令 ${fx('x = a')}。求 B 同理。</li><li>每一项的积分都是 ${fx('ln|x − a|')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('1 / (x² − 1)')} 该拆成什么形式？`,o:[fx('A/(x−1) + B/(x+1)'),fx('A/x² + B'),fx('A/(x²−1) + B'),fx('A/x + B/x')],why:`分母分解为 ${fx('(x−1)(x+1)')}，每个一次因式对应一项。`,bk:'没有先把分母因式分解'},
 {st:'建模',q:'其中 A 和 B 各是多少？',o:['A = 1/2，B = −1/2','A = 1，B = −1','A = 1/2，B = 1/2','A = −1/2，B = 1/2'],why:`由 ${fx('1 = A(x+1) + B(x−1)')}：令 x = 1 得 A = 1/2，令 x = −1 得 B = −1/2。`,bk:'代入时符号弄反'},
 {st:'推演',q:`${fx('∫ dx / (x² − 1)')} 等于什么？`,o:[fx('½ ln|(x−1)/(x+1)| + C'),fx('ln|x² − 1| + C'),fx('½ ln|x² − 1| + C'),fx('arctan x + C')],why:`${fx('½ ln|x−1| − ½ ln|x+1|')}，两个对数相减合成商的对数。`,bk:'把分母整体当成 u，却没有对应的 du'}],
 done:'急流分成两道，各自缓缓入渠，在下游汇成一个对数。堰上的水声小了。'},

{art:'穷极',unit:'单元六 · 反常积分',place:'无尽阶井 · 无尽廊',
 story:'无尽廊看不到头，廊下的面积却要你算出来。同门都说不可能。教习说：“先走到 b，算出来，再看 b 走远时它去往哪里。这还是望极。”',
 scroll:`<p><strong>反常积分</strong>：积分限是无穷，或者被积函数在某处冲向无穷。</p><ul><li>定义：${fx('∫₁^∞ f dx = lim<sub>b→∞</sub> ∫₁ᵇ f dx')}。极限存在叫收敛，否则发散。</li><li>${fx('∫₁^∞ 1/xᵖ dx')}：${fx('p > 1')} 收敛，${fx('p ≤ 1')} 发散。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('∫₁^∞ 1/x² dx')} 该怎么理解？`,o:['先积到 b，再让 b 趋于无穷取极限','把 ∞ 直接代进原函数','它没有意义','把区间等分成无穷多份'],why:'无穷不是一个可以代入的数，只能用极限去贴近。',bk:'把 ∞ 当成普通的数代入'},
 {st:'建模',q:`${fx('∫₁ᵇ 1/x² dx')} 等于多少？`,o:[fx('1 − 1/b'),fx('1/b − 1'),fx('ln b'),fx('1/b²')],why:`原函数是 ${fx('−1/x')}：${fx('(−1/b) − (−1) = 1 − 1/b')}。b 走远时贴近 1。`,bk:'原函数的负号丢了'},
 {st:'推演',q:'下面哪一个发散？',o:[fx('∫₁^∞ (1/x) dx'),fx('∫₁^∞ (1/x²) dx'),fx('∫₁^∞ (1/x³) dx'),fx('∫₀^∞ e⁻ˣ dx')],why:`${fx('∫₁ᵇ 1/x dx = ln b')}，b 走远时没有上界。它降得不够快。`,bk:'以为被积函数趋于 0 就一定收敛'}],
 done:'你报出无尽廊下的面积：恰好是一。廊尽头的雾散开，露出一扇门。'},

{art:'流线',unit:'单元七 · 欧拉法与逻辑斯蒂模型',place:'无尽阶井 · 放生池',
 story:'放生池的鱼越来越多，池子却只有这么大。管池的师姐只知道“此刻长多快”，不知道往后有多少。教习说：“一步一步顺着斜率走，再想想池子装得下多少。”',
 scroll:`<p><strong>欧拉法</strong>：${fx('y_新 = y_旧 + 步长 × 斜率')}，用切线一小段一小段往前走。</p><ul><li><strong>逻辑斯蒂模型</strong> ${fx('dP/dt = kP(1 − P/L)')}：数量小时近似指数增长，接近 ${fx('L')} 时放缓。</li><li>${fx('L')} 是承载量。增长最快发生在 ${fx('P = L/2')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('dy/dx = x + y')}，${fx('y(0) = 1')}。用步长 0.1 走一步，${fx('y(0.1)')} 约是多少？`,o:['1.1','1.2','1.0','1.01'],why:'起点斜率是 0 + 1 = 1，走一步：1 + 0.1 × 1 = 1.1。',bk:'用了终点的斜率，而终点还不知道'},
 {st:'建模',q:`鱼群 ${fx('dP/dt = 0.2P(1 − P/500)')}。这池子最多养多少尾？`,o:['500','0.2','250','100'],why:`${fx('P = 500')} 时括号为零，增长停止；这就是承载量 L。`,bk:'把增长率 0.2 当成了上限'},
 {st:'推演',q:'鱼群在多少尾时长得最快？',o:['250','500','0','125'],why:`${fx('P(1 − P/L)')} 是开口向下的抛物线，顶点在 ${fx('P = L/2')}。`,bk:'以为越接近上限长得越快'}],
 done:'师姐照你说的，在鱼群到二百五十尾时分了池。池水重新清了。'},

{art:'弧长',unit:'单元九 · 参数方程与向量值函数',place:'无尽阶井 · 飞剑场',
 story:'飞剑场上一柄剑自己在飞，横向纵向各走各的。同门只会追着看。教习说：“两个方向分开记，再合起来。想知道它多快，勾股一下。”',
 scroll:`<p>参数方程把位置写成 ${fx('(x(t), y(t))')}。</p><ul><li>轨迹的斜率：${fx('dy/dx = (dy/dt) / (dx/dt)')}。</li><li>速率：${fx('√[(dx/dt)² + (dy/dt)²]')}。</li><li>路程（弧长）：速率对时间积分。</li></ul>`,
 qs:[
 {st:'观测',q:`飞剑 ${fx('x = t²')}，${fx('y = t³')}。${fx('t = 2')} 时轨迹的斜率是多少？`,o:['3','12','4','3/4'],why:`${fx('dy/dx = 3t² / 2t = 3t/2')}，代入 t = 2 得 3。`,bk:'只算了 dy/dt，没有除以 dx/dt'},
 {st:'建模',q:'飞剑的速率该怎么写？',o:[fx('√[(dx/dt)² + (dy/dt)²]'),fx('dx/dt + dy/dt'),fx('(dy/dt) / (dx/dt)'),fx('√(x² + y²)')],why:'两个方向的分速度互相垂直，合速度用勾股定理。',bk:'把两个分速度直接相加'},
 {st:'推演',q:`另一柄剑 ${fx('x = 3t')}，${fx('y = 4t')}。从 ${fx('t = 0')} 到 ${fx('t = 2')}，它飞了多远？`,o:['10','14','7','5'],why:`速率恒为 ${fx('√(9 + 16) = 5')}，飞 2 个单位时间，路程 10。`,bk:'把速率当成了路程，忘了乘时间'}],
 done:'你报出飞剑下一刻的方向和速率，伸手一接，剑柄正落在掌心。'},

{art:'极域',unit:'单元九 · 极坐标面积',place:'无尽阶井 · 莲池',
 story:'莲池的边是一条极坐标曲线。要给池子换水，得知道水面多大。教习说：“直角坐标切竖条，极坐标切扇形。每一小片是半径平方的一半乘上那个小角。”',
 scroll:`<p>极坐标下的面积：${fx('A = ½ ∫ r² dθ')}。</p><ul><li>每一小片是扇形，面积 ${fx('½ r² dθ')}。</li><li>先弄清曲线转多大角恰好画完一遍，那就是积分限。</li><li>${fx('sin²θ = (1 − cos 2θ)/2')}。</li></ul>`,
 qs:[
 {st:'观测',q:'极坐标曲线围成的面积，公式是哪一个？',o:[fx('½ ∫ r² dθ'),fx('∫ r dθ'),fx('∫ r² dθ'),fx('π ∫ r² dθ')],why:`扇形面积是 ${fx('½ r² × 圆心角')}，所以前面有个 ½。`,bk:'漏了扇形面积里的 ½'},
 {st:'建模',q:`莲池的边是 ${fx('r = 2 sin θ')}。θ 从 0 转到多少，恰好画完一遍？`,o:[fx('π'),fx('2π'),fx('π/2'),fx('4π')],why:`θ 在 ${fx('(π, 2π)')} 时 r 为负，点落回已画过的地方。转半圈就画完了。`,bk:'默认转一整圈，面积算成了两倍'},
 {st:'推演',q:'莲池的面积是多少？',o:[fx('π'),fx('2π'),fx('4π'),fx('π/2')],why:`${fx('½ ∫₀^π 4 sin²θ dθ = 2 × (π/2) = π')}。它是半径为 1 的圆，正好对得上。`,bk:'积分限取到 2π，得了两倍'}],
 done:'你报出水面的大小，换水的弟子照数放水，一瓢不多一瓢不少。'},

{art:'敛散',unit:'单元十 · 级数的收敛与发散',place:'无尽阶井 · 千阶塔',
 story:'千阶塔每一阶比上一阶矮。有人说永远登不到顶，有人说几步就到。教习说：“别争。先看每一阶矮得够不够快。”',
 scroll:`<p>无穷级数是部分和的极限。部分和贴近一个数，叫<strong>收敛</strong>。</p><ul><li>几何级数 ${fx('Σ a·rⁿ')}：${fx('|r| < 1')} 时收敛到 ${fx('a/(1−r)')}。</li><li>p 级数 ${fx('Σ 1/nᵖ')}：${fx('p > 1')} 收敛。调和级数 ${fx('Σ 1/n')} 发散。</li><li>比值判别：相邻两项之比的极限小于 1 则收敛，大于 1 则发散。</li></ul>`,
 qs:[
 {st:'观测',q:`每一阶是上一阶的一半：${fx('1 + 1/2 + 1/4 + 1/8 + …')}。塔一共多高？`,o:['2','1','无穷高','3/2'],why:`几何级数，${fx('a = 1')}，${fx('r = 1/2')}：${fx('1/(1 − 1/2) = 2')}。`,bk:'以为无穷多项加起来一定是无穷'},
 {st:'建模',q:`另一座塔的台阶是 ${fx('1 + 1/2 + 1/3 + 1/4 + …')}。它有多高？`,o:['无穷高（发散）','2','e','ln 2'],why:'这是调和级数，p = 1。每一项都趋于 0，但降得不够快，总和没有上界。',bk:'以为各项趋于 0 级数就收敛'},
 {st:'推演',q:`用比值判别看 ${fx('Σ n / 2ⁿ')}。`,o:['比值的极限是 1/2，收敛','比值的极限是 2，发散','比值的极限是 1，无法判断','各项趋于 0，所以收敛'],why:`${fx('[(n+1)/2ⁿ⁺¹] ÷ [n/2ⁿ] = (n+1)/(2n) → 1/2 < 1')}。`,bk:'把“各项趋于 0”当成了收敛的充分条件'}],
 done:'你说第一座塔高二丈，第二座没有顶。登塔的人量过第一座，分毫不差。'},

{art:'泰勒',unit:'单元十 · 泰勒级数',place:'无尽阶井 · 摹剑堂',
 story:'摹剑堂里只有直尺和圆规，却要摹出一条弯曲的剑痕。教习说：“先对齐位置，再对齐斜率，再对齐弯曲。对齐得越多，摹得越像。”',
 scroll:`<p><strong>泰勒多项式</strong>在一点处让函数值和各阶导数都对齐。</p><ul><li>${fx('eˣ = 1 + x + x²/2! + x³/3! + …')}</li><li>${fx('sin x = x − x³/3! + x⁵/5! − …')}</li><li>${fx('cos x = 1 − x²/2! + x⁴/4! − …')}</li><li>离展开点越近、取的项越多，越准。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('eˣ')} 在 0 处展开，前四项是什么？`,o:[fx('1 + x + x²/2 + x³/6'),fx('1 + x + x² + x³'),fx('x − x³/6'),fx('1 − x²/2')],why:`${fx('eˣ')} 的各阶导数在 0 处都是 1，第 n 项是 ${fx('xⁿ/n!')}。`,bk:'忘了除以阶乘'},
 {st:'建模',q:`用三次多项式摹 ${fx('sin x')}，应该写成什么？`,o:[fx('x − x³/6'),fx('x + x³/6'),fx('1 − x²/2'),fx('x − x³/3')],why:`${fx('sin x')} 只有奇次项，符号一正一负；${fx('3! = 6')}。`,bk:'把正弦和余弦的展开式弄混'},
 {st:'推演',q:`用 ${fx('1 + x + x²/2')} 估算 ${fx('e^0.1')}。`,o:['1.105','1.1','1.2','1.15'],why:'1 + 0.1 + 0.01/2 = 1.105。真值约 1.10517，差得很小。',bk:'漏掉了二次项'}],
 done:'你用三项摹出的剑痕和原痕叠在一起，肉眼分不出来。教习把直尺递给了下一个人。'},

{art:'幂域',unit:'单元十 · 幂级数与收敛区间',place:'无尽阶井 · 归藏阁前',
 story:'散尽使站在归藏阁前，袖中飘出无穷多项，一项接一项，没有尽头。“加不完的，”他说，“无穷多项永远没有和。世上没有什么算得准。”教习在你身后说：“问他，x 取在哪里。”',
 scroll:`<p><strong>幂级数</strong> ${fx('Σ cₙ(x − a)ⁿ')} 只在中心 ${fx('a')} 附近的一段区间里收敛。</p><ul><li>${fx('Σ xⁿ')} 当 ${fx('|x| < 1')} 时收敛到 ${fx('1/(1−x)')}。</li><li>用比值判别求<strong>收敛半径</strong>，两个端点要单独检验。</li><li><strong>交错级数</strong>逐项递减趋于 0 时，截断误差不超过被舍去的第一项。</li></ul>`,
 qs:[
 {st:'观测',q:`散尽使抛出 ${fx('1 + x + x² + x³ + …')}。x 取在哪里，它才有和？`,o:[fx('|x| < 1'),'任何 x 都有','任何 x 都没有',fx('x > 1')],why:`这是公比为 x 的几何级数，${fx('|x| < 1')} 时收敛到 ${fx('1/(1−x)')}。`,bk:'信了“无穷多项一定没有和”'},
 {st:'建模',q:`他换了一式：${fx('Σ (x − 2)ⁿ / 3ⁿ')}。它的收敛半径是多少？`,o:['3','2','1/3','1'],why:`公比是 ${fx('(x−2)/3')}，要求 ${fx('|x − 2| < 3')}。中心在 2，半径 3。`,bk:'把中心 2 当成了半径'},
 {st:'推演',q:'它的收敛区间是哪一段？',o:['(−1, 5)，两端都不含','[−1, 5]，两端都含','(−3, 3)','(2, 3)'],why:`x = 5 时各项都是 1，x = −1 时各项是 ±1，都不趋于 0，所以两个端点都发散。`,bk:'没有单独检验端点'},
 {st:'破阵',q:`你用 ${fx('1 − 1/2 + 1/3 − 1/4')} 估算交错级数 ${fx('Σ (−1)ⁿ⁺¹/n')} 的和。误差最多是多少？`,o:['1/5','1/4','0','无法估计'],why:'交错级数逐项递减趋于 0，截断误差不超过被舍去的第一项，也就是 1/5。',bk:'认了“无穷多项无法估计”，术式散开'}],
 done:'你报出区间和误差的上界。散尽使袖中的项一项项落回地面，排成一条收得住的线。“原来算得准，”他说，“只是要先问在哪里。”'},
];

export const VIZ = [
 { sl: [0,20,10], draw(P, v) {const b=v/10,f=x=>x*Math.exp(x);P.set(-.2,2.2,-.5,15);P.axes();P.fn(f,'ink');for(let i=0;i<24;i++){const x=b*i/24;P.rect(x,0,b/24,f(x+b/48));}P.dot(b,f(b),'gold');
  return LC(`${fx('y = x eˣ')} 从 0 到 ${b.toFixed(1)} 的面积。<br>${fx('[x eˣ − eˣ]')} 代入得 ${((b-1)*Math.exp(b)+1).toFixed(3)}。上限取 1 时恰好是 1。`, `Area under ${fx('y = x eˣ')} from 0 to ${b.toFixed(1)}.<br>Substituting into ${fx('[x eˣ − eˣ]')} gives ${((b-1)*Math.exp(b)+1).toFixed(3)}. With upper limit 1 it is exactly 1.`)} },
 { sl: [12,50,20], draw(P, v) {const x=v/10,a=.5/(x-1),b=-.5/(x+1);P.set(1,5.2,-.6,1.6);P.axes();P.fn(x=>.5/(x-1),'seal');P.fn(x=>-.5/(x+1),'line');P.fn(x=>1/(x*x-1),'ink');P.dot(x,a+b,'gold');
  return LC(`亮线 ${fx('1/(x²−1)')}，红线 ${fx('½/(x−1)')}，暗线 ${fx('−½/(x+1)')}。<br>x = ${x.toFixed(1)}：${a.toFixed(3)} + (${b.toFixed(3)}) = ${(a+b).toFixed(3)}，两股合起来就是原式。`, `Bright line ${fx('1/(x²−1)')}, red line ${fx('½/(x−1)')}, dim line ${fx('−½/(x+1)')}.<br>x = ${x.toFixed(1)}: ${a.toFixed(3)} + (${b.toFixed(3)}) = ${(a+b).toFixed(3)}; the two strands together are the original.`)} },
 { sl: [15,200,40], draw(P, v) {const b=v/10;P.set(0,21,-.1,1.25);P.axes();P.fn(x=>x>=1?1/x:NaN,'seal');P.fn(x=>x>=1?1/(x*x):NaN,'ink');for(let i=0;i<40;i++){const x=1+(b-1)*i/40;P.rect(x,0,(b-1)/40,1/(x*x));}
  return LC(`走到 b = ${b.toFixed(1)}：亮线 ${fx('1/x²')} 下的面积 = ${(1-1/b).toFixed(3)}，贴近 1。<br>红线 ${fx('1/x')} 下的面积 = ${Math.log(b).toFixed(3)}，还在往上涨，没有上界。`, `Walk to b = ${b.toFixed(1)}: the area under the bright line ${fx('1/x²')} = ${(1-1/b).toFixed(3)}, approaching 1.<br>The area under the red line ${fx('1/x')} = ${Math.log(b).toFixed(3)}, still rising with no upper bound.`)} },
 { sl: [0,400,110], draw(P, v) {const t=v/10,f=t=>500/(1+9*Math.exp(-.2*t)),p=f(t);P.set(-2,42,-30,560);P.axes();P.line(-2,500,42,500,'seal');P.line(-2,250,42,250,'line');P.fn(f,'ink');P.dot(t,p,'gold');
  return LC(`鱼群从 50 尾起，红线是承载量 500，暗线是一半。<br>t = ${t.toFixed(0)}：${p.toFixed(0)} 尾，此刻每单位时间长 ${(.2*p*(1-p/500)).toFixed(1)} 尾。过了 250 尾就慢下来。`, `The fish start at 50; the red line is the carrying capacity 500 and the dim line is half of it.<br>t = ${t.toFixed(0)}: ${p.toFixed(0)} fish, growing by ${(.2*p*(1-p/500)).toFixed(1)} per unit time right now. Past 250 it slows down.`)} },
 { sl: [0,20,10], draw(P, v) {const t=v/10,x=t*t,y=t*t*t;P.set(-.5,6,-.5,9);P.axes();curve(P,s=>[s*s,s*s*s],0,2,'ink');if(t>0)P.line(x-.5,y-.75*t,x+.5,y+.75*t,'seal');P.dot(x,y,'gold');
  return LC(`飞剑 ${fx('(t², t³)')}，t = ${t.toFixed(1)} 时在 (${x.toFixed(2)}, ${y.toFixed(2)})。<br>斜率 ${fx('3t/2')} = ${(1.5*t).toFixed(2)}，速率 = ${Math.hypot(2*t,3*t*t).toFixed(2)}。`, `Flying sword ${fx('(t², t³)')}, at (${x.toFixed(2)}, ${y.toFixed(2)}) when t = ${t.toFixed(1)}.<br>Slope ${fx('3t/2')} = ${(1.5*t).toFixed(2)}, speed = ${Math.hypot(2*t,3*t*t).toFixed(2)}.`)} },
 { sl: [5,180,90], draw(P, v) {const T=v*Math.PI/180,r=t=>2*Math.sin(t);P.set(-2,2,-.3,2.3,1);P.axes();curve(P,t=>[r(t)*Math.cos(t),r(t)*Math.sin(t)],0,Math.PI,'line');curve(P,t=>[r(t)*Math.cos(t),r(t)*Math.sin(t)],0,T,'gold');P.line(0,0,r(T)*Math.cos(T),r(T)*Math.sin(T),'seal');
  return LC(`莲池 ${fx('r = 2 sin θ')}，红线扫到 θ = ${v}°。<br>已扫过的面积 = ${(T-Math.sin(2*T)/2).toFixed(3)}。扫到 180° 时是 π ≈ 3.142。`, `Lotus pond ${fx('r = 2 sin θ')}; the red line has swept to θ = ${v}°.<br>Area swept so far = ${(T-Math.sin(2*T)/2).toFixed(3)}. At 180° it is π ≈ 3.142.`)} },
 { sl: [1,40,8], draw(P, v) {let g=0,h=0;P.set(0,41,0,4.6);P.axes();P.line(0,2,41,2,'line');for(let n=1;n<=v;n++){g+=.5**(n-1);h+=1/n;P.dot(n,g,'ink');P.dot(n,h,'seal');}
  return LC(`登到第 ${v} 阶。亮点是几何级数的部分和 = ${g.toFixed(4)}，贴近 2。<br>红点是调和级数的部分和 = ${h.toFixed(3)}，越涨越慢，却不会停。`, `You are on step ${v}. The bright dots are the partial sums of the geometric series = ${g.toFixed(4)}, approaching 2.<br>The red dots are the partial sums of the harmonic series = ${h.toFixed(3)}, rising ever more slowly but never stopping.`)} },
 { sl: [1,5,2], draw(P, v) {const n=2*v-1,T=x=>{let s=0,t=x;for(let k=1;k<=n;k+=2){s+=t;t*=-x*x/((k+1)*(k+2));}return s;};P.set(-7,7,-2.2,2.2);P.axes();P.fn(Math.sin,'ink');P.fn(x=>Math.abs(T(x))>3?NaN:T(x),'seal');
  return LC(`亮线 ${fx('sin x')}，红线是 ${n} 次泰勒多项式。<br>项数越多，红线贴得越远。离 0 近的地方最先对齐。`, `Bright line ${fx('sin x')}; the red line is the Taylor polynomial of degree ${n}.<br>The more terms, the farther the red line stays close. Points near 0 match first.`)} },
 { sl: [-30,70,35], draw(P, v) {const x=v/10,q=(x-2)/3;let s=0;P.set(0,25,-4,9);P.axes();if(Math.abs(q)<1)P.line(0,1/(1-q),25,1/(1-q),'gold');for(let n=0;n<=24;n++){s+=q**n;if(Math.abs(s)<60)P.dot(n,Math.max(-4,Math.min(9,s)),'ink');}
  return LC(`x = ${x.toFixed(1)}，公比 ${fx('(x−2)/3')} = ${q.toFixed(2)}。${Math.abs(q)<1?`部分和贴近金线 ${(1/(1-q)).toFixed(3)}，收得住。`:'公比的绝对值不小于 1，部分和收不住。'}<br>收敛区间是 (−1, 5)。`, `x = ${x.toFixed(1)}, ratio ${fx('(x−2)/3')} = ${q.toFixed(2)}. ${Math.abs(q)<1?`The partial sums approach the gold line ${(1/(1-q)).toFixed(3)}; it holds.`:'The ratio is at least 1 in absolute value; the partial sums do not hold.'}<br>The interval of convergence is (−1, 5).`)} },
];
