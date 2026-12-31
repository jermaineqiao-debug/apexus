// 大学 · 多元微积分（Calculus III）· 层云金字塔（玛雅）。每题第一个选项为正确答案，显示时打乱。
import { fx } from '../levels.js';
import { arrow, curve } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'calc3', course: 'Calculus III 多元微积分', law: '数', chapter: '数之卷 · 多元的边界', title: '层云金字塔', region: '雨林 · 层云金字塔', zone: '凌虚坪', hall: '凌虚阁',
  crystal: '数学晶核', fail: '定义域崩溃', exec: '收剑，看看世界的变化', book: '剑谱', ranks: ['求知者', '登峰弟子', '御剑弟子', '执域者', '凌虚剑主'],
  blurb: '阶井练完了一条线上的无穷，再往前是雨林之上的层云金字塔。这里的剑不在线上走，在整片空间里走：山有千万个方向可以下，风从四面八方吹来。熵蚀教团的封域使在峰顶画了一道圈，说圈里的东西一样也出不去，一样也进不来。',
  ending: { h: '多元的边界', p: '你学会了在曲面上找最陡的方向，把一片区域一层层聚起来，又沿着边界数清了场的环流。封域使的圈里有一处源头，你把散度一聚，算出流出去的正是那么多。圈封不住。凌虚阁的风铃响成一片。', next: '多元的剑练的是空间。再往下两卷练的是随时间流转的方程，和空间本身的骨架。' },
  // 建筑：玛雅的阶梯金字塔。天地是云上的雨林：青苔、浓绿的山、高处的云海、飞絮
  theme: { arch: 'maya', realm: 'peak', prop: 'axes', exposure: 0.98,
    env: { snow: 0.7, snowC: [0.1, 0.17, 0.06], drift: [0.3, 0.46, 0.17], driftOp: 0.6, roofSnow: false, part: 'fluff', rock: [0.72, 0.74, 0.68], msat: 0.8, cover: [0.2, 0.4, 0.14], coverK: 0.3, cloud: [1, 1, 1, 1, 34], fog: [0.94, 1.04, 0.98, 1.25], tint: [0.98, 1.02, 0.96], tree: 'green' } },
};

