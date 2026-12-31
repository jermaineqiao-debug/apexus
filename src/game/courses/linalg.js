// 大学 · 线性代数（Linear Algebra）· 万象天守（日式）。每题第一个选项为正确答案，显示时打乱。
import { fx } from '../levels.js';
import { arrow } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'linalg', course: 'Linear Algebra 线性代数', law: '数', chapter: '数之卷 · 空间的边界', title: '万象天守', region: '扶桑 · 万象天守', zone: '布阵坪', hall: '万象阁',
  crystal: '数学晶核', fail: '定义域崩溃', exec: '收阵，看看世界的变化', book: '阵谱', ranks: ['求知者', '列阵弟子', '布阵弟子', '执阵者', '万象阵主'],
  blurb: '万象天守里不练单剑，练剑阵。一支箭是一柄剑的去向，一个方阵是把所有的箭一起挪动的手法：拉长、旋转、压扁。熵蚀教团的降维使登上天守，他只有一招，把整片空间压成一条线，压过之后再也分不出谁是谁。',
  ending: { h: '空间的边界', p: '你学会了解成组的方程，认清了哪些箭是多余的，看懂了一个方阵对空间做了什么。降维使把万象压成一条线，你指出他那一招的行列式是零：压过去的东西回不来，但只要方阵是满秩的，每一步都能原样退回。万象阁的千面铜镜重新照出了各不相同的影子。', next: '数之法则的几卷到这里都讲完了：形、变化、无穷、空间、流转和骨架。' },
  // 建筑：日式天守。天地是山里的春天：残雪退尽，落花铺地，山上返青，花树
  theme: { arch: 'tenshu', realm: 'peak', prop: 'cube', exposure: 1,
    env: { snow: 0.42, snowC: [0.86, 0.66, 0.72], drift: [1.75, 1.3, 1.45], driftOp: 0.5, roofSnow: false, part: 'petal', rock: [0.84, 0.82, 0.8], cover: [0.3, 0.46, 0.24], coverK: 0.22, msat: 0.7, tree: 'blossom', tint: [1.02, 1, 1] } },
};

const M2 = (a, b, c, d) => fx(`[${a} ${b}; ${c} ${d}]`);
export const LEVELS = [
{art:'消元',unit:'一 · 线性方程组与高斯消元',place:'万象天守 · 对账房',
 story:'对账房里两本账对不上：两样货的总数知道，总价也知道，单独的数却没人记。教习说：“两条式子叠在一起，用一条去消另一条里的一个未知数。一次消一个，剩下的自己就露出来了。”',
 scroll:`<p><strong>高斯消元</strong>：用行变换把方程组化成阶梯形，再从下往上回代。</p><ul><li>三种行变换：交换两行、一行乘非零常数、一行加上另一行的倍数。它们不改变解。</li><li>结局只有三种：恰好一个解、无穷多个解、没有解。</li><li>化出 ${fx('0 = 非零数')} 这样的一行，就是无解。</li></ul>`,
 qs:[
 {st:'观测',q:`方程组 ${fx('x + y = 5')}，${fx('x − y = 1')} 的解是什么？`,o:['x = 3，y = 2','x = 2，y = 3','x = 5，y = 1','x = 4，y = 1'],why:'两式相加得 2x = 6，x = 3；代回得 y = 2。',bk:'把两个未知数的值填反了'},
 {st:'建模',q:'下面哪一种操作会改变方程组的解？',o:['把某一行乘以 0','交换两行','把一行乘以 3','把一行加上另一行的 2 倍'],why:'乘以 0 把那一行的信息抹掉了。允许的是乘非零常数。',bk:'以为任何对行的操作都不要紧'},
 {st:'推演',q:`方程组 ${fx('x + y = 2')}，${fx('2x + 2y = 5')} 有几个解？`,o:['没有解','恰好一个','无穷多个','两个'],why:'第二行减去第一行的 2 倍，得到 0 = 1，矛盾。两条直线平行。',bk:'看到两个方程两个未知数，就认定有唯一解'}],
 done:'你消掉一个未知数，另一个自己露了出来。两本账对上了。'},

{art:'张成',unit:'二 · 向量与线性组合',place:'万象天守 · 引线坪',
 story:'引线坪上钉着两根桩，各牵出一根线。弟子们只许沿这两个方向走，问能不能走到坪上任意一处。教习说：“两个方向不重合，就够走遍整片平地。重合了，你就只在一条线上打转。”',
 scroll:`<p><strong>线性组合</strong>：把几个向量各乘一个数再相加。所有可能的组合叫它们的<strong>张成</strong>。</p><ul><li>平面上两个不共线的向量，张成整个平面。</li><li>共线的两个向量，只张成一条直线。</li><li>问“b 在不在张成里”，就是问方程组有没有解。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('2·(1, 2) + 3·(0, 1)')} 等于什么？`,o:['(2, 7)','(2, 5)','(1, 3)','(5, 7)'],why:'(2, 4) + (0, 3) = (2, 7)。先各自乘，再逐个分量相加。',bk:'忘了把第一个向量的第二个分量也乘 2'},
 {st:'建模',q:`${fx('(1, 2)')} 和 ${fx('(2, 4)')} 张成的是什么？`,o:['一条过原点的直线','整个平面','只有原点','两条直线'],why:'(2, 4) 是 (1, 2) 的 2 倍，两者共线，怎么组合都出不了这条线。',bk:'数了数有两个向量，就以为能张成平面'},
 {st:'推演',q:`${fx('(3, 5)')} 能不能写成 ${fx('(1, 1)')} 和 ${fx('(1, −1)')} 的线性组合？`,o:['能：4·(1, 1) + (−1)·(1, −1)','能：3·(1, 1) + 5·(1, −1)','不能','能：1·(1, 1) + 2·(1, −1)'],why:`设 ${fx('a + b = 3')}，${fx('a − b = 5')}，解得 a = 4，b = −1。`,bk:'把目标的分量直接当成了系数'}],
 done:'你沿两个方向各走几步，正好站到教习指的那一处。'},

