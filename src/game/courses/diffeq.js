// 大学 · 常微分方程（Differential Equations）· 流变学院（巴洛克）。每题第一个选项为正确答案，显示时打乱。
import { fx } from '../levels.js';
import { arrow, curve } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'diffeq', course: 'Differential Equations 微分方程', law: '数', chapter: '数之卷 · 流变的边界', title: '流变学院', region: '钟城 · 流变学院', zone: '溯流坪', hall: '流变阁',
  crystal: '数学晶核', fail: '定义域崩溃', exec: '收剑，看看世界的变化', book: '剑谱', ranks: ['求知者', '观流弟子', '溯流弟子', '执流者', '流变剑主'],
  blurb: '析剑告诉你此刻变得多快。流变学院问的是反过来的事：只知道变化的规矩，往后会怎样？学院里的水、钟摆、炉温，都照着各自的方程走。熵蚀教团的定常使来到谷口，要把每一样东西都按在它的平衡点上，一动也不许动。',
  ending: { h: '流变的边界', p: '你从变化的规矩里解出了往后的路，分清了哪些会静下来、哪些会荡开去。定常使把万物按在平衡点上，你指给他看其中一处：那是山尖上的平衡，一口气就能吹倒。流变阁前的水重新流了起来。', next: '方程讲的是事物怎样随时间流转。下一卷讲空间自己的骨架：线性代数。' },
  // 建筑：巴洛克式的钟楼学院。天地是秋天的山城：落叶铺地、飘落叶、山上泛黄、秋树
  theme: { arch: 'baroque', realm: 'peak', prop: 'pendulum', exposure: 1,
    env: { snow: 0.18, snowC: [0.42, 0.3, 0.12], drift: [1.3, 0.8, 0.35], driftOp: 0.4, roofSnow: false, part: 'leaf', rock: [0.82, 0.8, 0.76], msat: 0.7, cover: [0.55, 0.42, 0.18], coverK: 0.2, cloud: [1, 1, 1, 0.9, 10], fog: [1.0, 1.0, 0.98, 1.1], tint: [1.02, 1, 0.97], tree: 'autumn' } },
};

export const LEVELS = [
{art:'分离',unit:'一 · 可分离变量的方程',place:'流变学院 · 酒窖',
 story:'酒窖里的酒每年挥发掉一成。管窖的师兄只知道这条规矩，想知道十年后还剩多少。教习说：“把含酒量的搬到一边，含时间的搬到另一边，两边各聚各的。”',
 scroll:`<p><strong>可分离变量</strong>：能写成 ${fx('g(y) dy = f(x) dx')} 的方程，两边分别积分。</p><ul><li>${fx('dy/dx = ky')} 的解是 ${fx('y = Ceᵏˣ')}。</li><li>积分常数 C 由<strong>初始条件</strong>定出。析剑抹去的常数，只有测量能找回。</li><li>k 为正是指数增长，为负是指数衰减。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('dy/dx = 3y')} 的通解是什么？`,o:[fx('y = Ce^{3x}'),fx('y = 3x + C'),fx('y = e^{3x} + C'),fx('y = Cx³')],why:`分离得 ${fx('dy/y = 3 dx')}，积分 ${fx('ln|y| = 3x + c')}，所以 ${fx('y = Ce^{3x}')}。常数是乘上去的。`,bk:'把常数加在了外面'},
 {st:'建模',q:`再加上 ${fx('y(0) = 2')}，解是什么？`,o:[fx('y = 2e^{3x}'),fx('y = e^{3x} + 2'),fx('y = 2e^{x}'),fx('y = e^{3x} + 1')],why:`代入 x = 0：${fx('C · e⁰ = 2')}，C = 2。`,bk:'把初始值加上去而不是乘上去'},
 {st:'推演',q:`解 ${fx('dy/dx = x/y')}，${fx('y(0) = 1')}。`,o:[fx('y² = x² + 1'),fx('y = x + 1'),fx('y² = x²'),fx('y = e^{x²/2}')],why:`分离得 ${fx('y dy = x dx')}，积分 ${fx('y²/2 = x²/2 + c')}；代入得 c = 1/2。`,bk:'忘了用初始条件定常数'}],
 done:'你报出十年后的酒量。师兄到时候开窖一量，差不到一勺。'},

