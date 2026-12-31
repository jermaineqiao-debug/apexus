// AP Computer Science A · 第五章：智慧宫（伊斯兰黄金时代）。代码用 Java。每题第一个选项为正确答案，显示时打乱。
import { cells, code } from './_viz.js';
import { LC } from '../lang.js';

export const META = {
  id: 'csa', course: 'AP Computer Science A', law: '理', chapter: '第五章 · 理的边界', title: '智慧宫', region: '沙海 · 智慧宫', zone: '演算坪', hall: '机枢殿',
  crystal: '机巧晶核', fail: '指令错乱', exec: '停机，看看世界的变化', book: '机括图', ranks: ['求知者', '学徒', '机关师', '执枢者', '机巧宗师'],
  blurb: '沙海里的智慧宫不养弟子，只造傀儡。傀儡不懂道理，只认指令：一个字写错，它就照错的做。熵蚀教团的永动使放进城里一只傀儡，它的指令是一个永不停机的循环，要把全城的机括都拖进去空转。',
  ending: { h: '理的边界', p: '你教傀儡认数、认字、做判断、数圈数，又教它列阵、造同类、自己调用自己。最后你在永动使的循环里改了一个条件，那只空转了不知多久的傀儡停了下来。机枢殿的齿轮重新咬合。', next: '理之法则管推演与自动化，却不管人为什么这样选。生与势两条法则，要去北境的世界树和大河边的万宝金城问。' },
  // 建筑：伊斯兰黄金时代的智慧宫。天地是黄昏的沙海之城：金色的雾、暖色的斜阳；原有的远塔和齿轮保留
  theme: { arch: 'wisdom', realm: 'city', prop: 'gears', exposure: 1.02,
    env: { rock: [1.0, 0.8, 0.6], msat: 0.6, cloud: [1.1, 0.86, 0.66, 0.9, 8], fog: [0.92, 0.72, 0.52, 4.6], sun: [1, 0.84, 0.66, 0.78], bg: 0.62, env: 0.66, tint: [1.06, 0.98, 0.9] } },
};

