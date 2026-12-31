// AP Precalculus · 序章：周天塔庙（两河）。每题第一个选项为正确答案，显示时打乱。
import { fx } from '../levels.js';
import { curve } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'precalc', course: 'AP Precalculus', law: '数', chapter: '序章 · 形与周期', title: '周天塔庙', region: '两河 · 周天塔庙', zone: '观象坪', hall: '明律堂',
  crystal: '数学晶核', fail: '定义域崩溃', exec: '收式，看看世界的变化', book: '律谱', ranks: ['求知者', '记名弟子', '观象弟子', '持律者', '周天律主'],
  blurb: '学数的人，先到两河之间的周天塔庙。这里不教变化，只教认形：一条曲线往哪里去，多久重复一次。熵蚀教团的循环使在山下布了一座阵，要把日子锁成一个圈，今天永远是昨天。',
  ending: { h: '形与周期', p: '你认得了曲线的形，也数清了它的周期。循环使的阵被一条螺线带了出去，日子重新向前走。', next: '塔庙只教认形。中州的无限剑阁教的是变化本身：望极、析剑、聚剑。' },
  // 建筑：两河的塔庙。天地是河间平原的旱季：黄土色的山、沙尘、暖光
  theme: { arch: 'ziggurat', realm: 'peak', prop: 'sundial', exposure: 1,
    env: { snow: 0.7, snowC: [0.62, 0.5, 0.32], drift: [1.5, 1.2, 0.8], driftOp: 0.75, roofSnow: false, part: 'sand', rock: [1.15, 0.9, 0.62], msat: 0.9, cover: [1.35, 1.1, 0.72], coverK: -0.05, cloud: [1.2, 1.02, 0.78, 0.55, -30], fog: [1.1, 0.98, 0.8, 1.3], sun: [1, 0.94, 0.82, 1.05], tint: [1.04, 0.99, 0.92], tree: 'dead' } },
};

export const LEVELS = [
{art:'辨形',unit:'单元一 · 多项式函数',place:'周天塔庙 · 砖墙',
 story:'塔庙的砖墙上刻着一道山脊线。教习不让你量，只让你看：“它在哪几处落到地面？两头往哪里去？认得出形，才谈得上算。”',
 scroll:`<p>多项式的形由两样东西定：<strong>零点</strong>和<strong>首项</strong>。</p><ul><li>零点是曲线碰到横轴的地方，把式子因式分解就能读出来。</li><li>首项次数为偶，两端同向；为奇，两端反向。首项系数的正负决定右端朝上还是朝下。</li><li><strong>平均变化率</strong> ${fx('[f(b)−f(a)] / (b−a)')}，就是两点连线的斜率。</li></ul>`,
 qs:[
 {st:'观测',q:`山脊线是 ${fx('f(x) = x³ − 4x')}。它在哪几处落到地面？`,o:['x = −2、0、2','x = 0、4','x = −4、0、4','只有 x = 0'],why:`提出公因式：${fx('x(x−2)(x+2)')}，三个因式各给一个零点。`,bk:'只提了一个 x，漏掉另外两个零点'},
 {st:'建模',q:`另一道山脊的首项是 ${fx('−2x⁴')}。它的两端往哪里去？`,o:['左右两端都向下','左右两端都向上','左端向下，右端向上','左端向上，右端向下'],why:'次数为偶，两端同向；首项系数为负，所以都向下。',bk:'只看次数，不看首项系数的正负'},
 {st:'推演',q:`${fx('f(x) = x²')} 在区间 [1, 3] 上的平均变化率是多少？`,o:['4','2','8','3'],why:`${fx('(9 − 1) / (3 − 1) = 4')}。`,bk:'把函数值之差当成了变化率，忘了除以区间长度'}],
 done:'你在山墙上点出三个落点，又指明两端的去向。刻痕亮起，整道山脊线浮出墙面。'},

{art:'分势',unit:'单元一 · 有理函数',place:'周天塔庙 · 断崖',
 story:'断崖边立着一块警示碑：“此处不可立足。”碑后是一条逼近却永不触碰的线。教习说：“分母为零的地方，函数不在。它要么留个洞，要么冲上天。”',
 scroll:`<p>有理函数是两个多项式相除，毛病都出在分母为零处。</p><ul><li>因式能约掉：留下一个<strong>洞</strong>。约不掉：是<strong>竖直渐近线</strong>。</li><li>分子分母次数相同，水平渐近线是首项系数之比；分母次数更高，水平渐近线是 ${fx('y = 0')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('f(x) = (2x + 1) / (x − 3)')} 的竖直渐近线在哪里？`,o:['x = 3','x = −1/2','y = 2','x = −3'],why:'分母在 x = 3 处为零，分子在那里不为零，约不掉，所以是竖直渐近线。',bk:'把分子的零点当成了渐近线'},
 {st:'建模',q:'同一个函数，x 走得很远时，它贴近哪条水平线？',o:['y = 2','y = 0','y = 3','y = 1/3'],why:'分子分母次数相同，看首项系数之比：2 / 1 = 2。',bk:'以为有理函数走远了都贴近 0'},
 {st:'推演',q:`${fx('g(x) = (x² − 4) / (x − 2)')} 在 x = 2 处是什么？`,o:['一个洞，位置在 (2, 4)','竖直渐近线 x = 2','零点 x = 2','水平渐近线 y = 2'],why:`分子是 ${fx('(x−2)(x+2)')}，约掉后是直线 ${fx('y = x + 2')}，只在 x = 2 缺一点。`,bk:'见到分母为零就画渐近线，没有先约分'}],
 done:'你把警示碑挪到 x = 3，又在另一处补上那个洞。断崖的轮廓稳住了。'},

