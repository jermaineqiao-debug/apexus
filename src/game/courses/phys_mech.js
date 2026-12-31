// AP Physics C: Mechanics · 第二章（上）：天工神殿（古希腊）。每题第一个选项为正确答案，显示时打乱。取 g = 10 m/s²。
import { fx } from '../levels.js';
import { arrow } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'phys-mech', course: 'AP Physics C: Mechanics', law: '力', chapter: '第二章（上）· 力的边界', title: '天工神殿', region: '爱琴 · 天工神殿', zone: '百炼坪', hall: '天工殿',
  crystal: '力学晶核', fail: '能量失衡', exec: '收势，看看世界的变化', book: '工谱', ranks: ['求知者', '学徒', '匠师', '执衡者', '天工宗匠'],
  blurb: '剑阁算得出水流多快，却推不动一滴水。推得动的力量在爱琴海边：天工神殿的匠人不问“变得多快”，只问“是什么在推”。熵蚀教团的静衡使正在堡外布阵，要让每一处的合力永远为零，万物从此不再加速。',
  ending: { h: '力的边界', p: '你量过速度，称过力，数过能量和动量，最后在静衡使的阵里指出：绕圈的东西，合力不可能为零。百炼坪上的九座碑都亮了。', next: '力之法则还有一处道场：西陆的雷音尖塔。那里管的不是看得见的推拉，是看不见的场。' },
  // 建筑：古希腊的神殿。天地是爱琴海边：浅色石灰岩、橄榄绿的山、海、晴天；原有的四根引雷柱保留
  theme: { arch: 'greek', realm: 'desert', prop: 'armillary', exposure: 1,
    env: { snow: 0.4, snowC: [0.46, 0.5, 0.28], drift: null, part: 'none', rock: [1.06, 1.0, 0.92], msat: 0.6, cover: [0.42, 0.5, 0.28], coverK: 0.12, cloud: null, sea: -96, fog: [0.98, 1.03, 1.08, 1.0], sun: [1, 0.98, 0.92, 1.05], tint: [1.02, 1, 0.98], tree: 'pine' } },
};