export const LEVELS = [
{art:'定型',unit:'单元一 · 基本类型与表达式',place:'智慧宫 · 铸字坊',
 story:'铸字坊里每只傀儡出厂前都要定型：这只只认整数，那只认得小数。机关师说：“你让一只整数傀儡去分七个馒头给两个人，它不会给三个半。它把半个扔了。”',
 scroll:`<p>Java 的每个值都有类型。${code('int')} 是整数，${code('double')} 是小数。</p><ul><li>两个 ${code('int')} 相除，结果还是 ${code('int')}，小数部分直接丢掉，不是四舍五入。</li><li>${code('%')} 取余数：${code('7 % 3')} 是 1。</li><li>${code('(double)')} 是强制转换，只作用于紧跟着的那一个值。</li></ul>`,
 qs:[
 {st:'观测',q:`傀儡算 ${code('7 / 2')}，两个数都是 ${code('int')}。结果是什么？`,o:['3','3.5','4','2'],why:'整数除法把小数部分丢掉：3.5 变成 3。',bk:'以为它会算出 3.5 或者四舍五入成 4'},
 {st:'建模',q:`${code('7 % 3')} 的结果是什么？`,o:['1','2','2.33','0'],why:'7 除以 3 商 2 余 1，% 取的是余数。',bk:'把取余当成了取商'},
 {st:'推演',q:`${code('(double) 7 / 2')} 的结果是什么？`,o:['3.5','3.0','3','4.0'],why:`转换先作用在 7 上，变成 7.0，再除以 2 得 3.5。写成 ${code('(double)(7 / 2)')} 才会先做整数除法，得 3.0。`,bk:'以为转换作用在整个除法的结果上'}],
 done:'你给分馒头的傀儡换了个小数的芯子。它这回老老实实分出了三个半。'},

{art:'用器',unit:'单元一 · 使用对象',place:'智慧宫 · 百器阁',
 story:'百器阁里的器物都是别人造好的，不用懂它里面怎么转，只要会喊它的名字、递对东西。机关师说：“喊错一个字，或者递错位置，它就什么也不给你。位置从零数起。”',
 scroll:`<p>对象带着自己的方法，用点号调用。${code('String')} 的位置从 0 数起。</p><ul><li>${code('length()')} 返回字符个数。</li><li>${code('substring(a, b)')} 取位置 a 到 b−1，不含 b。</li><li>${code('Math.random()')} 返回 0（含）到 1（不含）之间的小数。</li></ul>`,
 qs:[
 {st:'观测',q:`${code('"automaton".length()')} 返回多少？`,o:['9','8','10','0'],why:'a-u-t-o-m-a-t-o-n，一共 9 个字符。长度从 1 数，位置才从 0 数。',bk:'把最后一个位置的编号 8 当成了长度'},
 {st:'建模',q:`${code('"jiqiao".substring(1, 3)')} 返回什么？`,o:['"iq"','"jiq"','"iqi"','"ji"'],why:'取位置 1 和 2 两个字符：i、q。位置 3 不含在内。',bk:'把结束位置也取了进去'},
 {st:'推演',q:`${code('(int)(Math.random() * 6) + 1')} 可能得到哪些值？`,o:['1 到 6 的整数','0 到 6 的整数','0 到 5 的整数','1 到 7 的整数'],why:'乘 6 得 0 到 5.99…，取整得 0 到 5，再加 1 得 1 到 6。这是一枚骰子。',bk:'忘了随机数取不到 1，或者忘了最后的加 1'}],
 done:'你喊对了三样器物的名字，递对了位置。百器阁的抽屉一格格弹开。'},

{art:'判机',unit:'单元二 · 布尔表达式与条件语句',place:'智慧宫 · 岔道口',
 story:'岔道口的傀儡每到路口就要判断往哪走。它不会“大概”，只认真和假。机关师说：“并且、或者、不是，三样拼起来就够了。还有一条：前半句已经定了胜负，后半句它不会去看。”',
 scroll:`<p>${code('&&')} 两边都真才真，${code('||')} 有一边真就真，${code('!')} 取反。</p><ul><li><strong>德摩根律</strong>：${code('!(a && b)')} 等于 ${code('!a || !b')}。</li><li><strong>短路</strong>：${code('&&')} 左边为假时右边不再计算；${code('||')} 左边为真时也一样。</li><li>${code('else if')} 只在前面的条件都不成立时才检查；独立的 ${code('if')} 每个都检查。</li></ul>`,
 qs:[
 {st:'观测',q:`${code('!(a && b)')} 和下面哪一个等价？`,o:[code('!a || !b'),code('!a && !b'),code('a || b'),code('!a || b')],why:'德摩根律：取反分进去，并且变成或者。“不是两样都有”就是“至少缺一样”。',bk:'取反分进去了，却忘了把 && 换成 ||'},
 {st:'建模',q:`${code('x')} 是 0 时，${code('x != 0 && 10 / x > 1')} 会怎样？`,o:['结果是 false，不会出错','除以零，程序崩溃','结果是 true','编译不通过'],why:'左边 x != 0 已经是假，&& 短路，右边的除法根本不执行。',bk:'以为两边都会算，被除以零吓住'},
 {st:'推演',q:`${code('int x = 5; String s = "";')}<br>${code('if (x &gt; 3) s += "A";')}<br>${code('else if (x &gt; 1) s += "B";')}<br>${code('if (x &gt; 4) s += "C";')}<br>最后 ${code('s')} 是什么？`,o:['"AC"','"ABC"','"A"','"AB"'],why:'第一个条件成立，接上 A；else if 被跳过。最后一个 if 是独立的，5 > 4 成立，再接上 C。',bk:'把 else if 也执行了，或者把最后那个独立的 if 当成了 else'}],
 done:'你把岔道口的三块路牌重写了一遍。傀儡走到路口，没有犹豫，也没有走错。'},

{art:'回环',unit:'单元二 · 循环',place:'智慧宫 · 磨盘巷',
 story:'磨盘巷的傀儡整天推磨。让它推五圈，它有时推四圈，有时推六圈。机关师叹气：“差一圈。永远是差一圈。从几开始数，数到几停，含不含那个数，你得一样样说清楚。”',
 scroll:`<p>${code('for (初始; 条件; 更新)')}：条件为真就再做一遍。</p><ul><li>从 0 数到小于 n，一共 n 次。从 1 数到小于等于 n，也是 n 次。</li><li>循环套循环：总次数是外层次数乘内层次数。</li><li>最常见的错是多一次或少一次，检查边界上的那个值。</li></ul>`,
 qs:[
 {st:'观测',q:`${code('for (int i = 0; i &lt; 5; i++)')} 的循环体执行几次？`,o:['5 次','4 次','6 次','无数次'],why:'i 取 0、1、2、3、4，一共 5 个值。到 5 时条件不成立，停下。',bk:'以为 i 会取到 5，多数了一次'},
 {st:'建模',q:`要把 1 到 n 的整数全加进 ${code('sum')}，循环头该怎么写？`,o:[code('for (int i = 1; i &lt;= n; i++)'),code('for (int i = 1; i &lt; n; i++)'),code('for (int i = 0; i &lt; n; i++)'),code('for (int i = 1; i &lt;= n; i += 2)')],why:'从 1 开始，要含 n，所以是小于等于。写成小于就漏掉了 n。',bk:'用了小于号，把最后一个数漏掉'},
 {st:'推演',q:'外层循环转 3 圈，每圈里内层循环转 4 圈。最里面那句话一共执行几次？',o:['12 次','7 次','4 次','3 次'],why:'外层每转一圈，内层完整地转 4 圈：3 × 4 = 12。',bk:'把两层的次数加在了一起'}],
 done:'你把“小于”改成“小于等于”。推磨的傀儡不多不少，正好推了五圈。'},

{art:'造偶',unit:'单元三 · 编写类',place:'智慧宫 · 模具坊',
 story:'模具坊里挂着一张张图纸。图纸本身不会动，照着它才造得出会动的傀儡。机关师说：“图纸是类，造出来的是对象。每只傀儡各有各的电量，但‘一共造了几只’这个数，全坊只记一份。”',
 scroll:`<p><strong>类</strong>是图纸，<strong>对象</strong>是照图纸造出来的实物。</p><ul><li>实例变量写成 ${code('private')}：外面不能直接改，只能通过方法。这叫<strong>封装</strong>。</li><li><strong>构造方法</strong>与类同名，没有返回类型，${code('new')} 的时候自动执行，用来设好初始状态。</li><li>${code('static')} 变量属于整个类，所有对象共用一份。</li></ul>`,
 qs:[
 {st:'观测',q:`把傀儡的电量声明成 ${code('private int power;')}，是为了什么？`,o:['外面的代码不能直接改它，只能通过方法','让它运行得更快','让所有傀儡共用一份电量','让它不能被修改'],why:'这是封装：类自己管自己的数据，外面要改得经过它提供的方法，方法里可以检查合不合理。',bk:'把 private 和 static、final 的作用弄混'},
 {st:'建模',q:'关于构造方法，哪句话是对的？',o:['与类同名，没有返回类型，创建对象时自动执行','必须写返回类型 void','只能有一个，不能带参数','要用对象名加点号来调用'],why:'构造方法在 new 的时候被调用，任务是把实例变量设成合理的初值。',bk:'给构造方法写了返回类型，它就成了普通方法'},
 {st:'推演',q:`类里有 ${code('private static int count = 0;')}，构造方法里写着 ${code('count++;')}。造了 3 只傀儡之后，${code('count')} 是多少？`,o:['3','1','0','每只傀儡各是 1'],why:'static 变量全类只有一份，每造一只就加 1，三只之后是 3。',bk:'以为每只傀儡各有一份 count'}],
 done:'你在图纸上添了一行计数。坊主终于知道自己这个月造了多少只傀儡。'},

{art:'列阵',unit:'单元四 · 数组',place:'智慧宫 · 兵俑廊',
 story:'兵俑廊里的傀儡排成一列，每只胸前有个编号。新来的学徒喊“第五号出列”，结果喊到了队伍外面，警铃大作。机关师说：“五只傀儡，编号是零到四。没有五号。”',
 scroll:`<p>数组是一排固定长度的格子，位置从 0 到 ${code('length − 1')}。</p><ul><li>越界访问会抛出 ${code('ArrayIndexOutOfBoundsException')}。</li><li>遍历：${code('for (int i = 0; i &lt; a.length; i++)')}。</li><li>找最大值：先拿第一个元素当擂主，再让后面的逐个挑战。</li></ul>`,
 qs:[
 {st:'观测',q:`${code('int[] a = new int[5];')} 之后，合法的位置是哪些？`,o:['0 到 4','1 到 5','0 到 5','1 到 4'],why:'5 个格子，从 0 数起，最后一个是 4。访问 a[5] 会越界。',bk:'从 1 数起，喊到了不存在的 5 号'},
 {st:'建模',q:`要找数组里的最大值，${code('max')} 一开始应该设成什么？`,o:[code('a[0]'),'0',code('a.length'),'−1'],why:'拿第一个元素当起点一定没错。设成 0 的话，数组全是负数时会得到错误的 0。',bk:'把起点设成 0，遇到全是负数的数组就错了'},
 {st:'推演',q:`${code('int[] a = {3, 1, 4, 1, 5};')}<br>${code('for (int i = 1; i &lt; a.length; i++) a[i] += a[i − 1];')}<br>循环结束后 ${code('a[4]')} 是多少？`,o:['14','6','5','9'],why:'每一格加上前一格已经更新过的值：3、4、8、9、14。最后一格是全部之和。',bk:'以为每格只加上原来的前一格，得了 6'}],
 done:'学徒改口喊“四号出列”，队尾的傀儡应声走了出来。警铃没有再响。'},

{art:'活表',unit:'单元四 · ArrayList',place:'智慧宫 · 流水席',
 story:'流水席的长桌上，客人来了就加座，走了就撤座，后面的人自动往前挪。跑堂的傀儡一边数人一边撤座，数着数着就漏了人。机关师说：“你撤掉一个，后面的全往前挪了一格，你却照旧往后跨了一步。”',
 scroll:`<p>${code('ArrayList')} 的长度会变。${code('add')}、${code('remove')}、${code('get')}、${code('size')} 是最常用的四样。</p><ul><li>${code('remove(i)')} 之后，后面的元素都往前挪一位。</li><li>${code('add(i, x)')} 插在位置 i，原来在 i 及之后的都往后挪。</li><li>一边正向遍历一边删除会跳过元素。从后往前遍历，或者删完把下标减回去。</li></ul>`,
 qs:[
 {st:'观测',q:`表里是 ["A", "B", "C"]。执行 ${code('list.remove(0)')} 之后，${code('list.get(0)')} 是什么？`,o:['"B"','"A"','"C"','出错'],why:'A 被撤走，B 和 C 各往前挪一位，B 到了位置 0。',bk:'以为撤掉之后那个位置空着'},
 {st:'建模',q:'要在遍历时删掉所有符合条件的元素，怎样做才不会漏？',o:['从最后一个往前遍历','从第一个往后遍历，照常 i++','用 size() 的一半作循环次数','先把表清空'],why:'从后往前删，被挪动的都是已经检查过的元素，不影响还没看的。',bk:'正向遍历照常前进，删完紧跟着的那个被跳过'},
 {st:'推演',q:`表里是 [1, 2, 3]。执行 ${code('list.add(1, 9)')} 之后是什么？`,o:['[1, 9, 2, 3]','[9, 1, 2, 3]','[1, 9, 3]','[1, 2, 3, 9]'],why:'9 插在位置 1，原来的 2 和 3 各往后挪一位，谁也没被覆盖。',bk:'以为它会把位置 1 上的 2 换掉，那是 set'}],
 done:'你让跑堂的傀儡从桌尾往桌头数。这回一个人也没漏。'},

{art:'方阵',unit:'单元四 · 二维数组',place:'智慧宫 · 棋盘坪',
 story:'棋盘坪上的傀儡站成横竖成行的方阵。点名的傀儡要走遍每一格。机关师说：“先定哪一排，再定这一排里的第几个。排在外，列在内，一排走完再换下一排。”',
 scroll:`<p>二维数组是“数组的数组”：${code('m[r][c]')}，先行后列。</p><ul><li>${code('m.length')} 是行数，${code('m[0].length')} 是列数。</li><li><strong>行优先遍历</strong>：外层循环走行，内层循环走列。</li><li>主对角线上的格子，行号等于列号。</li></ul>`,
 qs:[
 {st:'观测',q:`${code('int[][] m = new int[3][4];')} 之后，${code('m.length')} 和 ${code('m[0].length')} 各是多少？`,o:['3 和 4','4 和 3','12 和 4','3 和 12'],why:'第一个数是行数，第二个是每行的列数。m.length 数的是有几行。',bk:'把行和列记反了'},
 {st:'建模',q:'要一排一排地走遍方阵，两层循环怎么安排？',o:['外层走行，内层走列','外层走列，内层走行','只用一层循环走 12 次','外层内层都走行'],why:'外层固定一行，内层把这一行从头走到尾，然后外层换到下一行。',bk:'内外层写反，变成了一列一列地走'},
 {st:'推演',q:`3 × 3 的方阵里每一格存的是 ${code('r * c')}。主对角线上三个数之和是多少？`,o:['5','9','3','4'],why:'对角线上行号等于列号：0×0 + 1×1 + 2×2 = 0 + 1 + 4 = 5。',bk:'从 1 开始数行列，算成了 1 + 4 + 9'}],
 done:'点名的傀儡一排排走过去，十二只一只不落，一只不重。'},

{art:'归元',unit:'单元五 · 继承与递归',place:'智慧宫 · 机枢殿前',
 story:'永动使的傀儡站在机枢殿前，一刻不停地做着同一件事。它的指令只有一行，是一个循环，条件永远成立。全城的机括被它拖着空转，齿轮磨得发烫。“它不会累，不会错，也不会停，”永动使说，“这才是完美的造物。”机关师把刻刀递给你：“一个条件。你只能改一个条件。”',
 scroll:`<p><strong>继承</strong>：子类 ${code('extends')} 父类，可以重写父类的方法。调用哪个版本，看对象实际是什么，不看变量声明成什么。</p><ul><li><strong>递归</strong>是方法自己调用自己。它必须有<strong>基线条件</strong>，到了那里不再往下调用。</li><li>每次递归都要离基线条件更近一步。</li><li>循环也一样：条件必须有变成假的那一天。跳着走的变量，可能正好跳过你等的那个值。</li></ul>`,
 qs:[
 {st:'观测',q:`${code('Puppet')} 继承 ${code('Automaton')} 并重写了 ${code('act()')}。执行 ${code('Automaton a = new Puppet(); a.act();')} 时，运行的是哪个版本？`,o:['Puppet 的 act()','Automaton 的 act()','两个都运行','编译不通过'],why:'变量声明成父类，对象实际是子类。运行时按对象的实际类型找方法，这叫多态。',bk:'只看变量声明的类型'},
 {st:'建模',q:'一个递归方法要能停下来，必须有什么？',o:['基线条件：到了它就不再调用自己','一个 for 循环','至少两个参数','static 修饰符'],why:'没有基线条件，方法会一直调用自己，直到栈被撑爆。',bk:'写了递归却没有给它一个出口'},
 {st:'推演',q:`${code('int f(int n) { if (n &lt;= 1) return 1; return n * f(n − 1); }')}<br>${code('f(4)')} 返回多少？`,o:['24','10','4','1'],why:'4 × f(3) = 4 × 3 × f(2) = 4 × 3 × 2 × f(1) = 24。这是阶乘。',bk:'把逐层相乘当成了逐层相加'},
 {st:'破阵',q:`永动使的指令是 ${code('int n = 7; while (n != 0) n −= 2;')}。n 依次是 7、5、3、1、−1、−3……永远不等于 0。只改条件，怎样让它停机？`,o:[code('while (n &gt; 0)'),code('while (n != 2)'),code('while (n &lt; 8)'),code('while (true)')],why:'n 每次减 2，从奇数出发永远踩不到 0，也踩不到 2；它一直在变小，所以永远小于 8。改成大于 0，它减到 −1 时条件为假，就停了。',bk:'仍然等一个它会跳过的值，或者写了一个永远为真的条件'}],
 done:'刻刀落下，不等号变成了大于号。那只傀儡减到负一，手停在半空，第一次静了下来。全城的齿轮慢慢凉了。永动使看着它：“停下来……原来也是它该会的事。”'},
];