export const LEVELS = [
{art:'御向',unit:'一 · 向量与空间',place:'层云金字塔 · 悬索桥',
 story:'悬索桥上几根铁索朝着不同的方向拉。守桥的师兄让你判断两根索是不是互相垂直，又问它们撑开的那一片有多大。“一个乘法答前一问，另一个乘法答后一问，”他说，“别用混了。”',
 scroll:`<p>向量有大小也有方向。两种乘法：</p><ul><li><strong>点积</strong> ${fx('a·b = |a||b| cos θ')}，结果是一个数。等于零说明两者垂直。</li><li><strong>叉积</strong> ${fx('a×b')}，结果是一个同时垂直于两者的向量，它的长度是两者撑开的平行四边形的面积。</li><li>平面 ${fx('ax + by + cz = d')} 的法向量是 ${fx('(a, b, c)')}。</li></ul>`,
 qs:[
 {st:'观测',q:`两根索的方向是 ${fx('a = (1, 2, 2)')} 和 ${fx('b = (2, 1, −2)')}。它们的点积是多少？`,o:['0','8','4','−4'],why:`${fx('1×2 + 2×1 + 2×(−2) = 0')}。点积为零，两根索互相垂直。`,bk:'把对应分量相加而不是相乘'},
 {st:'建模',q:`要求两个向量撑开的平行四边形的面积，该算什么？`,o:['叉积的长度','点积','两个长度之和','两个长度之积'],why:`${fx('|a×b| = |a||b| sin θ')}，正是底乘高。`,bk:'用了点积，那给的是投影'},
 {st:'推演',q:`平面 ${fx('2x − y + 3z = 6')} 的一个法向量是什么？`,o:['(2, −1, 3)','(2, 1, 3)','(6, 6, 6)','(3, −6, 2)'],why:'平面方程里 x、y、z 的系数就是法向量的三个分量。',bk:'把 y 前面的负号丢了'}],
 done:'你报出两根索垂直，又报出它们撑开的面积。师兄把桥头的铁环交给你。'},

{art:'偏析',unit:'二 · 偏导数',place:'层云金字塔 · 梯田坡',
 story:'梯田坡的高低由东西和南北两个方向一起决定。教习说：“析剑还是那柄析剑。只是每次只许一个方向动，另一个当它是定住的。”',
 scroll:`<p><strong>偏导数</strong>：对一个变量求导时，把其他变量看成常数。</p><ul><li>${fx('f = x²y')}：${fx('∂f/∂x = 2xy')}，${fx('∂f/∂y = x²')}。</li><li>混合偏导与次序无关：${fx('f_xy = f_yx')}（函数够光滑时）。</li><li>切平面用两个偏导数当作两个方向的斜率。</li></ul>`,
 qs:[
 {st:'观测',q:`山坡 ${fx('f(x, y) = x²y + 3y')}。只沿东西方向动，${fx('∂f/∂x')} 是什么？`,o:[fx('2xy'),fx('2xy + 3'),fx('x² + 3'),fx('2x')],why:`y 当常数：${fx('x²y')} 求导得 ${fx('2xy')}，${fx('3y')} 里没有 x，导数是零。`,bk:'把 y 也当成了变量，或者把 3y 也求了导'},
 {st:'建模',q:`同一座山坡，${fx('∂f/∂y')} 是什么？`,o:[fx('x² + 3'),fx('2xy'),fx('x²'),fx('2x + 3')],why:`x 当常数：${fx('x²y')} 对 y 求导得 ${fx('x²')}，${fx('3y')} 得 3。`,bk:'漏掉了后面那一项'},
 {st:'推演',q:`在点 (1, 2) 处，沿东西方向的坡度是多少？`,o:['4','5','2','7'],why:`${fx('∂f/∂x = 2xy = 2 × 1 × 2 = 4')}。`,bk:'代入了另一个偏导数'}],
 done:'你分别报出两个方向的坡度。梯田上放水的弟子照你说的开了渠。'},

{art:'梯度',unit:'三 · 梯度与方向导数',place:'层云金字塔 · 问路崖',
 story:'问路崖上起了雾，看不见山顶。同门问往哪边走上得最快。教习说：“把两个方向的坡度并成一支箭。箭指的就是最陡的上坡，箭的长短就是有多陡。”',
 scroll:`<p><strong>梯度</strong> ${fx('∇f = (∂f/∂x, ∂f/∂y)')}：指向函数增长最快的方向，长度是那个方向上的变化率。</p><ul><li>沿单位向量 ${fx('u')} 的<strong>方向导数</strong>：${fx('∇f · u')}。</li><li>梯度垂直于等高线。</li><li>沿着与梯度垂直的方向走，高度不变。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('f(x, y) = x² + y²')}。点 (3, 4) 处的梯度是什么？`,o:['(6, 8)','(3, 4)','(9, 16)','25'],why:`${fx('∇f = (2x, 2y) = (6, 8)')}。`,bk:'把点的坐标直接当成了梯度'},
 {st:'建模',q:'站在 (3, 4) 处，往哪个方向走上升得最快？最快是多快？',o:['沿 (6, 8) 的方向，变化率是 10','沿 (6, 8) 的方向，变化率是 14','沿 (−6, −8) 的方向，变化率是 10','沿 (8, −6) 的方向，变化率是 10'],why:`最陡的上坡是梯度方向，陡度是梯度的长度 ${fx('√(36 + 64) = 10')}。`,bk:'把两个分量直接相加当成了长度'},
 {st:'推演',q:`在同一点沿方向 ${fx('u = (1, 0)')} 走，变化率是多少？`,o:['6','10','8','0'],why:`${fx('∇f · u = 6 × 1 + 8 × 0 = 6')}。`,bk:'以为任何方向的变化率都等于梯度的长度'}],
 done:'你朝着箭指的方向走，雾散时正站在峰顶。'},

