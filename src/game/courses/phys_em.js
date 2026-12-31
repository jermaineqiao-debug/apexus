// AP Physics C: Electricity and Magnetism · 第二章（下）：雷音尖塔（哥特式）。每题第一个选项为正确答案，显示时打乱。
import { fx } from '../levels.js';
import { arrow } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'phys-em', course: 'AP Physics C: E&M', law: '力', chapter: '第二章（下）· 场的边界', title: '雷音尖塔', region: '西陆 · 雷音尖塔', zone: '引雷庭', hall: '雷音堂',
  crystal: '电磁晶核', fail: '能量失衡', exec: '收雷，看看世界的变化', book: '雷谱', ranks: ['求知者', '引雷童子', '掌电使', '执场者', '雷音尊者'],
  blurb: '力之法则有两处道场：一处管看得见的推拉，雷音尖塔管看不见的场。电荷隔空相推，磁针无风自转，都是场在传话。熵蚀教团的绝缘使说要把天下的电荷一颗颗钉死，从此再没有电流，也再没有雷。',
  ending: { h: '场的边界', p: '你从一颗电荷的推拉讲到整片空间的场，又让电路通了电，让磁场拐了弯。最后在绝缘使面前推动一块磁铁：磁通一变，电自己就流了起来。引雷庭上雷声大作，两座塔尖的引雷针同时亮了。', next: '力之法则管能量、运动和场，却不管物质是什么做的。那要去黑土之地，问炼金神庙。' },
  // 建筑：哥特式双塔。天地借用原来的引雷柱机关，改成阴云压顶的荒原：深色山岩、湿冷的雾、细雨
  theme: { arch: 'gothic', realm: 'desert', prop: 'coil', exposure: 0.95,
    env: { snow: 0.5, snowC: [0.13, 0.17, 0.11], drift: [0.4, 0.45, 0.38], driftOp: 0.5, part: 'rain', rock: [0.36, 0.38, 0.44], msat: 0.3, cover: [0.22, 0.3, 0.2], coverK: 0.12, cloud: [0.55, 0.6, 0.7, 0.85, -20], fog: [0.44, 0.5, 0.62, 2.0], sun: [0.84, 0.9, 1, 0.8], bg: 0.5, env: 0.66, tint: [0.93, 0.98, 1.08], tree: 'dead' } },
};