export const LEVELS = [
{art:'追影',unit:'单元一 · 运动学',place:'天工神殿 · 滑轨廊',
 story:'滑轨廊里一只铁丸来回跑，墙上只刻着它每一刻的位置。老匠人说：“位置是账本。速度是账本翻得多快，加速度是翻页的手在加劲还是在收劲。剑阁教过你怎么看。”',
 scroll:`<p>位置 ${fx('x(t)')} 求导得速度，再求导得加速度；反过来就是积分。</p><ul><li>${fx('v = dx/dt')}，${fx('a = dv/dt')}。</li><li>速度为零的时刻，物体瞬间静止，常常正在掉头。</li><li>位移是 ${fx('v–t')} 图线下的面积（带正负）。</li></ul>`,
 qs:[
 {st:'观测',q:`铁丸的位置是 ${fx('x(t) = t³ − 6t')}（米，秒）。${fx('t = 2')} 秒时它的速度是多少？`,o:['6 m/s','−4 m/s','12 m/s','2 m/s'],why:`${fx('v = 3t² − 6')}，代入 t = 2 得 6。`,bk:'把位置的值当成了速度'},
 {st:'建模',q:'它的加速度随时间怎样变化？',o:[fx('a = 6t'),fx('a = 3t² − 6'),fx('a = 6'),fx('a = t³')],why:`速度 ${fx('3t² − 6')} 再求一次导。加速度不是常数，匀变速公式在这里不能用。`,bk:'套用了匀加速公式'},
 {st:'推演',q:'铁丸在什么时刻瞬间静止？',o:[fx('t = √2 秒'),fx('t = 2 秒'),fx('t = 0'),fx('t = 6 秒')],why:`令 ${fx('3t² − 6 = 0')}，得 ${fx('t = √2')}。`,bk:'让位置等于零，而不是让速度等于零'}],
 done:'你在滑轨上标出铁丸掉头的那一点。它果然在那里停了一瞬，才折回来。'},

{art:'抛矢',unit:'单元一 · 抛体运动',place:'天工神殿 · 弩台',
 story:'弩台的匠人要把一支矢射过山涧。他只管拉弦，落点要你来报。“横着走和竖着走互不相干，”他说，“分开算，再用时间把它们拴在一起。”',
 scroll:`<p>抛体运动拆成两个互不干扰的方向：</p><ul><li>水平：不受力，匀速，${fx('vₓ = v₀ cos θ')}。</li><li>竖直：只受重力，${fx('v_y = v₀ sin θ − gt')}。</li><li>两个方向共用同一个时间。到最高点时竖直速度为零。</li></ul>`,
 qs:[
 {st:'观测',q:'矢以 20 m/s、仰角 30° 射出。它竖直方向的初速度是多少？',o:['10 m/s','20 m/s','17.3 m/s','5 m/s'],why:`${fx('20 × sin 30° = 10')}。`,bk:'把正弦余弦用反了'},
 {st:'建模',q:'它飞到最高点要多久？',o:['1 秒','2 秒','0.5 秒','10 秒'],why:`最高点竖直速度为零：${fx('10 − 10t = 0')}，t = 1 秒。`,bk:'用了合速度 20 m/s 去除以 g'},
 {st:'推演',q:'落回同一高度时，矢飞出多远？',o:['约 34.6 米','20 米','约 17.3 米','40 米'],why:`全程 2 秒，水平速度 ${fx('20 cos 30° ≈ 17.3')} m/s，射程约 34.6 米。`,bk:'只算了上升那一半的时间'}],
 done:'你报出落点。弩矢越过山涧，钉在对岸的靶心上。'},

{art:'定律',unit:'单元二 · 牛顿运动定律',place:'天工神殿 · 斜面坊',
 story:'斜面坊里到处是斜板、绳子和滑轮。老匠人敲着一块铁：“它不动，是因为没人推；它动得越来越快，是因为有人一直在推。先把每一个力画出来，再谈别的。”',
 scroll:`<p>牛顿第二定律：${fx('ΣF = ma')}。合力决定加速度，不决定速度。</p><ul><li>先画受力图，再沿运动方向列式。</li><li>光滑斜面上，重力沿斜面的分量是 ${fx('mg sin θ')}。</li><li>绳子连着的物体，加速度大小相同。</li></ul>`,
 qs:[
 {st:'观测',q:'2 kg 的铁块受到 6 N 的合力。它的加速度是多少？',o:['3 m/s²','12 m/s²','1/3 m/s²','6 m/s²'],why:`${fx('a = F/m = 6/2 = 3')}。`,bk:'把力和质量乘在了一起'},
 {st:'建模',q:'铁块放在倾角 θ 的光滑斜面上。它沿斜面的加速度是多少？',o:[fx('g sin θ'),fx('g cos θ'),fx('g'),fx('g tan θ')],why:`重力沿斜面的分量是 ${fx('mg sin θ')}，除以质量。它与质量无关。`,bk:'取了垂直斜面的分量'},
 {st:'推演',q:'轻绳跨过定滑轮，两端挂 3 kg 和 1 kg。放手后加速度是多少？',o:['5 m/s²','10 m/s²','2.5 m/s²','20 m/s²'],why:`合外力是 ${fx('(3−1)g = 20')} N，拉动的总质量是 4 kg：${fx('a = 5')}。`,bk:'只用了重的那一块的质量'}],
 done:'你画出的受力图一个力不多，一个力不少。滑轮转了起来，加速度正是你报的数。'},

{art:'蓄势',unit:'单元三 · 功、能量与功率',place:'天工神殿 · 弹机房',
 story:'弹机房里的机括越拉越紧。学徒说力一直在变，没法算做了多少功。老匠人说：“力在变，就一小段一小段地算，再聚起来。能量不会凭空多，也不会凭空少。”',
 scroll:`<p>变力做功：${fx('W = ∫F dx')}，即 ${fx('F–x')} 图线下的面积。</p><ul><li>弹簧：${fx('F = kx')}，储能 ${fx('U = ½kx²')}。</li><li>动能定理：合力做的功等于动能的变化。</li><li>保守力与势能：${fx('F = −dU/dx')}，力指向势能降低的方向。</li></ul>`,
 qs:[
 {st:'观测',q:'力随位置变化时，它做的功怎么读？',o:['F–x 图线下的面积','F–x 图线的斜率','力的最大值乘以位移','力的最大值'],why:`功是力对位移的积分：${fx('W = ∫F dx')}。`,bk:'直接拿最大的力去乘位移'},
 {st:'建模',q:'劲度系数为 k 的弹簧从原长拉开 x。拉力做了多少功？',o:[fx('½kx²'),fx('kx²'),fx('kx'),fx('2kx²')],why:`${fx('∫₀ˣ kx dx = ½kx²')}，是 F–x 图上那个三角形的面积。`,bk:'忘了三角形面积要乘 ½'},
 {st:'推演',q:`势能 ${fx('U(x) = 2x²')}（焦耳）。物体在 ${fx('x = 3')} 米处受的力是多少？`,o:['−12 N','12 N','18 N','−6 N'],why:`${fx('F = −dU/dx = −4x')}，代入得 −12 N，指向平衡位置。`,bk:'漏了负号，力的方向反了'}],
 done:'你报出机括里蓄了多少能。匠人松开扳机，弹丸打出的高度正是你算的那一格。'},

{art:'冲荡',unit:'单元四 · 动量与冲量',place:'天工神殿 · 撞钟台',
 story:'撞钟台上两只铁锤相撞，撞完粘在一起。学徒盯着看：“撞的那一下力有多大，谁也说不清。”老匠人说：“说不清就不说。撞前撞后，总动量没变，这就够了。”',
 scroll:`<p>动量 ${fx('p = mv')}。冲量 ${fx('J = ∫F dt = Δp')}。</p><ul><li>系统不受外力时，总动量守恒。</li><li>完全非弹性碰撞：撞后粘在一起，动量守恒，动能有损失。</li><li>弹性碰撞：动量和动能都守恒。</li></ul>`,
 qs:[
 {st:'观测',q:'一个力作用一段时间，它给物体的冲量等于什么？',o:['物体动量的变化','物体动能的变化','力的最大值','物体的位移'],why:`${fx('J = ∫F dt = Δp')}。动能的变化对应的是功。`,bk:'把冲量和功弄混'},
 {st:'建模',q:'2 kg 的锤以 3 m/s 撞上静止的 1 kg 的锤，撞后粘在一起。共同速度是多少？',o:['2 m/s','3 m/s','1 m/s','1.5 m/s'],why:`动量守恒：${fx('2 × 3 = (2 + 1) v')}，v = 2 m/s。`,bk:'用了动能守恒，这里不成立'},
 {st:'推演',q:'这次碰撞损失了多少动能？',o:['3 J','0 J','9 J','6 J'],why:`撞前 ${fx('½ × 2 × 3² = 9')} J，撞后 ${fx('½ × 3 × 2² = 6')} J，损失 3 J，变成了热和形变。`,bk:'以为动量守恒，动能就一定守恒'}],
 done:'两只锤粘在一起，滑出去的速度和你报的一样。钟被撞响了。'},

{art:'转轮',unit:'单元五 · 力矩与转动',place:'天工神殿 · 水车房',
 story:'水车房的大轮转得慢，小轮转得快。学徒问为什么同样的水推不动大轮。老匠人说：“直着走看质量，转起来看质量摆在哪里。离轴越远，越难转。”',
 scroll:`<p>转动的对应关系：力对应<strong>力矩</strong> ${fx('τ = rF sin θ')}，质量对应<strong>转动惯量</strong> ${fx('I')}。</p><ul><li>${fx('Στ = Iα')}。</li><li>实心圆盘 ${fx('I = ½MR²')}，圆环 ${fx('I = MR²')}。</li><li>纯滚动时，势能分给平动和转动两份动能。</li></ul>`,
 qs:[
 {st:'观测',q:'在离轴 0.5 米处垂直于轮辐施加 10 N 的力。力矩是多少？',o:['5 N·m','20 N·m','10 N·m','0.05 N·m'],why:`${fx('τ = rF = 0.5 × 10 = 5')}。`,bk:'把力除以了力臂'},
 {st:'建模',q:'合力矩与角加速度是什么关系？',o:[fx('Στ = Iα'),fx('Στ = mα'),fx('Στ = Iω'),fx('Στ = ½Iω²')],why:`这是转动版的牛顿第二定律，${fx('I')} 扮演质量的角色。`,bk:'把角动量 Iω 当成了力矩'},
 {st:'推演',q:'实心圆盘从静止沿斜面纯滚动，下降高度 h。到底时质心速度是多少？',o:[fx('√(4gh/3)'),fx('√(2gh)'),fx('√(gh)'),fx('√(10gh/7)')],why:`${fx('mgh = ½mv² + ½(½mR²)(v/R)² = ¾mv²')}，所以 ${fx('v² = 4gh/3')}。比光滑下滑慢，因为一部分能量去转了。`,bk:'忘了转动也要分走能量'}],
 done:'你说大轮的质量都堆在轮缘。匠人把配重往轴心挪了挪，大轮转快了。'},

{art:'角守',unit:'单元六 · 角动量',place:'天工神殿 · 旋台',
 story:'旋台上的匠人张开双臂慢慢转，收拢双臂就转得飞快，没人推他。学徒看呆了。老匠人说：“没有外来的力矩，有一样东西就不会变。”',
 scroll:`<p><strong>角动量</strong> ${fx('L = Iω')}。外力矩为零时，角动量守恒。</p><ul><li>转动惯量变小，角速度就变大，乘积不变。</li><li>转动动能 ${fx('½Iω²')} 在这个过程中会变：收拢手臂的人做了功。</li></ul>`,
 qs:[
 {st:'观测',q:'转动物体的角动量怎么写？',o:[fx('L = Iω'),fx('L = Iα'),fx('L = ½Iω²'),fx('L = mv²')],why:`和 ${fx('p = mv')} 对应：转动惯量乘角速度。`,bk:'把转动动能当成了角动量'},
 {st:'建模',q:'什么条件下，系统的角动量不变？',o:['合外力矩为零','合外力为零','转速不变','没有摩擦'],why:`${fx('Στ = dL/dt')}。力矩为零，L 就不变。合力为零管的是动量。`,bk:'把动量守恒的条件搬了过来'},
 {st:'推演',q:'匠人的转动惯量从 6 kg·m² 收到 2 kg·m²，原来每秒转 2 弧度。现在是多少？',o:['6 rad/s','2 rad/s','2/3 rad/s','12 rad/s'],why:`${fx('6 × 2 = 2 × ω')}，ω = 6。`,bk:'以为没人推，转速就不会变'}],
 done:'你报出他收臂后的转速。旋台上的匠人数了数圈，冲你点了点头。'},

{art:'摆律',unit:'单元七 · 简谐振动',place:'天工神殿 · 簧钟楼',
 story:'簧钟楼靠一只弹簧振子报时。学徒担心振幅小了钟会走快。老匠人笑了：“摆得大摆得小，一个来回用的时间一样。这才配拿来做钟。”',
 scroll:`<p>回复力与位移成正比、方向相反：${fx('F = −kx')}，就是<strong>简谐振动</strong>。</p><ul><li>角频率 ${fx('ω = √(k/m)')}，周期 ${fx('T = 2π√(m/k)')}，与振幅无关。</li><li>${fx('x = A cos(ωt)')}，最大速度 ${fx('ωA')}，出现在平衡位置。</li><li>能量在动能和势能之间来回倒，总量 ${fx('½kA²')} 不变。</li></ul>`,
 qs:[
 {st:'观测',q:'弹簧振子的周期由什么决定？',o:['质量和劲度系数','振幅','振幅和质量','最大速度'],why:`${fx('T = 2π√(m/k)')}，式子里没有振幅。`,bk:'以为摆得越大，周期越长'},
 {st:'建模',q:'劲度系数 100 N/m 的弹簧挂 1 kg 的振子。角频率是多少？',o:['10 rad/s','100 rad/s','0.1 rad/s','1 rad/s'],why:`${fx('ω = √(k/m) = √100 = 10')}。`,bk:'忘了开方'},
 {st:'推演',q:'这只振子的振幅是 0.1 米。它经过平衡位置时速度多大？',o:['1 m/s','10 m/s','0.1 m/s','0 m/s'],why:`最大速度 ${fx('ωA = 10 × 0.1 = 1')}。在平衡位置势能为零，动能最大。`,bk:'以为平衡位置速度为零，那是两端'}],
 done:'你把振幅调小了一半，钟还是一刻不差。学徒终于信了。'},

{art:'引衡',unit:'单元七 · 万有引力与轨道',place:'天工神殿 · 殿外阵心',
 story:'静衡使的阵布在堡外。阵心悬着一只铁丸，绕着阵眼一圈一圈匀速飞。“看，”他说，“它的快慢一点没变。阵里每一处合力都是零，万物从此不必再加速，不必再变。”老匠人把浑天仪转了半圈，看着你。',
 scroll:`<p>万有引力：${fx('F = GMm/r²')}，与距离的平方成反比。</p><ul><li>圆轨道上，引力提供向心力：${fx('GMm/r² = mv²/r')}，所以 ${fx('v = √(GM/r)')}。</li><li>开普勒第三定律：${fx('T² ∝ r³')}。</li><li>匀速圆周运动速率不变，但方向一直在变，加速度指向圆心，合力不为零。</li></ul>`,
 qs:[
 {st:'观测',q:'两个天体的距离变为原来的 2 倍。它们之间的引力变成多少？',o:['原来的 1/4','原来的 1/2','原来的 2 倍','不变'],why:'引力与距离的平方成反比，2 的平方是 4。',bk:'当成了与距离成反比'},
 {st:'建模',q:'卫星绕质量为 M 的天体做圆周运动，轨道半径 r。它的速率是多少？',o:[fx('√(GM/r)'),fx('√(GMr)'),fx('GM/r²'),fx('√(2GM/r)')],why:`引力等于向心力：${fx('GMm/r² = mv²/r')}。${fx('√(2GM/r)')} 是逃逸速度。`,bk:'把轨道速度和逃逸速度弄混'},
 {st:'推演',q:'轨道半径变为原来的 4 倍。周期变成多少？',o:['原来的 8 倍','原来的 4 倍','原来的 2 倍','原来的 16 倍'],why:`${fx('T² ∝ r³')}：4 的立方是 64，开方得 8。`,bk:'以为周期与半径成正比'},
 {st:'破阵',q:'阵心的铁丸匀速绕圈。静衡使说它受的合力为零。这说法哪里不成立？',o:['它的方向一直在变，合力不为零，指向圆心','速率不变，所以合力确实为零','合力沿着运动方向向前','合力指向圆外'],why:`合力为零的物体只能静止或走直线。绕圈需要向心力 ${fx('mv²/r')}，一直指向圆心。`,bk:'把“速率不变”当成了“速度不变”，认了他的话'}],
 done:'你指着那只铁丸：“它在拐弯。”阵眼里的向心力被你一语点破，铁丸沿切线飞了出去。静衡使看着那条直线，很久没有说话。'},
];