{art:'巅谷',unit:'四 · 多元极值与约束',place:'层云金字塔 · 鞍部',
 story:'两峰之间有一处鞍部：东西看它是谷底，南北看它是峰顶。同门说两个方向的坡度都是零，一定是极值。教习说：“坡度为零只是嫌疑。还要审它弯向哪里。”',
 scroll:`<p>临界点：两个偏导数都为零。再用<strong>二阶判别式</strong> ${fx('D = f_xx f_yy − (f_xy)²')}：</p><ul><li>${fx('D > 0')} 且 ${fx('f_xx > 0')}：极小。${fx('D > 0')} 且 ${fx('f_xx < 0')}：极大。</li><li>${fx('D < 0')}：鞍点，不是极值。</li><li>带约束的极值用<strong>拉格朗日乘数</strong>：${fx('∇f = λ∇g')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('f(x, y) = x² − y²')} 在原点处两个偏导数都为零。原点是什么？`,o:['鞍点','极小值点','极大值点','无法判断'],why:`${fx('f_xx = 2')}，${fx('f_yy = −2')}，${fx('f_xy = 0')}，${fx('D = −4 < 0')}。沿 x 是谷，沿 y 是峰。`,bk:'见到偏导数为零就认定是极值'},
 {st:'建模',q:`${fx('f(x, y) = x² + y² − 4x')} 的临界点在哪里？`,o:['(2, 0)','(0, 0)','(4, 0)','(−2, 0)'],why:`${fx('f_x = 2x − 4 = 0')} 得 x = 2；${fx('f_y = 2y = 0')} 得 y = 0。`,bk:'漏掉了 −4x 这一项的导数'},
 {st:'推演',q:`在约束 ${fx('x + y = 10')} 下，${fx('xy')} 最大是多少？`,o:['25','50','100','24'],why:`由 ${fx('∇(xy) = λ∇(x + y)')} 得 ${fx('y = λ = x')}，所以 x = y = 5，乘积 25。`,bk:'没有用约束，随手取了端点'}],
 done:'你说鞍部既不是峰也不是谷。同门走过去站了站，往东是上坡，往北是下坡。'},

{art:'重聚',unit:'五 · 二重积分',place:'层云金字塔 · 积雪场',
 story:'积雪场上的雪厚薄不一，要算出一共积了多少。同门说聚剑只会聚一条线下面的面积。教习说：“先沿一个方向聚成一条条，再把这些条聚起来。聚两次。”',
 scroll:`<p><strong>二重积分</strong>是体积：把区域上每一小块的高度加起来。</p><ul><li>化成累次积分：先对一个变量积，另一个当常数；再对另一个积。</li><li>矩形区域上，先积谁都一样。</li><li>被积函数是 1 时，二重积分就是区域的面积。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('∫₀² ∫₀³ 1 dy dx')} 等于多少？`,o:['6','5','3','2'],why:'被积函数是 1，结果就是 2 × 3 的矩形面积。',bk:'把两个积分限相加'},
 {st:'建模',q:`算 ${fx('∫₀¹ ∫₀² xy dy dx')}，里面那一层先积出来是什么？`,o:[fx('2x'),fx('xy²/2'),fx('2xy'),fx('x'),],why:`对 y 积，x 当常数：${fx('x · [y²/2]₀² = 2x')}。`,bk:'积完没有代入上下限'},
 {st:'推演',q:'这个二重积分最后等于多少？',o:['1','2','1/2','4'],why:`${fx('∫₀¹ 2x dx = [x²]₀¹ = 1')}。`,bk:'外层忘了再积一次'}],
 done:'你报出积雪的总量。化雪时接到的水，装满了你说的那几缸。'},

{art:'极转',unit:'五 · 换成极坐标',place:'层云金字塔 · 圆坛',
 story:'圆坛是个正圆，用横平竖直的格子去切，边上总是切不齐。教习说：“圆的东西用圆的切法。只是记住，离圆心越远，同样一个小角扫过的那一块越大。”',
 scroll:`<p>圆形或环形区域换成极坐标：${fx('x = r cos θ')}，${fx('y = r sin θ')}。</p><ul><li>面积元要多乘一个 r：${fx('dA = r dr dθ')}。</li><li>${fx('x² + y² = r²')}。</li><li>这个多出来的 r 是换元的雅可比行列式。</li></ul>`,
 qs:[
 {st:'观测',q:'把二重积分换成极坐标，面积元 dA 变成什么？',o:[fx('r dr dθ'),fx('dr dθ'),fx('r² dr dθ'),fx('θ dr dθ')],why:'半径 r 处，角度 dθ 扫过的弧长是 r dθ，再乘上径向的 dr。',bk:'漏掉了多出来的那个 r'},
 {st:'建模',q:`圆坛是 ${fx('x² + y² ≤ 4')}。换成极坐标，r 和 θ 各取什么范围？`,o:['r 从 0 到 2，θ 从 0 到 2π','r 从 0 到 4，θ 从 0 到 2π','r 从 −2 到 2，θ 从 0 到 π','r 从 0 到 2，θ 从 0 到 π'],why:`${fx('r² ≤ 4')} 即 r 不超过 2；整个圆要转一整圈。`,bk:'把 4 当成了半径'},
 {st:'推演',q:`${fx('∬ (x² + y²) dA')} 在这座圆坛上等于多少？`,o:[fx('8π'),fx('4π'),fx('16π'),fx('32π/3')],why:`${fx('∫₀^{2π} ∫₀² r² · r dr dθ = 2π × [r⁴/4]₀² = 2π × 4 = 8π')}。`,bk:'忘了乘面积元里的 r，得了 16π/3'}],
 done:'你换了一种切法，圆坛的边切得整整齐齐。'},