{art:'积因',unit:'一 · 一阶线性方程',place:'流变学院 · 调温池',
 story:'调温池一头进热水，一头出池水。池里的温度既被进水往上推，又被出水往下拉，两股搅在一起分不开。教习说：“给整条式子乘上一个合适的东西，左边就能并成一个整体的导数。”',
 scroll:`<p><strong>一阶线性方程</strong> ${fx("y' + p(x) y = q(x)")}。</p><ul><li><strong>积分因子</strong> ${fx('μ = e^{∫p dx}')}。两边乘上它，左边变成 ${fx("(μy)'")}。</li><li>再积分一次，除以 μ，就得到解。</li><li>${fx("y' + ay = b")}（a 为正的常数）的解会贴近 ${fx('b/a')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx("y' + 2y = 6")} 的积分因子是什么？`,o:[fx('e^{2x}'),fx('e^{−2x}'),fx('2x'),fx('e^{6x}')],why:`${fx('p = 2')}，${fx('μ = e^{∫2 dx} = e^{2x}')}。`,bk:'指数的符号取反了'},
 {st:'建模',q:'乘上积分因子之后，方程的左边变成了什么？',o:[fx("(e^{2x} y)'"),fx("e^{2x} y'"),fx("(e^{2x})' y"),fx("2e^{2x} y")],why:`${fx("(e^{2x}y)' = e^{2x}y' + 2e^{2x}y")}，正好是乘过之后的左边。`,bk:'只乘了一项'},
 {st:'推演',q:'时间足够长之后，这个方程的解贴近多少？',o:['3','6','0','2'],why:`通解 ${fx('y = 3 + Ce^{−2x}')}，后一项衰减到零。也可以直接令 ${fx("y' = 0")}：${fx('2y = 6')}。`,bk:'把右边的 6 直接当成了终值'}],
 done:'你报出池水最后稳在几度。管池的弟子等了一炷香，水温正停在那里。'},

{art:'定性',unit:'二 · 自治方程与平衡点',place:'流变学院 · 两界石',
 story:'两界石立在一道山脊上。石头放在脊上能立住，可只要偏一丝，就滚向一边的谷底，再也回不来。教习说：“有些方程解不出来，但不用解。看它在每一处是往上走还是往下走，就知道结局。”',
 scroll:`<p><strong>自治方程</strong> ${fx("y' = f(y)")}：变化的快慢只看当前的值。</p><ul><li><strong>平衡点</strong>：${fx('f(y) = 0')} 的地方，放上去就不动。</li><li>两侧的解都朝它走：<strong>稳定</strong>。两侧的解都离它而去：<strong>不稳定</strong>。</li><li>判别：${fx("f'(y*) < 0")} 稳定，${fx("f'(y*) > 0")} 不稳定。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx("y' = y(2 − y)")} 的平衡点有哪些？`,o:['y = 0 和 y = 2','只有 y = 2','只有 y = 0','y = 1'],why:`令右边为零：${fx('y = 0')} 或 ${fx('y = 2')}。`,bk:'漏掉了 y = 0 这个平衡点'},
 {st:'建模',q:'其中哪一个是稳定的？',o:['y = 2 稳定，y = 0 不稳定','y = 0 稳定，y = 2 不稳定','两个都稳定','两个都不稳定'],why:`y 在 0 和 2 之间时 ${fx("y' > 0")}，往上走；大于 2 时 ${fx("y' < 0")}，往下走。两侧都朝 2 去，都离开 0。`,bk:'没有逐段检查导数的正负'},
 {st:'推演',q:`从 ${fx('y(0) = 0.1')} 出发，时间足够长之后 y 贴近多少？`,o:['2','0','0.1','无穷大'],why:'起点在 0 和 2 之间，一路上升，贴近稳定的平衡点 2。',bk:'以为靠近 0 就会回到 0'}],
 done:'你把石头从脊上轻轻推了一下，它滚向你说的那一边，停在谷底。'},