{art:'倍增',unit:'单元二 · 指数函数',place:'周天塔庙 · 菌圃',
 story:'菌圃里的灵菌每个时辰翻一倍。看圃的师兄愁眉苦脸：“早上才三朵，现在快没地方站了。”教习只说：“加法走路，乘法飞。”',
 scroll:`<p>指数函数 ${fx('f(t) = a · bᵗ')}：每过一个单位时间，数量乘以同一个数 ${fx('b')}。</p><ul><li>${fx('b > 1')} 增长，${fx('0 < b < 1')} 衰减，${fx('a')} 是初始量。</li><li><strong>半衰期</strong>：数量减半所需的时间，它是固定的。</li><li>解指数方程，把两边写成同底数的幂。</li></ul>`,
 qs:[
 {st:'观测',q:'灵菌初始 3 朵，每个时辰翻倍。t 个时辰后有多少朵？',o:[fx('3 · 2ᵗ'),fx('3 + 2t'),fx('2 · 3ᵗ'),fx('6t')],why:'每次乘以 2，是指数增长；初始量 3 写在前面。',bk:'把“每次翻倍”当成了“每次加 2”'},
 {st:'建模',q:`药力 ${fx('f(t) = 80 · (0.5)^(t/4)')}，t 以时辰计。它的半衰期是多久？`,o:['4 个时辰','0.5 个时辰','2 个时辰','8 个时辰'],why:'指数 t/4 每增加 1，药力乘以 0.5；t/4 = 1 即 t = 4。',bk:'把底数 0.5 当成了半衰期'},
 {st:'推演',q:`解方程 ${fx('2^(x+1) = 32')}。`,o:['x = 4','x = 5','x = 15','x = 16'],why:`${fx('32 = 2⁵')}，所以 x + 1 = 5。`,bk:'把指数方程当一次方程，用 32 除以 2'}],
 done:'你写下菌数的式子，师兄照着算了算三个时辰后的数目，连夜扩了圃。'},