{art:'独立',unit:'二 · 线性无关、基与维数',place:'万象天守 · 点将台',
 story:'点将台上站着三员将，各守一个方向。教习撤下一员，阵势一点没变。“他守的方向，另外两位合起来早就守住了，”教习说，“多一个人不等于多一分力。留下的要个个不可替代。”',
 scroll:`<p>一组向量<strong>线性无关</strong>：谁也不能由其他几个组合出来。</p><ul><li><strong>基</strong>：线性无关、又能张成整个空间的一组向量。</li><li><strong>维数</strong>：基里向量的个数。平面是 2，空间是 3。</li><li>n 维空间里，多于 n 个向量一定线性相关。</li></ul>`,
 qs:[
 {st:'观测',q:`${fx('(1, 0)')}、${fx('(0, 1)')}、${fx('(1, 1)')} 这三个向量线性无关吗？`,o:['相关：第三个是前两个之和','无关','无法判断','相关：它们都不是零向量'],why:'(1, 1) = (1, 0) + (0, 1)。平面只有 2 维，3 个向量必定相关。',bk:'以为互不相同就是无关'},
 {st:'建模',q:'下面哪一组是平面的一组基？',o:['(1, 1) 和 (1, −1)','(1, 2) 和 (2, 4)','(1, 0)、(0, 1) 和 (1, 1)','只有 (1, 0)'],why:'两个不共线的向量：既无关，又张成平面。第二组共线，第三组多了一个，第四组不够。',bk:'只数个数，不看是否共线'},
 {st:'推演',q:'三维空间里有 4 个向量。它们一定怎样？',o:['线性相关','线性无关','张成整个空间','互相垂直'],why:'三维空间最多容得下 3 个无关的向量。第 4 个一定能由别的组合出来。',bk:'以为向量越多越“无关”'}],
 done:'你点出多余的那一员。台上少了一个人，阵势分毫未减。'},