{art:'特征',unit:'三 · 二阶常系数齐次方程',place:'流变学院 · 琴房',
 story:'琴房里的弦拨一下，有的嗡嗡响很久，有的闷一声就没了。教习说：“二阶的方程，猜它的解是指数。把指数代进去，方程就变成一个二次式。弦的脾气全写在那两个根里。”',
 scroll:`<p>${fx("ay'' + by' + cy = 0")}：设 ${fx('y = e^{rx}')}，得<strong>特征方程</strong> ${fx('ar² + br + c = 0')}。</p><ul><li>两个不同的实根：${fx('y = C₁e^{r₁x} + C₂e^{r₂x}')}。</li><li>一个重根 r：${fx('y = (C₁ + C₂x)e^{rx}')}。</li><li>一对复根 ${fx('α ± βi')}：${fx('y = e^{αx}(C₁ cos βx + C₂ sin βx)')}，会振荡。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx("y'' − 3y' + 2y = 0")} 的特征方程的根是什么？`,o:['r = 1 和 r = 2','r = −1 和 r = −2','r = 3 和 r = 2','r = 1 ± i'],why:`${fx('r² − 3r + 2 = (r − 1)(r − 2) = 0')}。`,bk:'分解因式时符号取反'},
 {st:'建模',q:`${fx("y'' + 4y = 0")} 的通解是什么？`,o:[fx('C₁ cos 2x + C₂ sin 2x'),fx('C₁e^{2x} + C₂e^{−2x}'),fx('C₁ cos 4x + C₂ sin 4x'),fx('(C₁ + C₂x)e^{2x}')],why:`${fx('r² + 4 = 0')} 得 ${fx('r = ±2i')}：实部为零、虚部为 2，是不衰减的振荡。`,bk:'把 r² = −4 当成 r² = 4，得了指数解'},
 {st:'推演',q:`${fx("y'' + 2y' + y = 0")} 的通解是什么？`,o:[fx('(C₁ + C₂x)e^{−x}'),fx('C₁e^{−x} + C₂e^{−x}'),fx('C₁e^{x} + C₂e^{−x}'),fx('e^{−x}(C₁ cos x + C₂ sin x)')],why:`${fx('(r + 1)² = 0')}，重根 −1。第二个解要多乘一个 x，否则两个解是同一个。`,bk:'重根时把同一个解写了两遍'}],
 done:'你看了一眼方程，就说出哪根弦响得久。琴师拨了拨，点头。'},

{art:'阻尼',unit:'三 · 阻尼振动',place:'流变学院 · 门轴坊',
 story:'门轴坊做的是关门用的机括。阻尼小了，门来回晃半天；阻尼大了，门慢吞吞半天关不上。坊主问有没有恰到好处的。教习说：“有。刚好不晃的那一档。”',
 scroll:`<p>弹簧加阻尼：${fx("my'' + cy' + ky = 0")}。看判别式 ${fx('c² − 4mk')}：</p><ul><li>小于零：<strong>欠阻尼</strong>，一边振荡一边衰减。</li><li>等于零：<strong>临界阻尼</strong>，不振荡，回到平衡最快。</li><li>大于零：<strong>过阻尼</strong>，不振荡，回得慢。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx("y'' + 2y' + 5y = 0")} 描述的门会怎样？`,o:['一边晃一边停下来（欠阻尼）','不晃，慢慢关上（过阻尼）','不晃，最快关上（临界阻尼）','越晃越厉害'],why:`判别式 ${fx('4 − 20 = −16 < 0')}，根是 ${fx('−1 ± 2i')}：实部为负所以衰减，有虚部所以振荡。`,bk:'没算判别式就下了结论'},
 {st:'建模',q:`${fx("y'' + cy' + 4y = 0")}。c 取多少恰好是临界阻尼？`,o:['4','2','16','8'],why:`令 ${fx('c² − 4 × 1 × 4 = 0')}，c = 4。`,bk:'忘了开方'},
 {st:'推演',q:`上面那个欠阻尼的方程，解里振荡的角频率是多少？`,o:['2','5','1',fx('√5')],why:`根 ${fx('−1 ± 2i')} 的虚部是 2，解是 ${fx('e^{−x}(C₁ cos 2x + C₂ sin 2x)')}。`,bk:'用了没有阻尼时的固有频率 √5'}],
 done:'坊主把阻尼调到你说的那一档。门不晃，一下就合上了。'},