export const LEVELS = [
{art:'荷律',unit:'单元一 · 电荷、库仑定律与电场',place:'雷音尖塔 · 悬珠廊',
 story:'悬珠廊里两颗带电的铜珠吊在丝线上，隔着一尺互相推开。掌电的师兄说：“它们没碰着，力是怎么传过去的？先别管。先量它随距离怎么变。”',
 scroll:`<p><strong>库仑定律</strong>：${fx('F = k q₁q₂ / r²')}，同号相斥，异号相吸。</p><ul><li><strong>电场</strong>是单位正电荷受的力：${fx('E = F/q')}，点电荷的场 ${fx('E = kq/r²')}。</li><li>多个电荷的场按矢量相加。</li></ul>`,
 qs:[
 {st:'观测',q:'两颗铜珠的距离减为原来的一半。它们之间的力变成多少？',o:['原来的 4 倍','原来的 2 倍','原来的 1/2','原来的 1/4'],why:'力与距离的平方成反比：距离减半，力变 4 倍。',bk:'当成了与距离成反比'},
 {st:'建模',q:`带 ${fx('2 × 10⁻⁶')} C 的铜珠在某处受力 ${fx('6 × 10⁻³')} N。那里的电场多强？`,o:['3000 N/C',fx('1.2 × 10⁻⁸ N/C'),'3 N/C',fx('3 × 10⁻⁹ N/C')],why:`${fx('E = F/q = 6×10⁻³ ÷ 2×10⁻⁶ = 3000')}。`,bk:'把力和电荷乘在了一起'},
 {st:'推演',q:'两颗电量相同、同为正的铜珠，连线正中间的电场是多少？',o:['零','每颗单独产生的场的 2 倍','指向左边那颗','指向右边那颗'],why:'两颗珠在中点产生的场大小相等、方向相反，矢量相加为零。',bk:'把两个场的大小直接相加'}],
 done:'你报出两珠之间每一点的场。师兄把一粒纸屑放在中点，它果然一动不动。'},

{art:'高斯',unit:'单元一 · 高斯定律',place:'雷音尖塔 · 笼中阁',
 story:'笼中阁是一只巨大的铜笼，外面雷火乱窜，里面的人安然喝茶。师兄说：“不用一颗一颗电荷去加。画一个封闭的面，数一数穿出去的场线，就知道里面装了多少电荷。”',
 scroll:`<p><strong>高斯定律</strong>：穿过闭合面的电通量 ${fx('Φ = q_内 / ε₀')}，只看面内包住的净电荷。</p><ul><li>球对称：球外的场如同全部电荷集中在球心。</li><li>静电平衡的导体，内部场强为零，电荷都在表面。</li></ul>`,
 qs:[
 {st:'观测',q:'穿过一个闭合面的电通量由什么决定？',o:['面内包住的净电荷','面的形状','面的大小','面外的电荷'],why:'面外电荷的场线穿进来又穿出去，净通量为零。只有面内的电荷算数。',bk:'把面外的电荷也算了进去'},
 {st:'建模',q:'总电量 Q 均匀分布在球壳上。球壳外、离球心 r 处的电场是多少？',o:[fx('kQ / r²'),fx('kQ / R²（R 为壳半径）'),'零',fx('kQ / r')],why:'取半径 r 的同心球面作高斯面，包住全部电荷 Q，结果和点电荷一样。',bk:'用了壳的半径，而不是到球心的距离'},
 {st:'推演',q:'这只带电球壳的内部（空腔里没有电荷），电场是多少？',o:['零','kQ / r²','越靠近球心越强','与壳上电荷同号的常数'],why:'空腔内的高斯面没有包住任何电荷，通量为零，由对称性场强处处为零。这就是铜笼里能喝茶的道理。',bk:'以为离带电的壳越近场越强'}],
 done:'你在笼里摊开手：“这里没有场。”外面的雷火劈在铜笼上，茶水纹丝不动。'},

{art:'电势',unit:'单元二 · 电势与电势能',place:'雷音尖塔 · 登云梯',
 story:'登云梯每一级都标着一个数，越往上越大。师兄说：“把场想成坡，电势就是高度。正电荷顺坡往下滚，坡越陡，场越强。”',
 scroll:`<p><strong>电势</strong>是单位电荷的势能。点电荷：${fx('V = kq/r')}。</p><ul><li>场与电势：${fx('E = −dV/dx')}，场指向电势降低的方向。</li><li>移动电荷做的功：${fx('W = qΔV')}。</li><li>电势是标量，多个电荷的电势直接相加。</li></ul>`,
 qs:[
 {st:'观测',q:'离一颗点电荷的距离变为 2 倍。那里的电势变成多少？',o:['原来的 1/2','原来的 1/4','原来的 2 倍','不变'],why:`${fx('V = kq/r')}，与距离成反比。场强才是与距离的平方成反比。`,bk:'把电势和场强的规律弄混'},
 {st:'建模',q:`登云梯上的电势是 ${fx('V = 100 − 20x')}（伏，米）。那里的电场是多少？`,o:['20 V/m，沿 +x 方向','20 V/m，沿 −x 方向','100 V/m，沿 +x 方向','零'],why:`${fx('E = −dV/dx = 20')}。电势沿 +x 降低，场就指向 +x。`,bk:'漏了负号，场的方向反了'},
 {st:'推演',q:'把 +2 C 的电荷从 10 V 处缓慢移到 40 V 处。外力做了多少功？',o:['60 J','100 J','15 J','80 J'],why:`${fx('W = qΔV = 2 × (40 − 10) = 60')}。`,bk:'用了末态电势，没有取差值'}],
 done:'你把一颗正电珠放在梯顶，它顺着你指的方向滚了下去，一级不差。'},

{art:'蓄电',unit:'单元三 · 导体、电容与电介质',place:'雷音尖塔 · 藏雷库',
 story:'藏雷库里码着一排排铜板，两两相对，中间夹着云母。师兄说：“雷打下来存不住，存得住的是板上的电荷。板靠得越近、面积越大，同样的电压存得越多。”',
 scroll:`<p><strong>电容</strong> ${fx('C = Q/V')}。平行板：${fx('C = ε₀A/d')}，夹入电介质再乘 ${fx('κ')}。</p><ul><li>储能 ${fx('U = ½CV²')}。</li><li>并联相加：${fx('C = C₁ + C₂')}。串联倒数相加：${fx('1/C = 1/C₁ + 1/C₂')}。</li></ul>`,
 qs:[
 {st:'观测',q:`一对铜板加 3 V 电压时存了 ${fx('6 × 10⁻⁶')} C。它的电容是多少？`,o:['2 μF','18 μF','0.5 μF','3 μF'],why:`${fx('C = Q/V = 6 μC ÷ 3 V = 2 μF')}。`,bk:'把电荷和电压乘在了一起'},
 {st:'建模',q:'把两块板的间距拉大到 2 倍，电容怎么变？',o:['变为一半','变为 2 倍','不变','变为 1/4'],why:`${fx('C = ε₀A/d')}，与间距成反比。`,bk:'以为板离得越远存得越多'},
 {st:'推演',q:'两只 2 μF 的电容串联。等效电容是多少？',o:['1 μF','4 μF','2 μF','0.5 μF'],why:`${fx('1/C = 1/2 + 1/2 = 1')}，C = 1 μF。电容的串并联规律和电阻相反。`,bk:'照电阻串联的办法直接相加'}],
 done:'你把两排铜板改成并联，库里存下的电多了一倍。师兄在账上记了一笔。'},

{art:'通路',unit:'单元四 · 电流、电阻与电路',place:'雷音尖塔 · 铜脉堂',
 story:'铜脉堂的地上嵌着纵横的铜线，像一张水网。师兄说：“电荷不会凭空多出来，也不会凭空没了。每个岔口进多少出多少；绕一圈回来，升了多少就得降多少。”',
 scroll:`<p><strong>欧姆定律</strong> ${fx('V = IR')}。功率 ${fx('P = IV = I²R = V²/R')}。</p><ul><li>基尔霍夫节点定则：流入的电流等于流出的。</li><li>基尔霍夫回路定则：绕一圈，电压升降的代数和为零。</li><li>并联电阻：${fx('1/R = 1/R₁ + 1/R₂')}。</li></ul>`,
 qs:[
 {st:'观测',q:'12 V 的电源接一只 4 Ω 的电阻。电流是多少？',o:['3 A','48 A','1/3 A','8 A'],why:`${fx('I = V/R = 12/4 = 3')}。`,bk:'把电压和电阻乘在了一起'},
 {st:'建模',q:'6 Ω 和 3 Ω 的电阻并联。等效电阻是多少？',o:['2 Ω','9 Ω','4.5 Ω','18 Ω'],why:`${fx('1/R = 1/6 + 1/3 = 1/2')}，R = 2 Ω。并联后比任何一只都小。`,bk:'照串联的办法直接相加'},
 {st:'推演',q:'12 V 的电源接 4 Ω 的电阻，电阻发热的功率是多少？',o:['36 W','48 W','3 W','144 W'],why:`${fx('P = V²/R = 144/4 = 36')}，也等于 ${fx('I²R = 9 × 4')}。`,bk:'忘了把电压平方'}],
 done:'你在铜脉堂的每个岔口标上电流，进出分毫不差。整张铜网亮了起来。'},

{art:'充放',unit:'单元四 · RC 电路',place:'雷音尖塔 · 滴漏室',
 story:'滴漏室里的电容充电像往瓶里灌水：开始很快，越满越慢。学徒问要多久才灌满。师兄说：“永远差一点。但你可以问：多久灌到六成三。”',
 scroll:`<p>电容通过电阻充放电，快慢由<strong>时间常数</strong> ${fx('τ = RC')} 决定。</p><ul><li>充电：${fx('q(t) = CV(1 − e^(−t/τ))')}。</li><li>放电：${fx('q(t) = Q₀ e^(−t/τ)')}。</li><li>过一个 τ，充到最终值的约 63%；过五个 τ，基本充满。</li></ul>`,
 qs:[
 {st:'观测',q:'2 kΩ 的电阻配 5 μF 的电容。时间常数是多少？',o:['10 毫秒','2.5 毫秒','10 秒','0.4 毫秒'],why:`${fx('τ = RC = 2000 × 5×10⁻⁶ = 0.01')} 秒。`,bk:'把电阻除以了电容'},
 {st:'建模',q:'电容从零开始充电，电量随时间怎样变化？',o:[fx('CV(1 − e^(−t/RC))'),fx('CV · e^(−t/RC)'),fx('CV · t/RC'),fx('CV(1 + e^(−t/RC))')],why:'开始时为零，最终贴近 CV，越接近越慢。单纯的指数衰减是放电。',bk:'把充电写成了放电'},
 {st:'推演',q:'充电经过一个时间常数，电量到了最终值的多少？',o:['约 63%','50%','约 37%','100%'],why:`${fx('1 − e⁻¹ ≈ 1 − 0.37 = 0.63')}。37% 是放电一个 τ 后剩下的。`,bk:'把时间常数当成了半衰期'}],
 done:'你盯着滴漏报数：“到了。”师兄看了看电量，正好六成三。'},

{art:'磁力',unit:'单元五 · 磁场与磁力',place:'雷音尖塔 · 回旋井',
 story:'回旋井里一颗带电的铜珠被射进磁场，没有直着飞出去，而是绕起了圈。学徒问是谁在拉它。师兄说：“磁力只会让它拐弯，一分力气也不帮它加速。”',
 scroll:`<p>运动电荷在磁场中受力 ${fx('F = qvB sin θ')}，方向垂直于速度和磁场。</p><ul><li>速度平行于磁场时不受力。</li><li>速度垂直于磁场时做匀速圆周运动：${fx('r = mv/(qB)')}，周期 ${fx('T = 2πm/(qB)')}。</li><li>磁力永远垂直于速度，不做功。</li></ul>`,
 qs:[
 {st:'观测',q:'铜珠的速度方向与磁场平行。它受的磁力是多少？',o:['零','qvB','qvB/2','无穷大'],why:`${fx('F = qvB sin θ')}，θ = 0 时为零。`,bk:'以为只要在磁场里运动就受力'},
 {st:'建模',q:'铜珠垂直射入磁场后绕圈。圈的半径是多少？',o:[fx('mv / (qB)'),fx('qB / (mv)'),fx('mv² / (qB)'),fx('qvB / m')],why:`磁力提供向心力：${fx('qvB = mv²/r')}。`,bk:'向心力的式子里少约了一个 v'},
 {st:'推演',q:'把铜珠的速度提高到 2 倍。它绕一圈的时间怎么变？',o:['不变','变为 2 倍','变为一半','变为 4 倍'],why:`${fx('T = 2πm/(qB)')}，式子里没有速度。速度加倍，圈也大一倍，正好抵消。`,bk:'以为跑得快就绕得快'}],
 done:'你说磁力不做功，学徒不信，量了铜珠绕十圈前后的速率：一点没变。'},

{art:'安培',unit:'单元五 · 电流的磁场',place:'雷音尖塔 · 绕线坊',
 story:'绕线坊里一根通电的铜线旁边，磁针全都歪向一边，围着铜线排成圈。师兄说：“电流自己就是磁铁。把线绕成筒，里面的磁场又直又匀。”',
 scroll:`<p>电流产生磁场，方向用右手定则：拇指指电流，四指绕向就是磁场。</p><ul><li>长直导线：${fx('B = μ₀I / (2πr)')}。</li><li><strong>安培定律</strong>：${fx('∮B·dl = μ₀ I_内')}。</li><li>螺线管内部：${fx('B = μ₀ n I')}，n 是单位长度的匝数。</li></ul>`,
 qs:[
 {st:'观测',q:'离一根长直通电导线的距离变为 2 倍。那里的磁场变成多少？',o:['原来的 1/2','原来的 1/4','原来的 2 倍','不变'],why:`${fx('B = μ₀I/(2πr)')}，与距离成反比，不是平方反比。`,bk:'照点电荷的平方反比去套'},
 {st:'建模',q:'安培定律把磁场沿闭合回路的积分和什么联系起来？',o:['穿过回路的电流','回路包住的电荷','回路的面积','穿过回路的磁通量的变化'],why:`${fx('∮B·dl = μ₀ I_内')}。包住电荷的是高斯定律，磁通量变化的是法拉第定律。`,bk:'把三条定律的右边记混'},
 {st:'推演',q:'螺线管单位长度的匝数加倍，电流减半。管内磁场怎么变？',o:['不变','变为 2 倍','变为一半','变为 4 倍'],why:`${fx('B = μ₀ n I')}：n 加倍、I 减半，乘积不变。`,bk:'只看了匝数，没看电流'}],
 done:'你照右手定则摆好磁针，通电的一瞬，它们齐刷刷指向你说的方向。'},

{art:'感应',unit:'单元六 · 电磁感应',place:'雷音尖塔 · 堂前铜环',
 story:'绝缘使站在殿前的大铜环旁。环上没有接任何电源，环里的电荷被他的术式一颗颗钉在原处。“没有电池，就没有电流，”他说，“我连一道雷都不留给你们。”师兄递给你一块磁铁，什么也没说。',
 scroll:`<p><strong>法拉第定律</strong>：感应电动势 ${fx('ε = −dΦ/dt')}，磁通量变得越快，电动势越大。</p><ul><li>磁通量 ${fx('Φ = BA cos θ')}。磁场、面积、夹角，任何一个在变都算。</li><li><strong>楞次定律</strong>：感应电流的磁场总是阻碍磁通量的变化。</li><li>电感电路的时间常数：${fx('τ = L/R')}。</li></ul>`,
 qs:[
 {st:'观测',q:'线圈里的感应电动势由什么决定？',o:['磁通量变化的快慢','磁通量的大小','磁场的强弱','线圈的电阻'],why:`${fx('ε = −dΦ/dt')}。磁通量再大，只要不变，就没有电动势。`,bk:'以为磁场强就一定有感应电流'},
 {st:'建模',q:`穿过铜环的磁通量是 ${fx('Φ = 0.2t²')}（韦伯，秒）。${fx('t = 3')} 秒时电动势的大小是多少？`,o:['1.2 V','1.8 V','0.6 V','0.4 V'],why:`${fx('|dΦ/dt| = 0.4t')}，代入得 1.2 V。`,bk:'把磁通量本身的值当成了电动势'},
 {st:'推演',q:'磁铁的北极靠近铜环。环里的感应电流会怎样？',o:['产生的磁场排斥磁铁，阻碍它靠近','产生的磁场吸引磁铁，帮它靠近','没有电流，因为没有电池','电流方向随机'],why:'楞次定律：穿过环的磁通量在增加，感应电流就产生反向的磁场去抵消这个增加。',bk:'以为感应电流会帮着磁通量变化，那样能量就凭空多了'},
 {st:'破阵',q:'绝缘使说，没有电池就没有电流。你推着磁铁穿过铜环。哪句话是对的？',o:['只要穿过环的磁通量在变，环里就有电动势','必须有电池才能有电动势','磁铁静止在环里时电流最大','磁铁越重电流越大'],why:'电动势来自磁通量的变化，不需要电池。这是发电的原理：动的磁铁自己就能推动电荷。',bk:'认了“没有电池就没有电流”，雷音散尽'}],
 done:'磁铁穿过铜环的一瞬，被钉住的电荷一齐动了。铜环嗡的一声，殿顶落下一道雷。绝缘使退了一步：“变化的东西，果然钉不住。”'},
];