{art:'对数',unit:'单元二 · 对数函数',place:'周天塔庙 · 回音壁',
 story:'回音壁会把问题倒着答回来。你喊“二的三次方”，它答“八”；你喊“八”，它答“三”。教习说：“对数就是倒着问的指数：要乘几次才到？”',
 scroll:`<p>${fx('log_b x = y')} 的意思是 ${fx('bʸ = x')}。对数与指数互为反函数，图像关于 ${fx('y = x')} 对称。</p><ul><li>乘变加：${fx('log(ab) = log a + log b')}。</li><li>幂变乘：${fx('log(aⁿ) = n · log a')}。</li><li>解指数方程，两边取对数。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('log₂ 8')} 等于多少？`,o:['3','4','16','1/3'],why:`问的是“2 的几次方等于 8”：${fx('2³ = 8')}。`,bk:'把对数当成了除法，用 8 除以 2'},
 {st:'建模',q:`${fx('ln 6')} 可以拆成什么？`,o:[fx('ln 2 + ln 3'),fx('ln 2 · ln 3'),fx('ln 4 + ln 2'),fx('ln 3 − ln 2')],why:'对数把乘法变成加法：6 = 2 × 3。',bk:'把“乘变加”记成了“乘变乘”'},
 {st:'推演',q:`解方程 ${fx('3e^(2x) = 12')}。`,o:[fx('x = ln 2'),fx('x = ln 4'),fx('x = 2 ln 4'),fx('x = ln 9')],why:`先除以 3 得 ${fx('e^(2x) = 4')}，取对数 ${fx('2x = ln 4')}，所以 ${fx('x = (ln 4)/2 = ln 2')}。`,bk:'取了对数却忘了除以 2'}],
 done:'你对着回音壁倒着问了三遍，三遍都答对。壁上的裂纹合上了。'},

{art:'复合',unit:'单元二 · 复合与反函数',place:'周天塔庙 · 连环廊',
 story:'连环廊有两道门，先过哪道，出来的地方不一样。教习说：“函数套函数，次序不能错。想原路回去，就得有反函数。”',
 scroll:`<p><strong>复合</strong> ${fx('f(g(x))')}：先算里面的 g，再把结果交给 f。次序一换，结果通常不同。</p><ul><li><strong>反函数</strong>把输入输出对调：解出 x，再交换 x 与 y。</li><li>平移：${fx('f(x − h) + k')} 向右移 h，向上移 k。括号里的符号和移动方向相反。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('f(x) = 2x + 1')}，${fx('g(x) = x²')}。${fx('f(g(3))')} 等于多少？`,o:['19','49','25','13'],why:`先算里面：${fx('g(3) = 9')}，再算 ${fx('f(9) = 19')}。`,bk:'次序反了，算成了 g(f(3)) = 49'},
 {st:'建模',q:`${fx('f(x) = 2x + 1')} 的反函数是什么？`,o:[fx('(x − 1) / 2'),fx('1 / (2x + 1)'),fx('2x − 1'),fx('x/2 + 1')],why:`设 ${fx('y = 2x + 1')}，解出 ${fx('x = (y − 1)/2')}，再把字母对调。`,bk:'把反函数当成了倒数'},
 {st:'推演',q:`${fx('y = (x − 3)² + 2')} 是 ${fx('y = x²')} 怎样移动得到的？`,o:['向右 3，向上 2','向左 3，向上 2','向右 3，向下 2','向左 3，向下 2'],why:'括号里的 −3 是向右移 3，括号外的 +2 是向上移 2。',bk:'看到括号里是减号就往左移'}],
 done:'你按对了次序穿过两道门，又沿反函数原路走回。连环廊的机关停了。'},