{art:'线功',unit:'六 · 线积分与保守场',place:'层云金字塔 · 风廊',
 story:'风廊里的风处处不同。两个弟子从同一头走到另一头，走的路不一样，却都说风帮了他们同样多的忙。同门不信。教习说：“这里的风是有来历的风。有来历的场，只看起点和终点。”',
 scroll:`<p><strong>线积分</strong> ${fx('∫ F · dr')}：沿一条路把场在前进方向上的分量聚起来，也就是场做的功。</p><ul><li><strong>保守场</strong>是某个势函数的梯度：${fx('F = ∇φ')}。这时功只看两端：${fx('φ(终点) − φ(起点)')}。</li><li>保守场沿任何闭合回路做的功是零。</li><li>判别：平面上 ${fx('F = (P, Q)')} 保守当且仅当 ${fx('∂Q/∂x = ∂P/∂y')}（区域没有洞）。</li></ul>`,
 qs:[
 {st:'观测',q:`风场 ${fx('F = (2x, 2y)')}。它是不是保守场？`,o:[`是，因为 ${fx('∂Q/∂x = ∂P/∂y = 0')}`,'不是，因为它处处不为零','不是，因为它的大小随位置变化','无法判断'],why:`${fx('P = 2x')}，${fx('Q = 2y')}，两个交叉偏导都是 0，相等。它是 ${fx('φ = x² + y²')} 的梯度。`,bk:'以为大小不恒定的场就不保守'},
 {st:'建模',q:'这个风场的势函数是什么？',o:[fx('x² + y²'),fx('2x + 2y'),fx('2xy'),fx('x²y²')],why:`要找 φ 使 ${fx('∂φ/∂x = 2x')}、${fx('∂φ/∂y = 2y')}。`,bk:'把场的分量直接加在一起'},
 {st:'推演',q:'从 (0, 0) 走到 (1, 2)，风做了多少功？',o:['5','3','6','取决于走哪条路'],why:`${fx('φ(1, 2) − φ(0, 0) = 1 + 4 − 0 = 5')}。保守场与路径无关。`,bk:'以为必须知道具体的路才能算'}],
 done:'两个弟子各走各的路，到头一比，风帮的忙果然一样多。'},

{art:'环流',unit:'六 · 格林定理',place:'层云金字塔 · 回风谷',
 story:'回风谷里的风打着旋。要知道沿谷口绕一圈风推了多少，同门打算一步步沿着边走。教习说：“边上的账可以换成里面的账。把里面每一处的小旋聚起来，就是绕边一圈的总和。”',
 scroll:`<p><strong>格林定理</strong>把绕边界一圈的线积分换成区域上的二重积分：</p><ul><li>${fx('∮ P dx + Q dy = ∬ (∂Q/∂x − ∂P/∂y) dA')}，边界取逆时针方向。</li><li>括号里的量是场在那一点的旋转强弱（旋度的竖直分量）。</li><li>保守场的旋度处处为零，所以绕任何闭合回路的积分为零。</li></ul>`,
 qs:[
 {st:'观测',q:`风场 ${fx('F = (−y, x)')}。${fx('∂Q/∂x − ∂P/∂y')} 是多少？`,o:['2','0','−2','1'],why:`${fx('Q = x')}，${fx('∂Q/∂x = 1')}；${fx('P = −y')}，${fx('∂P/∂y = −1')}；相减得 2。`,bk:'把两项相加，或者弄丢了负号'},
 {st:'建模',q:'格林定理把沿闭合边界的线积分换成了什么？',o:['区域上旋转强弱的二重积分','边界的长度','区域的面积','场在边界上的最大值'],why:'里面相邻小块的环流在公共边上互相抵消，只剩最外面一圈。',bk:'以为只有边界上的值起作用'},
 {st:'推演',q:`沿半径为 1 的圆逆时针绕一圈，${fx('∮ −y dx + x dy')} 等于多少？`,o:[fx('2π'),fx('π'),'0',fx('4π')],why:`被积的旋转强弱处处是 2，乘上圆的面积 π：${fx('2π')}。`,bk:'以为绕回原处，积分就一定是零'}],
 done:'你没有沿边走一步，就报出了绕谷口一圈的总和。谷口的风车转的圈数正对得上。'},