{art:'变换',unit:'三 · 矩阵与线性变换',place:'万象天守 · 转镜廊',
 story:'转镜廊里的铜镜能把照进去的东西转一个角，或者拉长一倍。连着照两面镜子，先照哪面，出来的样子不同。教习说：“方阵就是这面镜子。想知道它做了什么，只要看它把两根基准的箭送到了哪里。”',
 scroll:`<p>矩阵是一个<strong>线性变换</strong>。它的每一列，是对应的基向量被送到的地方。</p><ul><li>矩阵乘向量：用向量的分量去组合矩阵的各列。</li><li>矩阵相乘是变换的复合：${fx('AB')} 是先做 B，再做 A。</li><li>一般来说 ${fx('AB ≠ BA')}，次序不能随便换。</li></ul>`,
 qs:[
 {st:'观测',q:`${M2(2,0,0,3)} 乘上向量 ${fx('(1, 1)')} 得到什么？`,o:['(2, 3)','(3, 2)','(5, 5)','(2, 0)'],why:'横向拉长 2 倍，纵向拉长 3 倍：(2×1, 3×1)。',bk:'把两行用反了'},
 {st:'建模',q:`把平面逆时针转 90° 的方阵是哪一个？`,o:[M2(0,-1,1,0),M2(0,1,-1,0),M2(1,0,0,-1),M2(-1,0,0,-1)],why:'看两根基准箭去了哪里：(1, 0) 转到 (0, 1)，是第一列；(0, 1) 转到 (−1, 0)，是第二列。',bk:'把顺时针和逆时针弄反'},
 {st:'推演',q:`${fx('AB')} 作用在一个向量上，是先做哪一个？`,o:['先做 B，再做 A','先做 A，再做 B','同时做','次序无所谓'],why:`${fx('(AB)x = A(Bx)')}：向量先碰到紧挨着它的 B。`,bk:'照着从左到右的阅读顺序去理解'}],
 done:'你先照哪面、后照哪面，说得清清楚楚。镜里出来的箭，正是你报的那一支。'},

{art:'行列',unit:'四 · 行列式',place:'万象天守 · 量地坪',
 story:'量地坪上画着一块一步见方的地。每面铜镜照过之后，这块地都变了样。教习不问它变成了什么形状，只问：“变大了几倍？”',
 scroll:`<p><strong>行列式</strong>是变换把面积（三维里是体积）放大的倍数。</p><ul><li>二阶：${fx('det [a b; c d] = ad − bc')}。</li><li>为负，表示图形被翻了个面。</li><li>为零，表示整片平面被压到了一条线或一个点上。这时变换不可逆。</li><li>${fx('det(AB) = det A · det B')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${M2(3,1,2,4)} 的行列式是多少？`,o:['10','14','12','5'],why:`${fx('3 × 4 − 1 × 2 = 10')}。一步见方的地被它照过，变成 10 倍大。`,bk:'把两项相加了'},
 {st:'建模',q:`${M2(1,2,2,4)} 的行列式是 0。这面镜子对平面做了什么？`,o:['把整个平面压到了一条直线上','把面积放大了 4 倍','把平面转了一个角','什么也没做'],why:'两列 (1, 2) 和 (2, 4) 共线，所有的箭照过之后都落在这一条线上，面积成了零。',bk:'把行列式为零当成“没有变化”'},
 {st:'推演',q:`${fx('det A = 2')}，${fx('det B = 3')}。${fx('det(AB)')} 是多少？`,o:['6','5','1','8'],why:'先放大 3 倍，再放大 2 倍，一共 6 倍。',bk:'把两个倍数相加'}],
 done:'你不看形状，只报倍数。量地的弟子拿绳子一量，分毫不差。'},

{art:'逆阵',unit:'四 · 逆矩阵',place:'万象天守 · 回镜室',
 story:'回镜室里每面镜子对面都该有一面回镜，照过去再照回来，东西恢复原样。有几面镜子的对面空着。教习说：“不是没来得及造。那几面根本造不出回镜。”',
 scroll:`<p>${fx('A⁻¹')} 是把 A 做的事原样退回去的变换：${fx('AA⁻¹ = A⁻¹A = I')}。</p><ul><li>二阶：${fx('[a b; c d]⁻¹ = (1/(ad−bc)) · [d −b; −c a]')}。</li><li>行列式为零的矩阵<strong>没有逆</strong>：压扁了的东西分不回来。</li><li>解 ${fx('Ax = b')}：有逆时 ${fx('x = A⁻¹b')}。</li></ul>`,
 qs:[
 {st:'观测',q:`${M2(2,0,0,4)} 的逆矩阵是什么？`,o:[M2('1/2',0,0,'1/4'),M2(4,0,0,2),M2(-2,0,0,-4),M2(2,0,0,4)],why:'它把横向拉长 2 倍、纵向拉长 4 倍。退回去就是横向缩成一半、纵向缩成四分之一。',bk:'把两个数对调当成了求逆'},
 {st:'建模',q:'什么样的方阵没有逆？',o:['行列式为零的','行列式为负的','不对称的','含有零元素的'],why:'行列式为零意味着空间被压扁，不同的箭落到了同一处，没法分辨各自从哪里来。',bk:'以为有零元素或者行列式为负就不可逆'},
 {st:'推演',q:`${M2(1,2,3,4)} 的逆矩阵是什么？`,o:[M2(-2,1,'3/2','−1/2'),M2(4,-2,-3,1),M2(-2,'3/2',1,'−1/2'),M2(1,'1/2','1/3','1/4')],why:`行列式是 ${fx('1×4 − 2×3 = −2')}。把对角线对调、另外两个变号，再除以 −2。`,bk:'忘了除以行列式'}],
 done:'你替空着的几面镜子验了行列式：都是零。教习说，那就不必造了。'},