{art:'周天',unit:'单元三 · 三角函数与单位圆',place:'周天塔庙 · 日晷台',
 story:'日晷台中央嵌着一个半径为一的铜环，晷针的影子在环上走。教习说：“别背表。影子落在哪里，横的是余弦，竖的是正弦。”',
 scroll:`<p>单位圆上，角 ${fx('θ')} 对应的点是 ${fx('(cos θ, sin θ)')}。</p><ul><li>弧度就是弧长：一整圈是 ${fx('2π')}，半圈是 ${fx('π')}。</li><li>第二象限：横坐标为负，纵坐标为正。</li><li>常用值：${fx('sin(π/6) = 1/2')}，${fx('sin(π/3) = √3/2')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('π/3')} 弧度是多少度？`,o:['60°','30°','90°','120°'],why:`${fx('π')} 弧度是 180°，除以 3 得 60°。`,bk:'把 π/3 和 π/6 记反了'},
 {st:'建模',q:'晷针转过角 θ，影子落在单位圆上的哪一点？',o:[fx('(cos θ, sin θ)'),fx('(sin θ, cos θ)'),fx('(θ, sin θ)'),fx('(tan θ, 1)')],why:'横坐标是余弦，纵坐标是正弦，这就是两者的定义。',bk:'把正弦余弦的位置写反了'},
 {st:'推演',q:`${fx('sin(5π/6)')} 等于多少？`,o:['1/2','−1/2','√3/2','−√3/2'],why:`${fx('5π/6')} 在第二象限，参考角是 ${fx('π/6')}；第二象限正弦为正。`,bk:'见到第二象限就给正弦加负号'}],
 done:'你报出影子的落点，铜环转过一格，日晷重新走了起来。'},

{art:'潮律',unit:'单元三 · 正弦型函数',place:'周天塔庙 · 观潮亭',
 story:'观潮亭下的水位一涨一落。管亭的老人要你写出潮水的式子：“涨多高，多久一回，中间那条线在哪里。三样都说对，我才信你。”',
 scroll:`<p>${fx('y = a · sin(b t) + d')}：</p><ul><li><strong>振幅</strong> ${fx('|a|')}：离中线最远多少。</li><li><strong>中线</strong> ${fx('y = d')}。</li><li><strong>周期</strong> ${fx('2π / b')}：多久重复一次。</li></ul>`,
 qs:[
 {st:'观测',q:`水位 ${fx('h(t) = 3 sin(πt/6) + 5')}（尺）。最高水位是多少？`,o:['8 尺','5 尺','3 尺','11 尺'],why:'中线 5，振幅 3，最高是 5 + 3。',bk:'把振幅当成了最高水位'},
 {st:'建模',q:'同一个式子，潮水多久重复一次？',o:['12 个时辰','6 个时辰','π/6 个时辰','2π 个时辰'],why:`周期是 ${fx('2π ÷ (π/6) = 12')}。`,bk:'把 b 的值直接当成了周期'},
 {st:'推演',q:`想让潮水 24 个时辰才重复一次，式子里的 ${fx('b')} 应该改成多少？`,o:[fx('π/12'),fx('π/3'),fx('π/24'),'24'],why:`由 ${fx('2π / b = 24')} 得 ${fx('b = π/12')}。周期越长，b 越小。`,bk:'以为周期加倍，b 也要加倍'}],
 done:'你写下的式子和亭柱上的水痕对得分毫不差。老人把潮汐簿交给了你。'},

{art:'恒等',unit:'单元三 · 三角恒等式与方程',place:'周天塔庙 · 双生井',
 story:'双生井一口映着正弦，一口映着余弦。无论日头走到哪里，两口井水位的平方加起来总是一。教习说：“这是不变的东西。抓住它，就能从一口井知道另一口。”',
 scroll:`<p><strong>勾股恒等式</strong> ${fx('sin²θ + cos²θ = 1')}，对任何角都成立。</p><ul><li>已知一个三角函数值，用它求另一个；正负号看象限。</li><li>解三角方程：先求参考角，再把一圈里所有符合的角都找出来。</li></ul>`,
 qs:[
 {st:'观测',q:`无论 θ 是多少，${fx('sin²θ + cos²θ')} 等于多少？`,o:['1','0','2','随 θ 变化'],why:'单位圆上的点到圆心的距离是 1，横纵坐标的平方和就是 1。',bk:'以为它随角度变化'},
 {st:'建模',q:`已知 ${fx('sin θ = 3/5')}，θ 在第二象限。${fx('cos θ')} 是多少？`,o:['−4/5','4/5','−3/5','2/5'],why:`${fx('cos²θ = 1 − 9/25 = 16/25')}；第二象限余弦为负，取 −4/5。`,bk:'算对了大小，却忘了看象限定正负'},
 {st:'推演',q:`在 ${fx('[0, 2π)')} 内解 ${fx('2 sin x − 1 = 0')}。`,o:[fx('x = π/6、5π/6'),fx('x = π/6'),fx('x = π/3、2π/3'),fx('x = π/6、7π/6')],why:`${fx('sin x = 1/2')}，正弦为正的是第一、二象限：${fx('π/6')} 与 ${fx('π − π/6')}。`,bk:'只找到第一象限的解，漏了第二象限'}],
 done:'你从一口井的水位报出另一口的，分毫不差。两口井的水面同时静了下来。'},