{art:'散源',unit:'七 · 通量与散度定理',place:'层云金字塔 · 凌虚阁前',
 story:'封域使在凌虚阁前画下一道圈，圈成了一堵看不见的墙。“我量过了，”他说，“这道墙我封得严严实实。从此里面的出不去，外面的进不来。一个不流动的世界，才不会散。”教习指了指圈里那口不断涌水的泉。',
 scroll:`<p><strong>通量</strong>：场穿过一个面流出去多少。<strong>散度</strong> ${fx('∇·F = ∂P/∂x + ∂Q/∂y + ∂R/∂z')}：一点处场是在往外涌（正）还是往里收（负）。</p><ul><li><strong>散度定理</strong>：穿出闭合曲面的总通量 = 曲面内部散度的体积分。</li><li>里面有源头，净流出就不是零。这和高斯定律是同一回事。</li><li>散度处处为零的场，流进多少就流出多少。</li></ul>`,
 qs:[
 {st:'观测',q:`泉水的流场是 ${fx('F = (x, y, z)')}。它的散度是多少？`,o:['3','0','1',fx('x + y + z')],why:`${fx('∂x/∂x + ∂y/∂y + ∂z/∂z = 1 + 1 + 1 = 3')}，处处都在往外涌。`,bk:'把三个分量相加，而不是把三个偏导数相加'},
 {st:'建模',q:'散度定理说，穿出一个闭合曲面的总通量等于什么？',o:['曲面内部散度的体积分','曲面的面积','场在曲面上的最大值乘以面积','零'],why:'里面每一小块涌出多少，全部加起来，就是最外面一层净流出的量。',bk:'以为闭合的面净通量一定是零'},
 {st:'推演',q:`封域使的圈是半径为 1 的球面。${fx('F = (x, y, z)')} 穿出它的总通量是多少？`,o:[fx('4π'),fx('3'),fx('4π/3'),'0'],why:`散度处处是 3，乘上球的体积 ${fx('4π/3')}：${fx('3 × 4π/3 = 4π')}。`,bk:'只乘了体积，忘了散度是 3；或者以为封住了就是零'},
 {st:'破阵',q:'封域使说他的圈里外不通。圈里有一口不断涌水的泉。哪句话点破了他？',o:['圈里散度为正，净流出的通量就不可能是零','只要圈画得够圆，就封得住','水流得慢，所以可以忽略','散度是圈外的事，与圈内无关'],why:'散度定理：里面有源，面上就一定有净流出。要封住，除非把泉也停掉。',bk:'认了“画一道圈就能封住”，却没有数圈里的源头'}],
 done:'你把圈里的散度聚了一遍，报出一个不是零的数。那道看不见的墙上渗出了水，越渗越多。封域使看着脚下漫开的泉水：“原来要封的不是墙。”他没有去堵那口泉。'},
];