{art:'待定',unit:'四 · 非齐次方程与共振',place:'流变学院 · 悬桥',
 story:'悬桥上过兵，领队让大家乱步走。新来的弟子问为什么不齐步。教习说：“桥有它自己爱晃的拍子。外面的力要是正踩在这个拍子上，每一下都帮它加一把劲，越晃越高。”',
 scroll:`<p>非齐次方程的通解 = 齐次方程的通解 + 一个<strong>特解</strong>。</p><ul><li><strong>待定系数法</strong>：照着右边的样子猜特解（常数猜常数，指数猜指数，正弦余弦一起猜）。</li><li>猜的形式和齐次解撞了，就多乘一个 x。</li><li>外力的频率等于系统的固有频率时发生<strong>共振</strong>：振幅随时间线性增长。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx("y'' + y = 6")} 的一个特解是什么？`,o:['y = 6','y = 6x','y = 3x²','y = 0'],why:`右边是常数，猜 ${fx('y = A')}：${fx("y'' = 0")}，代入得 A = 6。`,bk:'没有照着右边的样子去猜'},
 {st:'建模',q:`解 ${fx("y'' + 4y = e^{x}")}，特解该猜成什么？`,o:[fx('Ae^{x}'),fx('Axe^{x}'),fx('A cos 2x'),fx('A')],why:`右边是 ${fx('e^{x}')}，它不是齐次方程的解（齐次解是 cos 2x、sin 2x），直接猜 ${fx('Ae^{x}')}。代入得 A = 1/5。`,bk:'不需要多乘 x 的时候多乘了'},
 {st:'推演',q:`${fx("y'' + 4y = cos ωt")}。ω 取多少会共振？`,o:['2','4','1','16'],why:`齐次方程的固有角频率是 ${fx('√4 = 2')}。外力也是 2 时，特解带一个 t 的因子，振幅越来越大。`,bk:'把 4 直接当成了固有频率，忘了开方'}],
 done:'队伍改成乱步过了桥。桥只轻轻颤了颤。'},

{art:'拉氏',unit:'五 · 拉普拉斯变换',place:'流变学院 · 镜湖',
 story:'镜湖能把岸上的东西映成另一副样子。岸上是带导数的方程，湖里映出来的只是加减乘除。教习说：“在湖里把代数解了，再照原样映回岸上。导数这道关，就这样绕过去了。”',
 scroll:`<p><strong>拉普拉斯变换</strong>把 t 的函数变成 s 的函数，把求导变成乘 s。</p><ul><li>${fx('L{1} = 1/s')}，${fx('L{e^{at}} = 1/(s − a)')}。</li><li>${fx("L{y'} = sY − y(0)")}：初始条件直接进了式子。</li><li>三步：变换 → 解代数方程 → 逆变换。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('e^{3t}')} 的拉普拉斯变换是什么？`,o:[fx('1/(s − 3)'),fx('1/(s + 3)'),fx('3/s'),fx('1/s³')],why:`${fx('L{e^{at}} = 1/(s − a)')}，这里 a = 3。`,bk:'分母里的符号取反了'},
 {st:'建模',q:`${fx("y'")} 的变换是什么？`,o:[fx('sY − y(0)'),fx('sY'),fx('Y/s'),fx('sY + y(0)')],why:'求导在湖里变成乘 s，再减去初始值。',bk:'漏掉了初始值这一项'},
 {st:'推演',q:`用变换解 ${fx("y' + 2y = 0")}，${fx('y(0) = 3')}。湖里的 Y 是什么？`,o:[fx('3/(s + 2)'),fx('3/(s − 2)'),fx('1/(s + 2)'),fx('3/s')],why:`${fx('sY − 3 + 2Y = 0')}，${fx('Y = 3/(s + 2)')}。映回岸上是 ${fx('y = 3e^{−2t}')}。`,bk:'把初始值的符号弄反'}],
 done:'你在湖里解完代数，把答案映回岸上。同门还在岸上和导数较劲。'},