export const VIZ = [
 { sl: [5,40,10], draw(P, v) {const r=v/10;P.set(0,4.3,0,4.4);P.axes();P.fn(r=>r>.3?1/(r*r):NaN,'ink');P.dot(r,1/(r*r),'gold');
  return LC(`以相距 1 尺时的力为 1。现在相距 ${r.toFixed(1)} 尺，力是 ${(1/(r*r)).toFixed(3)}。<br>距离加倍，力只剩四分之一。`, `Take the force at a separation of 1 chi as 1. Now they are ${r.toFixed(1)} chi apart and the force is ${(1/(r*r)).toFixed(3)}.<br>Double the distance and only a quarter of the force is left.`)} },
 { sl: [0,50,30], draw(P, v) {const r=v/10,E=r<2?0:4/(r*r);P.set(-.2,5.3,-.15,1.3);P.axes();P.line(2,-.15,2,1.3,'line');P.line(0,0,2,0,'ink');P.fn(r=>r>=2?4/(r*r):NaN,'ink');P.dot(r,E,'gold');
  return LC(`带电球壳的半径是 2（暗线）。离球心 ${r.toFixed(1)} 处，场强 = ${E.toFixed(3)}（以壳外表面处为 1）。<br>${r<2?'壳内没有包住电荷，场强为零。':'壳外和点电荷一样，按平方反比减弱。'}`, `The charged shell has radius 2 (dim line). At ${r.toFixed(1)} from the centre the field = ${E.toFixed(3)} (taking the value just outside the shell as 1).<br>${r<2?'Inside the shell no charge is enclosed and the field is zero.':'Outside the shell it is like a point charge, falling as the inverse square.'}`)} },
 { sl: [0,50,20], draw(P, v) {const x=v/10,V=100-20*x;P.set(-.3,5.3,-10,115);P.axes();P.fn(x=>100-20*x,'ink');P.dot(x,V,'gold');arrow(P,x,V+8,.9,0);
  return LC(`登云梯 ${fx('V = 100 − 20x')}。x = ${x.toFixed(1)} m 处电势 ${V.toFixed(0)} V。<br>坡度处处是 −20，所以电场处处是 20 V/m，指向电势降低的方向（红箭头）。`, `Cloud ladder ${fx('V = 100 − 20x')}. At x = ${x.toFixed(1)} m the potential is ${V.toFixed(0)} V.<br>The slope is −20 everywhere, so the field is 20 V/m everywhere, pointing toward lower potential (red arrow).`)} },
 { sl: [0,120,60], draw(P, v) {const V=v/10,C=2;P.set(-.5,12.5,-10,150);P.axes();P.fn(V=>V>=0?.5*C*V*V:NaN,'ink');P.dot(V,.5*C*V*V,'gold');
  return LC(`2 μF 的电容充到 ${V.toFixed(1)} V：存电荷 ${(C*V).toFixed(1)} μC，储能 ${fx('½CV²')} = ${(.5*C*V*V).toFixed(1)} μJ。<br>电压加倍，储能变成四倍。`, `A 2 μF capacitor charged to ${V.toFixed(1)} V holds ${(C*V).toFixed(1)} μC and stores ${fx('½CV²')} = ${(.5*C*V*V).toFixed(1)} μJ.<br>Double the voltage and the stored energy is four times as much.`)} },
 { sl: [10,120,40], draw(P, v) {const R=v/10;P.set(0,12.6,0,150);P.axes();P.fn(R=>R>.8?144/R:NaN,'ink');P.dot(R,144/R,'gold');
  return LC(`12 V 电源接 ${R.toFixed(1)} Ω：电流 ${(12/R).toFixed(2)} A，功率 ${fx('V²/R')} = ${(144/R).toFixed(1)} W。<br>电压固定时，电阻越小，发热越厉害。`, `12 V source across ${R.toFixed(1)} Ω: current ${(12/R).toFixed(2)} A, power ${fx('V²/R')} = ${(144/R).toFixed(1)} W.<br>At a fixed voltage, the smaller the resistance, the more it heats.`)} },
 { sl: [0,50,10], draw(P, v) {const t=v/10,q=1-Math.exp(-t);P.set(-.2,5.3,-.05,1.15);P.axes();P.line(-.2,1,5.3,1,'line');P.line(1,0,1,1-Math.exp(-1),'seal');P.fn(t=>t>=0?1-Math.exp(-t):NaN,'ink');P.dot(t,q,'gold');
  return LC(`横轴以时间常数 τ 为单位，纵轴是充到最终电量的几成。<br>t = ${t.toFixed(1)} τ：充到 ${(q*100).toFixed(1)}%。红线标出一个 τ 处的 63.2%。`, `The horizontal axis is in units of the time constant τ; the vertical axis is the fraction of the final charge.<br>t = ${t.toFixed(1)} τ: charged to ${(q*100).toFixed(1)}%. The red line marks 63.2% at one τ.`)} },
 { sl: [5,30,10], draw(P, v) {const B=v/10,r=2/B;P.set(-5,5,-4.3,4.3,1);P.axes();P.circle(0,r,r,'ink');P.dot(0,0,'gold');arrow(P,0,0,1.6,0,'mute');arrow(P,0,0,0,1.2);
  return LC(`磁场是原来的 ${B.toFixed(1)} 倍：圈的半径 ${r.toFixed(2)}（原来是 2）。暗箭头是速度，红箭头是磁力。<br>磁力始终垂直于速度，只让它拐弯。绕一圈的时间只和磁场有关，与速度无关。`, `The field is ${B.toFixed(1)} times the original: radius of the circle ${r.toFixed(2)} (it was 2). The dim arrow is velocity, the red arrow the magnetic force.<br>The magnetic force stays perpendicular to the velocity and only turns the path. The time for one circle depends on the field alone, not on the speed.`)} },
 { sl: [5,50,10], draw(P, v) {const r=v/10;P.set(0,5.3,0,2.3);P.axes();P.fn(r=>r>.4?1/r:NaN,'ink');P.fn(r=>r>.4?1/(r*r):NaN,'line');P.dot(r,1/r,'gold');
  return LC(`亮线是长直导线的磁场（与距离成反比），暗线是点电荷的电场（平方反比），拿来对照。<br>距离 ${r.toFixed(1)}：磁场是 ${(1/r).toFixed(3)}，降得比平方反比慢。`, `The bright line is the magnetic field of a long straight wire (inverse distance); the dim line is the electric field of a point charge (inverse square), for comparison.<br>At distance ${r.toFixed(1)} the magnetic field is ${(1/r).toFixed(3)}, falling more slowly than the inverse square.`)} },
 { sl: [0,40,30], draw(P, v) {const t=v/10,F=.2*t*t,e=.4*t;P.set(-.2,4.3,-.2,3.4);P.axes();P.fn(t=>t>=0?.2*t*t:NaN,'ink');P.line(t-.6,F-.6*e,t+.6,F+.6*e,'seal');P.dot(t,F,'gold');
  return LC(`磁通量 ${fx('Φ = 0.2t²')}。红线的斜率就是电动势的大小。<br>t = ${t.toFixed(1)} s：Φ = ${F.toFixed(2)} Wb，电动势 ${e.toFixed(2)} V。磁通量变得越快，电动势越大；不变就没有。`, `Magnetic flux ${fx('Φ = 0.2t²')}. The slope of the red line is the size of the emf.<br>t = ${t.toFixed(1)} s: Φ = ${F.toFixed(2)} Wb, emf ${e.toFixed(2)} V. The faster the flux changes, the larger the emf; no change, no emf.`)} },
];