{art:'零空',unit:'五 · 秩与零空间',place:'万象天守 · 失物库',
 story:'失物库里登记着被铜镜“照没了”的东西：它们照过之后都落在原点，谁也认不出原来是什么。教习说：“一面镜子留下几个方向，丢掉几个方向，两个数加起来，正好是原来的维数。”',
 scroll:`<p><strong>秩</strong>：变换之后还剩几个独立的方向（列空间的维数）。<strong>零空间</strong>：被变换送到零向量的那些向量。</p><ul><li><strong>秩–零化度定理</strong>：秩 + 零空间的维数 = 列数。</li><li>满秩的方阵零空间只有零向量，它可逆。</li><li>${fx('Ax = b')} 有解，当且仅当 b 落在 A 的列空间里。</li></ul>`,
 qs:[
 {st:'观测',q:`${M2(1,2,2,4)} 的秩是多少？`,o:['1','2','0','4'],why:'第二列是第一列的 2 倍，只剩一个独立的方向。',bk:'数了数有两列，就说秩是 2'},
 {st:'建模',q:'一个 3 × 5 的矩阵秩为 3。它的零空间是几维？',o:['2','3','5','0'],why:'秩 + 零空间的维数 = 列数：3 + 2 = 5。',bk:'用行数去减，而不是用列数'},
 {st:'推演',q:`下面哪个向量在 ${M2(1,2,2,4)} 的零空间里？`,o:['(2, −1)','(1, 2)','(1, 1)','(2, 4)'],why:'第一行：1×2 + 2×(−1) = 0；第二行：2×2 + 4×(−1) = 0。它被送到了零向量。',bk:'把列空间里的向量当成了零空间里的'}],
 done:'你在失物库的册子上补了一行：这面镜子留下一个方向，丢掉一个方向。两个数加起来是二。'},

{art:'本征',unit:'六 · 特征值与特征向量',place:'万象天守 · 定向针',
 story:'转镜廊尽头有一面大镜。绝大多数箭照过之后都改了方向，只有那么几支，照过之后还指着原来的方向，只是长了或者短了。教习说：“找到这几支，你就看穿了这面镜子。”',
 scroll:`<p><strong>特征向量</strong>：被变换之后方向不变的非零向量，${fx('Av = λv')}。倍数 λ 是<strong>特征值</strong>。</p><ul><li>求特征值：解 ${fx('det(A − λI) = 0')}。</li><li>特征值之和等于对角线之和（迹），特征值之积等于行列式。</li><li>特征向量够凑成一组基时，矩阵可以对角化。</li></ul>`,
 qs:[
 {st:'观测',q:`${M2(2,0,0,3)} 的特征值是什么？`,o:['2 和 3','0 和 5','6','2 和 0'],why:'对角矩阵把横轴方向拉长 2 倍、纵轴方向拉长 3 倍。这两个方向都没有改变。',bk:'把迹或行列式当成了特征值'},
 {st:'建模',q:`${M2(4,1,2,3)} 的特征值是什么？`,o:['2 和 5','3 和 4','1 和 6','7 和 10'],why:`${fx('(4 − λ)(3 − λ) − 2 = λ² − 7λ + 10 = (λ − 2)(λ − 5)')}。验算：和是 7（迹），积是 10（行列式）。`,bk:'直接把对角线上的数当成了特征值'},
 {st:'推演',q:`对同一个矩阵，哪个向量是特征值 5 对应的特征向量？`,o:['(1, 1)','(1, −2)','(1, 0)','(2, 1)'],why:'代进去：(4×1 + 1×1, 2×1 + 3×1) = (5, 5) = 5·(1, 1)。方向没变，长了 5 倍。',bk:'没有把向量代回去验算'}],
 done:'你在大镜前摆了两支箭，照过之后它们还指着原处。教习说，这面镜子你看穿了。'},