export const VIZ = [
 { sl: [0,30,14], draw(P, v) {const t=v/10,x=t=>t*t*t-6*t,m=3*t*t-6;P.set(-.2,3.2,-7,10);P.axes();P.fn(x,'ink');P.line(t-.5,x(t)-.5*m,t+.5,x(t)+.5*m,'seal');P.dot(t,x(t),'gold');
  return LC(`位置 ${fx('x(t) = t³ − 6t')}，红线的斜率就是速度。<br>t = ${t.toFixed(1)} s：x = ${x(t).toFixed(2)} m，v = ${m.toFixed(2)} m/s，a = ${(6*t).toFixed(1)} m/s²。${Math.abs(m)<.4?'快要掉头了。':''}`, `Position ${fx('x(t) = t³ − 6t')}; the slope of the red line is the velocity.<br>t = ${t.toFixed(1)} s: x = ${x(t).toFixed(2)} m, v = ${m.toFixed(2)} m/s, a = ${(6*t).toFixed(1)} m/s². ${Math.abs(m)<.4?'About to turn around.':''}`)} },
 { sl: [10,80,30], draw(P, v) {const a=v*Math.PI/180,vx=20*Math.cos(a),vy=20*Math.sin(a),R=vx*vy/5;P.set(-2,44,-2,22,1);P.axes();P.fn(x=>x>=0&&x<=R?x*Math.tan(a)-5*x*x/(vx*vx):NaN,'ink');P.dot(R,0,'gold');arrow(P,0,0,vx/4,vy/4);
  return LC(`初速 20 m/s，仰角 ${v}°：水平 ${vx.toFixed(1)} m/s，竖直 ${vy.toFixed(1)} m/s。<br>飞行 ${(vy/5).toFixed(2)} s，射程 ${R.toFixed(1)} m。45° 时最远。`, `Launch speed 20 m/s at ${v}°: horizontal ${vx.toFixed(1)} m/s, vertical ${vy.toFixed(1)} m/s.<br>Flight time ${(vy/5).toFixed(2)} s, range ${R.toFixed(1)} m. 45° goes farthest.`)} },
 { sl: [5,85,30], draw(P, v) {const a=v*Math.PI/180,c=Math.cos(a),s=Math.sin(a);P.set(-1,11,-1,8,1);P.line(0,0,10*c,10*s,'ink');P.line(0,0,10*c,0,'line');P.line(10*c,0,10*c,10*s,'line');const x=5*c,y=5*s;P.dot(x,y,'gold');arrow(P,x,y,0,-3,'mute');arrow(P,x,y,-3*s*c,-3*s*s,'seal');
  return LC(`斜面倾角 ${v}°。暗箭头是重力，红箭头是它沿斜面的分量。<br>沿斜面的加速度 ${fx('g sin θ')} = ${(10*s).toFixed(2)} m/s²，和质量无关。`, `Incline at ${v}°. The dim arrow is gravity; the red arrow is its component along the slope.<br>Acceleration along the slope ${fx('g sin θ')} = ${(10*s).toFixed(2)} m/s², whatever the mass.`)} },
 { sl: [0,40,25], draw(P, v) {const x=v/10,k=50;P.set(-.3,4.3,-20,220);P.axes();P.fn(x=>x>=0?k*x:NaN,'ink');for(let i=0;i<30;i++){const s=x*i/30;P.rect(s,0,x/30,k*(s+x/60));}P.dot(x,k*x,'gold');
  return LC(`弹簧 k = 50 N/m，拉开 ${x.toFixed(1)} m，拉力 ${(k*x).toFixed(0)} N。<br>金色面积是做的功 = ${fx('½kx²')} = ${(.5*k*x*x).toFixed(1)} J。拉开的距离加倍，功变成四倍。`, `Spring k = 50 N/m, stretched ${x.toFixed(1)} m, pull ${(k*x).toFixed(0)} N.<br>The gold area is the work done = ${fx('½kx²')} = ${(.5*k*x*x).toFixed(1)} J. Double the stretch and the work is four times as much.`)} },
 { sl: [1,40,10], draw(P, v) {const m2=v/10,u=6/(2+m2),k0=9,k1=.5*(2+m2)*u*u;P.set(-.3,4.3,-.3,3.6);P.axes();P.fn(m=>m>0?6/(2+m):NaN,'ink');P.dot(m2,u,'gold');
  return LC(`2 kg 的锤以 3 m/s 撞上 ${m2.toFixed(1)} kg 的静止锤并粘住。<br>共同速度 ${u.toFixed(2)} m/s，动能从 ${k0} J 变成 ${k1.toFixed(2)} J，损失 ${(k0-k1).toFixed(2)} J。动量始终是 6 kg·m/s。`, `A 2 kg hammer at 3 m/s hits a ${m2.toFixed(1)} kg hammer at rest and sticks.<br>Common velocity ${u.toFixed(2)} m/s; kinetic energy goes from ${k0} J to ${k1.toFixed(2)} J, a loss of ${(k0-k1).toFixed(2)} J. The momentum is 6 kg·m/s throughout.`)} },
 { sl: [1,50,20], draw(P, v) {const h=v/10;P.set(-.3,5.3,-.5,11);P.axes();P.fn(h=>h>=0?Math.sqrt(20*h):NaN,'line');P.fn(h=>h>=0?Math.sqrt(40*h/3):NaN,'ink');P.dot(h,Math.sqrt(20*h),'mute');P.dot(h,Math.sqrt(40*h/3),'gold');
  return LC(`下降 ${h.toFixed(1)} m。暗线是光滑下滑 ${fx('√(2gh)')} = ${Math.sqrt(20*h).toFixed(2)} m/s。<br>亮线是圆盘纯滚动 ${fx('√(4gh/3)')} = ${Math.sqrt(40*h/3).toFixed(2)} m/s：三分之一的能量拿去转了。`, `Drop of ${h.toFixed(1)} m. The dim line is sliding without friction ${fx('√(2gh)')} = ${Math.sqrt(20*h).toFixed(2)} m/s.<br>The bright line is a disc rolling without slipping ${fx('√(4gh/3)')} = ${Math.sqrt(40*h/3).toFixed(2)} m/s: a third of the energy goes into spinning.`)} },
 { sl: [10,60,60], draw(P, v) {const I=v/10,w=12/I;P.set(0,6.6,0,13);P.axes();P.fn(I=>I>.5?12/I:NaN,'ink');P.dot(I,w,'gold');
  return LC(`角动量守恒在 12 kg·m²/s。转动惯量 ${I.toFixed(1)} kg·m² 时，角速度 ${w.toFixed(2)} rad/s。<br>转动动能 ${(.5*I*w*w).toFixed(1)} J：收拢手臂时人做了功，动能变多。`, `Angular momentum is conserved at 12 kg·m²/s. With moment of inertia ${I.toFixed(1)} kg·m² the angular velocity is ${w.toFixed(2)} rad/s.<br>Rotational kinetic energy ${(.5*I*w*w).toFixed(1)} J: pulling the arms in does work, so the kinetic energy rises.`)} },
 { sl: [0,126,20], draw(P, v) {const t=v/100,x=.1*Math.cos(10*t),u=-Math.sin(10*t);P.set(-.05,1.3,-1.25,1.25);P.axes();P.fn(t=>Math.cos(10*t),'ink');P.fn(t=>-Math.sin(10*t),'seal');P.dot(t,x*10,'ink');P.dot(t,u,'seal');
  return LC(`亮线是位移（以振幅为单位），红线是速度（m/s）。<br>t = ${t.toFixed(2)} s：x = ${x.toFixed(3)} m，v = ${u.toFixed(2)} m/s。位移为零时速度最大。`, `The bright line is displacement (in units of the amplitude); the red line is velocity (m/s).<br>t = ${t.toFixed(2)} s: x = ${x.toFixed(3)} m, v = ${u.toFixed(2)} m/s. The speed is greatest when the displacement is zero.`)} },
 { sl: [10,40,10], draw(P, v) {const r=v/10,u=1/Math.sqrt(r);P.set(-5,5,-4.3,4.3,1);P.dot(0,0,'gold');P.circle(0,0,1,'line',1);P.circle(0,0,r,'ink');P.dot(r,0,'seal');arrow(P,r,0,0,1.6*u,'mute');arrow(P,r,0,-1.2/(r*r)-.25,0,'seal');
  return LC(`轨道半径是内圈的 ${r.toFixed(1)} 倍。暗箭头是速度，红箭头是引力，一直指向圆心。<br>速率是内圈的 ${u.toFixed(2)} 倍，周期是 ${(r**1.5).toFixed(2)} 倍。合力从来不是零。`, `The orbital radius is ${r.toFixed(1)} times the inner one. The dim arrow is velocity; the red arrow is gravity, always pointing to the centre.<br>The speed is ${u.toFixed(2)} times the inner one and the period ${(r**1.5).toFixed(2)} times. The net force is never zero.`)} },
];