{art:'方组',unit:'六 · 线性方程组与相平面',place:'流变学院 · 双鱼潭',
 story:'双鱼潭里两种鱼，一种多了另一种就少，另一种少了这一种又多。两个数缠在一起变。教习说：“把它们并成一支箭，方程就是一个方阵乘上这支箭。方阵的特征值说了算。”',
 scroll:`<p>方程组 ${fx("x' = Ax")}。A 的<strong>特征值</strong>决定原点附近的图景：</p><ul><li>两个负实数：稳定的结点，都流向原点。两个正实数：都流走。</li><li>一正一负：<strong>鞍点</strong>，不稳定。</li><li>复数：螺旋或绕圈。实部为负往里旋，为正往外旋，为零是闭合的圈。</li></ul>`,
 qs:[
 {st:'观测',q:`方阵的两个特征值是 −1 和 −3。原点是什么？`,o:['稳定的结点','鞍点','不稳定的结点','中心（闭合的圈）'],why:'两个都是负实数，每个方向上的分量都指数衰减到零。',bk:'只看了其中一个特征值'},
 {st:'建模',q:`特征值是 2 和 −1。原点是什么？`,o:['鞍点，不稳定','稳定的结点','稳定的螺旋','中心'],why:'一个方向往里收，另一个方向往外跑。除了恰好落在收的那条线上，其余的解都被甩走。',bk:'看到有一个负的就以为稳定'},
 {st:'推演',q:`特征值是 ${fx('−1 ± 2i')}。解在相平面上怎样走？`,o:['螺旋着旋进原点','螺旋着旋出去','绕着原点转闭合的圈','沿直线走进原点'],why:'有虚部所以转，实部为负所以半径越来越小。',bk:'只看到虚部在转，没看实部的正负'}],
 done:'你说两种鱼会一圈圈绕着一个数目荡下去，越荡越小。管潭的弟子记了三年，果然如此。'},