{art:'极图',unit:'单元三 · 极坐标',place:'周天塔庙 · 塔下阵眼',
 story:'循环使在山下布好了阵。阵是一个圆，绕阵眼一圈又一圈，走进去的人永远回到原处。他说：“周而复始，才是永恒。你们为什么非要向前？”教习把你推上前：“用极坐标看它。绕圈的路，未必要回到原点。”',
 scroll:`<p>极坐标用 ${fx('(r, θ)')} 定位：离原点多远，转了多大角。</p><ul><li>换回直角坐标：${fx('x = r cos θ')}，${fx('y = r sin θ')}。</li><li>${fx('r = a')} 是圆；${fx('r = a cos θ')} 是过原点的圆。</li><li>玫瑰线 ${fx('r = a sin(nθ)')}：n 为偶数有 2n 片花瓣，n 为奇数有 n 片。</li><li>螺线 ${fx('r = θ')}：每转一圈，离原点更远。</li></ul>`,
 qs:[
 {st:'观测',q:`阵中一点的极坐标是 ${fx('(2, π/2)')}。它的直角坐标是什么？`,o:['(0, 2)','(2, 0)','(2, 2)','(0, −2)'],why:`${fx('x = 2 cos(π/2) = 0')}，${fx('y = 2 sin(π/2) = 2')}。`,bk:'把正弦余弦用反了'},
 {st:'建模',q:`阵的外圈是 ${fx('r = 2 cos θ')}。这是什么图形？`,o:['圆心在 (1, 0)、半径为 1 的圆','圆心在原点、半径为 2 的圆','一条水平直线','一条螺线'],why:`两边乘 r：${fx('r² = 2r cos θ')}，即 ${fx('x² + y² = 2x')}，配方得 ${fx('(x−1)² + y² = 1')}。`,bk:'把系数 2 当成了半径，圆心放在原点'},
 {st:'推演',q:`阵心的纹样是 ${fx('r = 3 sin(2θ)')}。它有几片花瓣？`,o:['4 片','2 片','3 片','6 片'],why:'n = 2 是偶数，花瓣数是 2n = 4。',bk:'以为花瓣数总等于 n'},
 {st:'破阵',q:'循环使的路都绕回原处。哪条路每转一圈就离阵眼更远，永不重复？',o:[fx('r = θ'),fx('r = 2'),fx('r = 2 cos θ'),fx('r = 3 sin(2θ)')],why:`${fx('r = θ')} 是螺线：角越大，离原点越远。它也在绕圈，却一直向前。`,bk:'选了一条周期性的曲线，又绕回了原处'}],
 done:'你沿着螺线走出阵去。循环使看着那条越绕越远的路，没有追。山下的日子重新向前走了。'},
];