export const VIZ = [
 { sl: [0,180,90], draw(P, v) {const t=v*Math.PI/180,bx=3*Math.cos(t),by=3*Math.sin(t);P.set(-4.5,4.5,-1,4.5,1);P.axes();arrow(P,0,0,3,0,'ink');arrow(P,0,0,bx,by,'seal');P.line(bx,0,bx,by,'line');
  return LC(`两支长度为 3 的箭，夹角 ${v}°。点积 = ${(9*Math.cos(t)).toFixed(2)}，叉积的长度（撑开的面积）= ${(9*Math.sin(t)).toFixed(2)}。<br>${v===90?'夹角 90°：点积为零，面积最大。':'夹角越接近 90°，点积越小，面积越大。'}`, `Two arrows of length 3 at an angle of ${v}°. Dot product = ${(9*Math.cos(t)).toFixed(2)}; length of the cross product (the area they span) = ${(9*Math.sin(t)).toFixed(2)}.<br>${v===90?'At 90° the dot product is zero and the area is greatest.':'The closer the angle is to 90°, the smaller the dot product and the larger the area.'}`)} },
 { sl: [-20,20,10], draw(P, v) {const y=v/10,f=x=>x*x*y+3*y;P.set(-2.2,2.2,-8,14);P.axes();P.fn(f,'ink');P.line(1-.6,f(1)-.6*2*y,1+.6,f(1)+.6*2*y,'seal');P.dot(1,f(1),'gold');
  return LC(`把 y 定在 ${y.toFixed(1)}，山坡沿 x 方向的截面是 ${fx('x² · '+y.toFixed(1)+' + '+(3*y).toFixed(1))}。<br>在 x = 1 处，红线的斜率就是 ${fx('∂f/∂x = 2xy')} = ${(2*y).toFixed(1)}。y 一变，同一处的坡度也跟着变。`, `Hold y at ${y.toFixed(1)}: the section of the slope along x is ${fx('x² · '+y.toFixed(1)+' + '+(3*y).toFixed(1))}.<br>At x = 1 the slope of the red line is ${fx('∂f/∂x = 2xy')} = ${(2*y).toFixed(1)}. Change y and the slope at the same spot changes with it.`)} },
 { sl: [0,360,53], draw(P, v) {const t=v*Math.PI/180,ux=Math.cos(t),uy=Math.sin(t),d=6*ux+8*uy;P.set(-7.5,7.5,-1,7.5,1);P.axes();for(const r of [2,3.5,5])P.circle(0,0,r,'line',1);P.dot(3,4,'gold');arrow(P,3,4,1.8,2.4,'seal');arrow(P,3,4,2*ux,2*uy,'ink');
  return LC(`等高线是一圈圈的圆。红箭是 (3, 4) 处的梯度 (6, 8)，垂直于等高线。亮箭是你选的方向（${v}°）。<br>沿这个方向的变化率 = ${d.toFixed(2)}。对准红箭时最大，是 10；与它垂直时是 0。`, `The contour lines are circles. The red arrow is the gradient (6, 8) at (3, 4), perpendicular to the contours. The bright arrow is the direction you chose (${v}°).<br>Rate of change in that direction = ${d.toFixed(2)}. Lined up with the red arrow it is greatest, 10; perpendicular to it, 0.`)} },
 { sl: [0,2,0], draw(P, v) {const a=[1,1,-1][v],b=[-1,1,-1][v],n=['鞍点','极小','极大'][v];P.set(-2.2,2.2,-4.6,4.6);P.axes();P.fn(x=>a*x*x,'ink');P.fn(x=>b*x*x,'seal');P.dot(0,0,'gold');
  return LC(`亮线是沿 x 方向的截面，红线是沿 y 方向的截面。${fx('f = '+(a>0?'':'−')+'x² '+(b>0?'+':'−')+' y²')}。<br>判别式 D = ${4*a*b}：${n}。${v===0?'一个方向是谷，另一个方向是峰。':'两个方向弯向同一边。'}`, `The bright line is the section along x; the red line is the section along y. ${fx('f = '+(a>0?'':'−')+'x² '+(b>0?'+':'−')+' y²')}.<br>Discriminant D = ${4*a*b}: ${['a saddle point','a minimum','a maximum'][v]}. ${v===0?'A valley in one direction and a ridge in the other.':'Both directions bend the same way.'}`)} },
 { sl: [1,20,4], draw(P, v) {const n=v;let s=0;P.set(-.2,2.3,-.2,2.6);P.axes();P.fn(x=>x>=0&&x<=1?2*x:NaN,'ink');for(let i=0;i<n;i++){const x=(i+.5)/n;P.rect(i/n,0,1/n,2*x);s+=2*x/n;}
  return LC(`里面一层积完得到 ${fx('2x')}。外面一层把它从 0 聚到 1，这里切成 ${n} 条。<br>${n} 条的总和 = ${s.toFixed(4)}，精确值是 1。`, `The inner layer integrates to ${fx('2x')}. The outer layer gathers it from 0 to 1, here cut into ${n} strips.<br>The sum of ${n} strips = ${s.toFixed(4)}; the exact value is 1.`)} },
 { sl: [1,20,10], draw(P, v) {const R=v/10;P.set(-2.6,2.6,-2.3,2.3,1);P.axes();P.circle(0,0,2,'line',1);for(let k=1;k<=4;k++)P.circle(0,0,R*k/4,'ink');for(let j=0;j<12;j++){const a=j*Math.PI/6;P.line(0,0,R*Math.cos(a),R*Math.sin(a),'line');}
  return LC(`圆坛半径 2（虚线）。聚到半径 ${R.toFixed(1)}：${fx('∬ r² · r dr dθ')} = ${(Math.PI*R**4/2).toFixed(3)}。<br>同样的小角和小段，离圆心越远，围出的那一块越大，所以要多乘一个 r。聚满是 8π ≈ 25.13。`, `The round altar has radius 2 (dashed line). Gathered out to radius ${R.toFixed(1)}: ${fx('∬ r² · r dr dθ')} = ${(Math.PI*R**4/2).toFixed(3)}.<br>For the same small angle and small step, the patch enclosed is larger the farther from the centre, hence the extra r. The full altar gives 8π ≈ 25.13.`)} },
 { sl: [0,100,50], draw(P, v) {const k=v/50-1;P.set(-.4,1.6,-.4,2.6,1);P.axes();curve(P,t=>[t+k*.5*Math.sin(Math.PI*t),2*t],0,1,'gold',60);P.line(0,0,1,2,'line');P.dot(0,0,'ink');P.dot(1,2,'seal');for(const [x,y] of [[.3,.5],[.9,1],[.5,1.8]])arrow(P,x,y,.25*x,.25*y,'mute');
  return LC(`暗箭头是风场 ${fx('(2x, 2y)')}。金线是从 (0, 0) 到 (1, 2) 的一条路，拖动滑块换一条。<br>无论怎么走，风做的功都是 ${fx('φ(1, 2) − φ(0, 0)')} = 5。`, `The dim arrows are the wind field ${fx('(2x, 2y)')}. The gold line is one route from (0, 0) to (1, 2); drag the slider for another.<br>Whichever way you go, the work done by the wind is ${fx('φ(1, 2) − φ(0, 0)')} = 5.`)} },
 { sl: [2,30,10], draw(P, v) {const R=v/10;P.set(-3.6,3.6,-3.2,3.2,1);P.axes();P.circle(0,0,R,'gold');for(let j=0;j<8;j++){const a=j*Math.PI/4;arrow(P,R*Math.cos(a),R*Math.sin(a),-.5*Math.sin(a),.5*Math.cos(a),'seal');}
  return LC(`风场 ${fx('(−y, x)')} 绕着原点打旋，旋转强弱处处是 2。沿半径 ${R.toFixed(1)} 的圆绕一圈：<br>环流 = 2 × 面积 = ${(2*Math.PI*R*R).toFixed(2)}。半径为 1 时是 2π ≈ 6.28。`, `The wind field ${fx('(−y, x)')} swirls around the origin with a strength of rotation of 2 everywhere. Once around the circle of radius ${R.toFixed(1)}:<br>circulation = 2 × area = ${(2*Math.PI*R*R).toFixed(2)}. At radius 1 it is 2π ≈ 6.28.`)} },
 { sl: [2,30,10], draw(P, v) {const R=v/10;P.set(-3.6,3.6,-3.2,3.2,1);P.axes();P.circle(0,0,R,'gold');P.dot(0,0,'seal');for(let j=0;j<8;j++){const a=j*Math.PI/4;arrow(P,R*Math.cos(a),R*Math.sin(a),.35*R*Math.cos(a),.35*R*Math.sin(a),'seal');}
  return LC(`泉水 ${fx('F = (x, y, z)')} 处处往外涌，散度是 3。球面半径 ${R.toFixed(1)}：<br>穿出去的总通量 = 3 × 体积 = ${(4*Math.PI*R**3).toFixed(2)}。半径为 1 时是 4π ≈ 12.57。圈画多大，都有东西流出去。`, `The spring ${fx('F = (x, y, z)')} wells out everywhere, with divergence 3. Sphere of radius ${R.toFixed(1)}:<br>total flux out = 3 × volume = ${(4*Math.PI*R**3).toFixed(2)}. At radius 1 it is 4π ≈ 12.57. However large the ring is drawn, something flows out.`)} },
];