{art:'稳衡',unit:'六 · 稳定性',place:'流变学院 · 流变阁前',
 story:'定常使站在流变阁前，面前悬着一只倒立的摆，摆锤高高停在最顶上，纹丝不动。“看，”他说，“它在平衡点上。我把万物都放到它们的平衡点上，从此没有涨落，没有兴衰。静止，就是永恒。”教习没有说话，只朝那只摆轻轻吹了一口气。',
 scroll:`<p>平衡点分两种，差别在“偏一点之后”：</p><ul><li><strong>稳定</strong>：偏离会自己缩小，像垂下来的摆。特征值的实部全为负。</li><li><strong>不稳定</strong>：偏离会越来越大，像倒立的摆。只要有一个特征值的实部为正。</li><li>在不稳定的平衡点附近，偏离按 ${fx('e^{λt}')} 增长，λ 是那个正的特征值。</li></ul>`,
 qs:[
 {st:'观测',q:'一个平衡点是稳定的，说的是什么？',o:['稍微偏离之后，会自己回到它附近','放在上面就不动','永远不可能离开它','它是唯一的平衡点'],why:'“放上去不动”是所有平衡点都有的。稳定说的是被碰了一下之后的事。',bk:'把“是平衡点”当成了“稳定”'},
 {st:'建模',q:`倒立的摆在最高点附近近似满足 ${fx("θ'' = 4θ")}。它的特征值是什么？`,o:['2 和 −2','±2i','4','−2（重根）'],why:`${fx('r² = 4')}，${fx('r = ±2')}。有一个正的。`,bk:'照着垂下来的摆写成了纯虚数'},
 {st:'推演',q:`摆在最高点被吹偏了一点点。这个偏离大致怎样变化？`,o:[fx('按 e^{2t} 越来越大'),'来回摆动，幅度不变',fx('按 e^{−2t} 缩回去'),'保持不变'],why:`解里含 ${fx('e^{2t}')} 这一项，再小的偏离都会被它放大。`,bk:'只看到那个负的特征值'},
 {st:'破阵',q:'定常使说把万物放在平衡点上就永远不变。哪句话点破了他？',o:['不稳定的平衡点经不起任何扰动，而扰动永远有','平衡点上导数为零，所以确实永远不变','只要放得足够准，就不会偏','倒立的摆比垂下来的摆更省力'],why:'方程允许它停在那里，世界却不会给它一个毫无扰动的环境。一口气就够了。',bk:'认了“导数为零就是永恒”，没有问偏一点之后会怎样'}],
 done:'那口气很轻。摆锤先是几乎看不出地歪了一线，然后越歪越快，轰然荡了下来，在最低处来回摆着，慢慢停稳。“它现在也不动了，”你说，“可这一回，是它自己愿意停在这里。”定常使看着那只垂下来的摆，没有再把它扶上去。'},
];