const A0 = [3, 1, 4, 1, 5], L0 = ['A', 'B', 'C', 'D', 'E'];
export const VIZ = [
 { sl: [0,20,7], draw(P, v) {P.set(-.5,20.5,-.5,10.5);P.axes();P.fn(x=>x/2,'line');for(let n=0;n<=20;n++)P.dot(n,Math.floor(n/2),n===v?'gold':'ink',n!==v);
  return LC(`${code(v+' / 2')} = ${Math.floor(v/2)}，${code(v+' % 2')} = ${v%2}，${code('(double) '+v+' / 2')} = ${(v/2).toFixed(1)}。<br>暗线是真正的一半，圆点是整数除法给出的结果：小数部分直接丢掉。`, `${code(v+' / 2')} = ${Math.floor(v/2)}, ${code(v+' % 2')} = ${v%2}, ${code('(double) '+v+' / 2')} = ${(v/2).toFixed(1)}.<br>The dim line is the true half; the dots are what integer division gives: the fractional part is simply dropped.`)} },
 { sl: [1,6,3], draw(P, v) {P.set(-.5,6.5,-1.2,2.2);cells(P,6,i=>i>=1&&i<v);
  return LC(`字符串 ${code('"jiqiao"')}，六格的位置是 0 到 5。<br>${code('substring(1, '+v+')')} 取位置 1 到 ${v-1}，得到 ${code('"'+'jiqiao'.substring(1,v)+'"')}。结束位置不含在内。`, `The string ${code('"jiqiao"')}: six slots at positions 0 to 5.<br>${code('substring(1, '+v+')')} takes positions 1 to ${v-1} and gives ${code('"'+'jiqiao'.substring(1,v)+'"')}. The end position is not included.`)} },
 { sl: [0,8,5], draw(P, v) {const s=(v>3?'A':v>1?'B':'')+(v>4?'C':'');P.set(-.5,8.5,-1,1);P.line(-.5,0,8.5,0,'line');for(const k of [1,3,4])P.line(k+.5,-.3,k+.5,.3,'seal');P.dot(v,0,'gold');
  return LC(`x = ${v}。红线是三道门槛（大于 1、大于 3、大于 4）。<br>第一组 if / else if 只走一条：${v>3?'接上 A':v>1?'接上 B':'都不成立'}。独立的 if：${v>4?'接上 C':'不成立'}。结果 ${code('"'+s+'"')}。`, `x = ${v}. The red lines are the three thresholds (greater than 1, 3 and 4).<br>The first if / else if group takes only one branch: ${v>3?'append A':v>1?'append B':'neither holds'}. The separate if: ${v>4?'append C':'does not hold'}. Result ${code('"'+s+'"')}.`)} },
 { sl: [1,6,3], draw(P, v) {P.set(-.5,4.5,-.5,6.5);for(let r=0;r<v;r++)for(let c=0;c<4;c++)P.dot(c+.5,5.5-r,'gold');
  return LC(`外层转 ${v} 圈，每圈内层转 4 圈。<br>最里面那句话执行 ${v} × 4 = ${v*4} 次。每个圆点是一次。`, `The outer loop makes ${v} laps, with 4 inner laps in each.<br>The innermost statement runs ${v} × 4 = ${v*4} times. Each dot is one run.`)} },
 { sl: [0,8,3], draw(P, v) {P.set(-.5,8.5,-1.2,2.2);cells(P,8,i=>i<v);
  return LC(`照同一张图纸造了 ${v} 只傀儡（金色的格子）。每只有自己的 ${code('power')}。<br>${code('static')} 的 ${code('count')} 全类只有一份，现在是 ${v}。`, `${v} puppets built from the same drawing (gold slots). Each has its own ${code('power')}.<br>The ${code('static')} ${code('count')} exists once for the whole class and is now ${v}.`)} },
 { sl: [0,4,0], draw(P, v) {const a=A0.slice();for(let i=1;i<=v;i++)a[i]+=a[i-1];P.set(-.5,5.5,-1,15.5);P.axes();a.forEach((x,i)=>P.rect(i+.1,0,.8,x));
  return LC(`循环走完 i = ${v}${v?'':'（还没开始）'}。数组现在是 {${a.join(', ')}}。<br>每一格加上前一格已经更新过的值，最后一格会变成全部之和 14。`, `The loop has finished i = ${v}${v?'':' (not started yet)'}. The array is now {${a.join(', ')}}.<br>Each slot adds the already-updated slot before it; the last slot ends up as the total, 14.`)} },
 { sl: [0,4,0], draw(P, v) {const b=L0.filter((x,i)=>i!==v);P.set(-.5,5.5,-1.5,3.5);cells(P,5,i=>i===v,1.5);cells(P,4,i=>i>=v,0);
  return LC(`上排是原来的表 [${L0.join(', ')}]，金色的是要撤走的位置 ${v}。<br>${code('remove('+v+')')} 之后是 [${b.join(', ')}]：下排金色的格子都往前挪了一位。`, `The top row is the original list [${L0.join(', ')}]; gold marks position ${v}, the one to be removed.<br>After ${code('remove('+v+')')} it is [${b.join(', ')}]: the gold slots in the bottom row have each moved up one place.`)} },
 { sl: [0,11,5], draw(P, v) {const r=Math.floor(v/4),c=v%4;P.set(-.5,4.5,-.5,3.5);for(let i=0;i<3;i++)cells(P,4,j=>i*4+j<=v,2-i);P.dot(c+.5,2.5-r,'seal');
  return LC(`行优先遍历的第 ${v+1} 步，走到 ${code('m['+r+']['+c+']')}。<br>金色是已经走过的格子：一排走完，才换下一排。`, `Step ${v+1} of the row-major traversal, at ${code('m['+r+']['+c+']')}.<br>Gold marks the squares already visited: one row is finished before the next begins.`)} },
 { sl: [0,10,4], draw(P, v) {P.set(-.5,10.5,-14,8);P.axes();for(let k=0;k<=v;k++)P.dot(k,7-2*k,7-2*k>0?'gold':'seal');
  return LC(`第 ${v} 圈之后 n = ${7-2*v}。${code('n != 0')} 仍然为真，傀儡继续转。<br>改成 ${code('n > 0')}：${7-2*v>0?'金点还在零上，接着转。':'红点已经落到零下，条件为假，停机。'}`, `After lap ${v}, n = ${7-2*v}. ${code('n != 0')} is still true and the puppet keeps turning.<br>Change it to ${code('n > 0')}: ${7-2*v>0?'the gold dot is still above zero, so it keeps turning.':'the red dot has dropped below zero, the condition is false, and it halts.'}`)} },
];