{art:'满秩',unit:'综合 · 可逆与降维',place:'万象天守 · 万象阁前',
 story:'降维使站在万象阁前，掌中托着一面无光的镜子。千百支箭照进去，出来的全躺在同一条线上，再也分不出哪支是哪支。“差别是烦恼的根，”他说，“把万象压成一线，就没有高下，没有远近，也没有争。”教习把一面回镜的镜框递给你，里面是空的。',
 scroll:`<p>下面几件事说的是同一回事，对一个 n 阶方阵要么全成立，要么全不成立：</p><ul><li>行列式不为零。</li><li>秩是 n（满秩），各列线性无关。</li><li>零空间只有零向量。</li><li>可逆：${fx('Ax = b')} 对每个 b 都恰好有一个解。</li><li>0 不是它的特征值。</li></ul>`,
 qs:[
 {st:'观测',q:`降维使的镜子是 ${M2(1,2,2,4)}。它的行列式是多少？`,o:['0','8','6','−6'],why:`${fx('1 × 4 − 2 × 2 = 0')}。`,bk:'算成了两项之和'},
 {st:'建模',q:`两支不同的箭 ${fx('(2, 0)')} 和 ${fx('(0, 1)')} 照进这面镜子，出来各是什么？`,o:['都是 (2, 4)','(2, 4) 和 (1, 2)','(2, 0) 和 (0, 4)','都是 (0, 0)'],why:'(1×2 + 2×0, 2×2 + 4×0) = (2, 4)；(1×0 + 2×1, 2×0 + 4×1) = (2, 4)。两支不同的箭落到了同一处。',bk:'没有真的去乘，凭感觉猜'},
 {st:'推演',q:'既然两支不同的箭照出来一模一样，能不能造一面回镜把它们各自还原？',o:['不能，回镜分不清该还原成哪一支','能，只要把镜子里的数取倒数','能，把矩阵转置就行','能，再照一次同一面镜子'],why:'逆变换要给每个结果指定唯一的来处。这里一个结果有不止一个来处，所以逆不存在。',bk:'以为任何变换都能倒回去'},
 {st:'破阵',q:'你要换一面镜子，让万象照过之后仍然分得清，并且随时能原样退回。应该选哪一面？',o:[M2(2,1,1,1),M2(2,4,1,2),M2(0,0,0,0),M2(3,3,3,3)],why:`${fx('2×1 − 1×1 = 1 ≠ 0')}，满秩、可逆。其余三面的行列式都是零，照过去就回不来。`,bk:'又选了一面行列式为零的镜子'}],
 done:'你把那面行列式为一的镜子嵌进空镜框。千百支箭照进去，各自换了位置，却仍是千百支，一支不多一支不少，再照回镜，原样归位。降维使看着镜中各不相同的影子：“压不扁的东西……原来是因为它们本来就不一样。”'},
];