export const VIZ = [
 { sl: [-10,10,3], draw(P, v) {const k=v/10;P.set(-.3,5.3,-.5,10);P.axes();for(const c of [.5,1,2])P.fn(x=>c*Math.exp(k*x),c===2?'ink':'line');P.dot(0,2,'gold');
  return LC(`${fx('dy/dx = ky')}，k = ${k.toFixed(1)}。三条线是不同常数 C 对应的解，都是 ${fx('Ceᵏˣ')}。<br>金点是初始条件 y(0) = 2，它从一族解里挑出亮的那一条。${k<0?'k 为负，衰减。':k>0?'k 为正，增长。':'k 为零，不变。'}`, `${fx('dy/dx = ky')}, k = ${k.toFixed(1)}. The three lines are solutions for different constants C, all of the form ${fx('Ceᵏˣ')}.<br>The gold dot is the initial condition y(0) = 2, which picks the bright one out of the family. ${k<0?'k is negative: decay.':k>0?'k is positive: growth.':'k is zero: no change.'}`)} },
 { sl: [0,80,0], draw(P, v) {const y0=v/10;P.set(-.2,3.3,-.5,8.5);P.axes();P.line(-.2,3,3.3,3,'seal');P.fn(x=>x>=0?3+(y0-3)*Math.exp(-2*x):NaN,'ink');P.dot(0,y0,'gold');
  return LC(`${fx("y' + 2y = 6")}，从 y(0) = ${y0.toFixed(1)} 出发。解是 ${fx('3 + ('+(y0-3).toFixed(1)+')e^{−2x}')}。<br>不管从哪里出发，都贴近红线 3。`, `${fx("y' + 2y = 6")}, starting from y(0) = ${y0.toFixed(1)}. The solution is ${fx('3 + ('+(y0-3).toFixed(1)+')e^{−2x}')}.<br>Wherever it starts, it approaches the red line at 3.`)} },
 { sl: [-5,30,1], draw(P, v) {const y0=v/10,f=t=>{if(y0===0)return 0;const c=(2-y0)/y0;return 2/(1+c*Math.exp(-2*t));};P.set(-.2,4.3,-1,3.6);P.axes();P.line(-.2,2,4.3,2,'gold');P.fn(t=>{if(t<0)return NaN;const y=f(t);return y<-1||y>3.6||!isFinite(y)?NaN:y;},'ink');P.dot(0,y0,'seal');
  return LC(`${fx("y' = y(2 − y)")}，从 y(0) = ${y0.toFixed(1)} 出发。金线是稳定的平衡点 2，横轴是不稳定的平衡点 0。<br>${y0>0?'只要起点在 0 以上，最后都贴近 2。':y0<0?'起点在 0 以下，解被 0 推开，一路往下。':'正好放在 0 上，它不动；但偏一丝就走了。'}`, `${fx("y' = y(2 − y)")}, starting from y(0) = ${y0.toFixed(1)}. The gold line is the stable equilibrium 2; the horizontal axis is the unstable equilibrium 0.<br>${y0>0?'As long as it starts above 0 it ends up near 2.':y0<0?'Starting below 0, the solution is pushed away from 0 and keeps falling.':'Set exactly on 0 it does not move; the slightest nudge and it is gone.'}`)} },
 { sl: [0,2,1], draw(P, v) {const f=[x=>.5*Math.exp(-.4*x)+.5*Math.exp(-1.2*x),x=>(1+x)*Math.exp(-x),x=>Math.exp(-.3*x)*Math.cos(3*x)][v],n=['两个不同的实根：单调衰减','重根：多乘一个 x','一对复根：一边衰减一边振荡'][v];P.set(-.3,10.3,-1.1,1.4);P.axes();P.fn(x=>x>=0?f(x):NaN,'ink');
  return LC(`特征方程的根的三种情形。现在是：${n}。<br>弦的脾气写在根里：实部管衰减得多快，虚部管振荡得多密。`, `The three cases for the roots of the characteristic equation. Now: ${['two different real roots: steady decay','a repeated root: an extra factor x','a pair of complex roots: oscillating as it decays'][v]}.<br>The temper of the string is written in its roots: the real part sets how fast it decays, the imaginary part how closely it oscillates.`)} },
 { sl: [0,80,20], draw(P, v) {const c=v/10,D=c*c-16,f=t=>{if(D<-1e-9){const w=Math.sqrt(-D)/2;return Math.exp(-c*t/2)*(Math.cos(w*t)+c/(2*w)*Math.sin(w*t));}if(D<1e-9)return (1+2*t)*Math.exp(-2*t);const s=Math.sqrt(D),r1=(-c+s)/2,r2=(-c-s)/2;return (r2*Math.exp(r1*t)-r1*Math.exp(r2*t))/(r2-r1);};P.set(-.2,8.3,-1.1,1.2);P.axes();P.fn(t=>t>=0?f(t):NaN,'ink');
  return LC(`${fx("y'' + cy' + 4y = 0")}，c = ${c.toFixed(1)}，从 1 处松手。${D<-1e-9?'欠阻尼：来回晃着停下。':D<1e-9?'临界阻尼：不晃，回得最快。':'过阻尼：不晃，但回得慢。'}<br>临界值是 c = 4。`, `${fx("y'' + cy' + 4y = 0")}, c = ${c.toFixed(1)}, released from 1. ${D<-1e-9?'Underdamped: it swings as it comes to rest.':D<1e-9?'Critically damped: no swing, the fastest return.':'Overdamped: no swing, but a slow return.'}<br>The critical value is c = 4.`)} },
 { sl: [10,30,15], draw(P, v) {const w=v/10,f=t=>Math.abs(w-2)<1e-9?t*Math.sin(2*t)/4:(Math.cos(w*t)-Math.cos(2*t))/(4-w*w);P.set(-.3,30.3,-8,8);P.axes();P.fn(t=>t>=0?f(t):NaN,'ink');
  return LC(`${fx("y'' + 4y = cos ωt")}，从静止开始，ω = ${w.toFixed(1)}。固有角频率是 2。<br>${Math.abs(w-2)<1e-9?'正踩在拍子上：振幅随时间一直涨。':'没有踩准：振幅有起有落，但有上限。越接近 2，起落越大。'}`, `${fx("y'' + 4y = cos ωt")}, starting from rest, ω = ${w.toFixed(1)}. The natural angular frequency is 2.<br>${Math.abs(w-2)<1e-9?'Right on the beat: the amplitude keeps growing with time.':'Off the beat: the amplitude rises and falls but is bounded. The closer to 2, the larger the swings.'}`)} },
 { sl: [-30,30,-20], draw(P, v) {const a=v/10;P.set(-.2,3.3,-.5,6);P.axes();P.fn(t=>t>=0?3*Math.exp(a*t):NaN,'ink');P.dot(0,3,'gold');
  return LC(`岸上：${fx('y = 3e^{'+a.toFixed(1)+'t}')}。湖里：${fx('Y = 3/(s '+(a<0?'+ '+(-a).toFixed(1):'− '+a.toFixed(1))+')')}。<br>岸上的指数增长率，就是湖里分母为零的那个 s。它在零的左边，解就衰减；在右边，解就增长。`, `On the shore: ${fx('y = 3e^{'+a.toFixed(1)+'t}')}. In the lake: ${fx('Y = 3/(s '+(a<0?'+ '+(-a).toFixed(1):'− '+a.toFixed(1))+')')}.<br>The exponential rate on the shore is the s at which the denominator in the lake is zero. If it lies to the left of zero the solution decays; to the right, it grows.`)} },
 { sl: [-10,10,-2], draw(P, v) {const a=v/10;P.set(-3.4,3.4,-2.6,2.6,1);P.axes();curve(P,t=>{const r=2.4*Math.exp(a*t);return [r*Math.cos(2*t),r*Math.sin(2*t)];},0,a>0?Math.min(8,Math.log(3.2/2.4)/a+4):8,'ink',240);P.dot(2.4,0,'gold');P.dot(0,0,'seal');
  return LC(`特征值 ${fx(a.toFixed(1)+' ± 2i')}。从金点出发的解在相平面上的轨迹。<br>${a<0?'实部为负：螺旋着旋进原点。':a>0?'实部为正：螺旋着旋出去。':'实部为零：绕着原点转闭合的圈。'}`, `Eigenvalues ${fx(a.toFixed(1)+' ± 2i')}. The path in the phase plane of the solution starting at the gold dot.<br>${a<0?'Negative real part: it spirals in to the origin.':a>0?'Positive real part: it spirals outward.':'Zero real part: it circles the origin in a closed loop.'}`)} },
 { sl: [0,30,0], draw(P, v) {const t=v/10,e=.01;P.set(-.2,3.3,-.2,4.2);P.axes();P.fn(t=>t>=0?Math.min(4.2,e*Math.cosh(2*t)):NaN,'seal');P.fn(t=>t>=0?e*Math.cos(2*t)+.02:NaN,'ink');P.dot(t,Math.min(4.2,e*Math.cosh(2*t)),'seal');
  return LC(`两只摆都被吹偏了 0.01。亮线是垂下来的摆，偏离只是来回晃。红线是倒立的摆，偏离按 ${fx('e^{2t}')} 放大。<br>t = ${t.toFixed(1)}：倒立的摆已经偏了 ${(e*Math.cosh(2*t)).toFixed(3)}，是原来的 ${Math.cosh(2*t).toFixed(0)} 倍。`, `Both pendulums are blown off by 0.01. The bright line is the hanging pendulum, whose deviation only swings back and forth. The red line is the inverted pendulum, whose deviation grows like ${fx('e^{2t}')}.<br>t = ${t.toFixed(1)}: the inverted pendulum is already off by ${(e*Math.cosh(2*t)).toFixed(3)}, ${Math.cosh(2*t).toFixed(0)} times what it was.`)} },
];