export const VIZ = [
 { sl: [-26,26,-10], draw(P, v) {const x=v/10,f=x=>x*x*x-4*x;P.set(-3,3,-6,6);P.axes();P.fn(f,'ink');for(const z of [-2,0,2])P.dot(z,0,'seal');P.dot(x,f(x),'gold');
  return LC(`山脊线 ${fx('f(x) = x³ − 4x')}，三个落点在 −2、0、2。<br>你站在 x = ${x.toFixed(1)}，高度 ${f(x).toFixed(2)}：${Math.abs(f(x))<.05?'正踩在地面上':f(x)>0?'在地面以上':'在地面以下'}。`, `Ridge line ${fx('f(x) = x³ − 4x')}, landing at −2, 0 and 2.<br>You stand at x = ${x.toFixed(1)}, height ${f(x).toFixed(2)}: ${Math.abs(f(x))<.05?'right on the ground':f(x)>0?'above ground':'below ground'}.`)} },
 { sl: [-40,100,60], draw(P, v) {const x=v/10,f=x=>(2*x+1)/(x-3);P.set(-5,11,-8,12);P.axes();P.line(3,-8,3,12,'seal');P.line(-5,2,11,2,'gold');P.fn(x=>Math.abs(x-3)<.06?NaN:f(x),'ink');if(Math.abs(x-3)>.06)P.dot(x,Math.max(-8,Math.min(12,f(x))),'gold');
  return LC(`${fx('f(x) = (2x+1)/(x−3)')}：红线是竖直渐近线 x = 3，金线是水平渐近线 y = 2。<br>x = ${x.toFixed(1)} 时 ${Math.abs(x-3)<.06?'函数不存在':'f = '+f(x).toFixed(2)}。`, `${fx('f(x) = (2x+1)/(x−3)')}: the red line is the vertical asymptote x = 3, the gold line the horizontal asymptote y = 2.<br>At x = ${x.toFixed(1)} ${Math.abs(x-3)<.06?'the function does not exist':'f = '+f(x).toFixed(2)}.`)} },
 { sl: [0,60,20], draw(P, v) {const t=v/10,f=t=>3*2**t;P.set(-.5,6.5,-10,200);P.axes();P.fn(f,'ink');P.fn(t=>3+2*t,'line');P.dot(t,f(t),'gold');
  return LC(`灵菌 ${fx('3 · 2ᵗ')}（亮线）对比每时辰只加 2 朵（暗线）。<br>t = ${t.toFixed(1)} 个时辰：${f(t).toFixed(0)} 朵。乘法很快就把加法甩开了。`, `Spirit fungus ${fx('3 · 2ᵗ')} (bright line) against adding only 2 caps per watch (dim line).<br>t = ${t.toFixed(1)} watches: ${f(t).toFixed(0)} caps. Multiplication soon leaves addition behind.`)} },
 { sl: [5,80,20], draw(P, v) {const x=v/10,y=Math.log2(x);P.set(-3,9,-3,9,1);P.axes();P.line(-3,-3,9,9,'line');P.fn(x=>2**x,'ink');P.fn(x=>x>0?Math.log2(x):NaN,'seal');P.dot(x,y,'gold');P.dot(y,x,'gold');
  return LC(`亮线 ${fx('y = 2ˣ')}，红线 ${fx('y = log₂ x')}，关于斜线 y = x 对称。<br>${fx('log₂ '+x.toFixed(1))} = ${y.toFixed(2)}，反过来 ${fx('2^'+y.toFixed(2))} = ${x.toFixed(1)}。`, `Bright line ${fx('y = 2ˣ')}, red line ${fx('y = log₂ x')}, mirrored across the diagonal y = x.<br>${fx('log₂ '+x.toFixed(1))} = ${y.toFixed(2)}, and back again ${fx('2^'+y.toFixed(2))} = ${x.toFixed(1)}.`)} },
 { sl: [-30,50,30], draw(P, v) {const h=v/10;P.set(-5,8,-1,10);P.axes();P.fn(x=>x*x,'line');P.fn(x=>(x-h)**2+2,'ink');P.dot(h,2,'gold');
  return LC(`暗线 ${fx('y = x²')}，亮线 ${fx('y = (x − '+h.toFixed(1)+')² + 2')}。<br>顶点移到 (${h.toFixed(1)}, 2)：括号里减多少，就往右移多少。`, `Dim line ${fx('y = x²')}, bright line ${fx('y = (x − '+h.toFixed(1)+')² + 2')}.<br>The vertex moves to (${h.toFixed(1)}, 2): whatever is subtracted inside the bracket is how far it moves right.`)} },
 { sl: [0,360,150], draw(P, v) {const t=v*Math.PI/180,x=Math.cos(t),y=Math.sin(t);P.set(-1.5,1.5,-1.3,1.3,1);P.axes();P.circle(0,0,1,'ink');P.line(0,0,x,y,'gold');P.line(x,0,x,y,'seal');P.line(0,0,x,0,'seal');P.dot(x,y,'gold');
  return LC(`晷针转过 ${v}°（${(v/180).toFixed(2)}π 弧度），影子落在 (${x.toFixed(2)}, ${y.toFixed(2)})。<br>横的是 ${fx('cos θ')}，竖的是 ${fx('sin θ')}。`, `The gnomon has turned ${v}° (${(v/180).toFixed(2)}π radians) and the shadow falls at (${x.toFixed(2)}, ${y.toFixed(2)}).<br>Across is ${fx('cos θ')}, up is ${fx('sin θ')}.`)} },
 { sl: [0,240,30], draw(P, v) {const t=v/10,h=t=>3*Math.sin(Math.PI*t/6)+5;P.set(-1,25,0,9.5);P.axes();P.line(-1,5,25,5,'line');P.fn(h,'ink');P.dot(t,h(t),'gold');
  return LC(`水位 ${fx('h(t) = 3 sin(πt/6) + 5')}，暗线是中线 5 尺。<br>t = ${t.toFixed(1)} 个时辰：${h(t).toFixed(2)} 尺。每 12 个时辰重复一次。`, `Water level ${fx('h(t) = 3 sin(πt/6) + 5')}; the dim line is the midline at 5 chi.<br>t = ${t.toFixed(1)} watches: ${h(t).toFixed(2)} chi. It repeats every 12 watches.`)} },
 { sl: [0,360,50], draw(P, v) {const t=v*Math.PI/180,s=Math.sin(t)**2,c=Math.cos(t)**2;P.set(-.3,6.6,-.2,1.4);P.axes();P.fn(x=>Math.sin(x)**2,'seal');P.fn(x=>Math.cos(x)**2,'ink');P.line(-.3,1,6.6,1,'gold');P.dot(t,s,'seal');P.dot(t,c,'ink');
  return LC(`红线 ${fx('sin²θ')}，亮线 ${fx('cos²θ')}，金线是两者之和。<br>θ = ${v}°：${s.toFixed(3)} + ${c.toFixed(3)} = ${(s+c).toFixed(3)}。`, `Red line ${fx('sin²θ')}, bright line ${fx('cos²θ')}, gold line their sum.<br>θ = ${v}°: ${s.toFixed(3)} + ${c.toFixed(3)} = ${(s+c).toFixed(3)}.`)} },
 { sl: [10,1080,400], draw(P, v) {const T=v*Math.PI/180;P.set(-20,20,-13,13,1);P.axes();curve(P,t=>[3*Math.sin(2*t)*Math.cos(t),3*Math.sin(2*t)*Math.sin(t)],0,2*Math.PI,'line');P.circle(0,0,2,'seal',1);curve(P,t=>[t*Math.cos(t),t*Math.sin(t)],0,T,'gold',160);P.dot(T*Math.cos(T),T*Math.sin(T),'gold');
  return LC(`红色虚线是循环使的圆阵 ${fx('r = 2')}，暗线是阵心的四瓣玫瑰。金线是螺线 ${fx('r = θ')}。<br>转过 ${(v/360).toFixed(2)} 圈，离阵眼 ${T.toFixed(2)}：每转一圈，远 2π。`, `The red dashed line is the Envoy’s circular array ${fx('r = 2')}; the dim line is the four-petal rose at its heart. The gold line is the spiral ${fx('r = θ')}.<br>After ${(v/360).toFixed(2)} turns it is ${T.toFixed(2)} from the eye: 2π farther with every turn.`)} },
];