const xf = (P, a, b, c, d) => { for (let i = -2; i <= 2; i++) { P.line(a * i + b * -2, c * i + d * -2, a * i + b * 2, c * i + d * 2, 'line'); P.line(a * -2 + b * i, c * -2 + d * i, a * 2 + b * i, c * 2 + d * i, 'line'); } arrow(P, 0, 0, a, c, 'seal'); arrow(P, 0, 0, b, d, 'gold'); };
export const VIZ = [
 { sl: [-30,60,10], draw(P, v) {const k=v/10;P.set(-1,6,-2,6,1);P.axes();P.fn(x=>5-x,'ink');P.fn(x=>(x-1)*k,'seal');const x=(5+k)/(1+k),ok=Math.abs(1+k)>.05;if(ok)P.dot(x,5-x,'gold');
  return LC(`亮线是 ${fx('x + y = 5')}，红线过点 (1, 0)、斜率 ${k.toFixed(1)}。<br>${ok?`两条线交在 (${x.toFixed(2)}, ${(5-x).toFixed(2)})：恰好一个解。`:'两条线平行：没有解。'}斜率为 1 时就是 ${fx('x − y = 1')}，交在 (3, 2)。`, `The bright line is ${fx('x + y = 5')}; the red line passes through (1, 0) with slope ${k.toFixed(1)}.<br>${ok?`The lines cross at (${x.toFixed(2)}, ${(5-x).toFixed(2)}): exactly one solution.`:'The lines are parallel: no solution.'} With slope 1 it is ${fx('x − y = 1')}, crossing at (3, 2).`)} },
 { sl: [-30,30,20], draw(P, v) {const a=v/10,b=3-a,x=a+b*0,y=2*a+b;P.set(-4,7,-7,10,1);P.axes();arrow(P,0,0,a,2*a,'seal');arrow(P,a,2*a,0,b,'gold');P.dot(a,2*a+b,'ink');
  return LC(`红箭是 ${a.toFixed(1)}·(1, 2)，金箭是 ${b.toFixed(1)}·(0, 1)，首尾相接走到 (${a.toFixed(1)}, ${(2*a+b).toFixed(1)})。<br>两个方向不共线，调两个系数就能走到平面上任何一处。`, `The red arrow is ${a.toFixed(1)}·(1, 2) and the gold arrow ${b.toFixed(1)}·(0, 1); head to tail they reach (${a.toFixed(1)}, ${(2*a+b).toFixed(1)}).<br>The two directions are not collinear, so adjusting two coefficients reaches any point of the plane.`)} },
 { sl: [0,180,45], draw(P, v) {const t=v*Math.PI/180,x=2*Math.cos(t),y=2*Math.sin(t),dep=v===0||v===180;P.set(-3.4,3.4,-1,3,1);P.axes();arrow(P,0,0,2,0,'seal');arrow(P,0,0,x,y,'gold');
  return LC(`红箭固定，金箭转到 ${v}°。两支箭撑开的面积 = ${Math.abs(4*Math.sin(t)).toFixed(2)}。<br>${dep?'两箭共线：线性相关，只张成一条直线。':'两箭不共线：线性无关，是平面的一组基。'}`, `The red arrow is fixed; the gold arrow has turned to ${v}°. Area spanned by the two arrows = ${Math.abs(4*Math.sin(t)).toFixed(2)}.<br>${dep?'The arrows are collinear: linearly dependent, spanning only a line.':'The arrows are not collinear: linearly independent, a basis of the plane.'}`)} },
 { sl: [0,360,90], draw(P, v) {const t=v*Math.PI/180,c=Math.cos(t),s=Math.sin(t);P.set(-3.4,3.4,-3,3,1);xf(P,c,-s,s,c);
  return LC(`把平面逆时针转 ${v}°。红箭是 (1, 0) 的去处 (${c.toFixed(2)}, ${s.toFixed(2)})，金箭是 (0, 1) 的去处 (${(-s).toFixed(2)}, ${c.toFixed(2)})。<br>这两支箭排成两列，就是这个变换的矩阵。`, `Turn the plane ${v}° anticlockwise. The red arrow is where (1, 0) goes, (${c.toFixed(2)}, ${s.toFixed(2)}); the gold arrow is where (0, 1) goes, (${(-s).toFixed(2)}, ${c.toFixed(2)}).<br>Those two arrows, set side by side as columns, are the matrix of the transformation.`)} },
 { sl: [-20,30,10], draw(P, v) {const k=v/10;P.set(-5,5,-4,4,1);xf(P,2,k,0,1);
  return LC(`矩阵 ${fx('[2 '+k.toFixed(1)+'; 0 1]')}：网格被横向拉长 2 倍，又被推斜。<br>行列式 = 2 × 1 − ${k.toFixed(1)} × 0 = 2。不管推得多斜，每一格的面积都是原来的 2 倍。`, `Matrix ${fx('[2 '+k.toFixed(1)+'; 0 1]')}: the grid is stretched by 2 across and sheared.<br>Determinant = 2 × 1 − ${k.toFixed(1)} × 0 = 2. However far it is sheared, every cell has twice its original area.`)} },
 { sl: [0,40,20], draw(P, v) {const d=v/10,det=1*d-2*2;P.set(-5,5,-5,7,1);xf(P,1,2,2,d);
  return LC(`矩阵 ${fx('[1 2; 2 '+d.toFixed(1)+']')}，行列式 = ${det.toFixed(1)}。<br>${Math.abs(det)<.05?'两支箭共线，整张网格被压成一条线：没有逆。':'两支箭不共线，网格只是变了形：有逆，能原样退回。'}右下角调到 4 时行列式为零。`, `Matrix ${fx('[1 2; 2 '+d.toFixed(1)+']')}, determinant = ${det.toFixed(1)}.<br>${Math.abs(det)<.05?'The two arrows are collinear and the whole grid is pressed into a line: no inverse.':'The two arrows are not collinear and the grid is only reshaped: it has an inverse and can be returned exactly.'} With 4 in the lower right the determinant is zero.`)} },
 { sl: [-30,30,20], draw(P, v) {const x=v/10,y=-x/2,ox=x+2*y,oy=2*x+4*y;P.set(-4,4,-3.4,3.4,1);P.axes();P.line(-4,2,4,-2,'gold');P.line(-1.6,-3.2,1.6,3.2,'line');arrow(P,0,0,x||.001,y,'seal');
  return LC(`镜子 ${fx('[1 2; 2 4]')}。金线上的箭都被它送到零向量：这条线就是零空间。暗线是它的列空间。<br>红箭 (${x.toFixed(1)}, ${y.toFixed(2)}) 在金线上，照过去得 (${ox.toFixed(1)}, ${oy.toFixed(1)})。留下一个方向，丢掉一个方向。`, `Mirror ${fx('[1 2; 2 4]')}. It sends every arrow on the gold line to the zero vector: that line is the null space. The dim line is its column space.<br>The red arrow (${x.toFixed(1)}, ${y.toFixed(2)}) lies on the gold line and comes out as (${ox.toFixed(1)}, ${oy.toFixed(1)}). One direction kept, one direction lost.`)} },
 { sl: [0,360,45], draw(P, v) {const t=v*Math.PI/180,x=Math.cos(t),y=Math.sin(t),ax=4*x+y,ay=2*x+3*y,cr=x*ay-y*ax;P.set(-6,6,-5.2,5.2,1);P.axes();arrow(P,0,0,ax,ay,'seal');arrow(P,0,0,1.6*x,1.6*y,'gold');
  return LC(`镜子 ${fx('[4 1; 2 3]')}。金箭是照之前的方向（${v}°），红箭是照之后的。<br>${Math.abs(cr)<.09?'两支箭同在一条线上：这是特征向量的方向，倍数是 '+Math.hypot(ax,ay).toFixed(1)+'。':'方向被改了。转到 45° 或约 117° 时，两箭会重合成一条线。'}`, `Mirror ${fx('[4 1; 2 3]')}. The gold arrow is the direction before (${v}°); the red arrow is after.<br>${Math.abs(cr)<.09?'The two arrows lie on one line: this is an eigenvector direction, with factor '+Math.hypot(ax,ay).toFixed(1)+'.':'The direction has changed. At 45° or about 117° the two arrows fall on one line.'}`)} },
 { sl: [0,40,0], draw(P, v) {const d=v/10,det=d-4;P.set(-5,5,-5,7,1);xf(P,1,2,2,d);P.dot(2,2*2,'ink',1);
  return LC(`降维使的镜子是右下角为 4 的那一面。现在右下角是 ${d.toFixed(1)}，行列式 = ${det.toFixed(1)}。<br>${Math.abs(det)<.05?'行列式为零：万象被压成一线，回不来。':'行列式不为零：照过去仍然分得清，回镜造得出来。'}`, `The Envoy’s mirror is the one with 4 in the lower right. Now the lower right is ${d.toFixed(1)} and the determinant = ${det.toFixed(1)}.<br>${Math.abs(det)<.05?'Determinant zero: the myriad forms are pressed into one line and cannot come back.':'Determinant not zero: they can still be told apart afterwards, and a return mirror can be made.'}`)} },
];
