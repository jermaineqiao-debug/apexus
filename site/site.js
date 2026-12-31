// 网站首页的脚本：语言切换、顶栏、十二处地方的切换、画面长卷的翻页、主视觉里轮换的画面、浮尘和实时游戏画面。
// 页面上两种语言的文字都在，显示哪一种由 <html lang> 决定；这里只负责改 lang 和记住选择（和游戏共用 apexus-lang）。
// 没有脚本时页面照样完整：主视觉是一张静态画面，十二处显示第一处。
(function () {
  var root = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var QS = new URLSearchParams(location.search);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ---------- 语言 ----------
  $('lang').addEventListener('click', function () {
    var zh = !/^zh/i.test(root.lang); root.lang = zh ? 'zh-CN' : 'en'; store('apexus-lang', zh ? 'zh' : 'en');
  });

  // ---------- 顶栏：离开页面顶端后加上底色 ----------
  var bar = $('bar');
  function onScroll() { bar.classList.toggle('solid', window.scrollY > 40); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- 十二处地方 ----------
  // 每处：图片名、法则的印、法则名、名字、文明与建筑、课程、为什么是这种文明、学的过程中世界怎么变。每项都是 [英文, 中文]。
  var LAW = { '数': ['Law of Number', '数之法则'], '力': ['Law of Force', '力之法则'], '质': ['Law of Matter', '质之法则'], '生': ['Law of Life', '生之法则'], '理': ['Law of Logic', '理之法则'], '势': ['Law of Trend', '势之法则'] };
  var PLACES = [
    { id: 'precalc', law: '数', title: ['The Ziggurat of the Sixty', '周天塔庙'], style: ['Mesopotamia · ziggurat of mud brick and blue glaze', '两河 · 泥砖塔庙与蓝釉砖门'], course: ['AP Precalculus', 'AP Precalculus'],
      tie: ['Babylonian scribes counted in sixties, which is why a circle has 360 degrees, and their astronomers tabulated the cycles of the sky.', '巴比伦人用六十进制计数，圆分三百六十度由此而来；他们的天文学家把天象的周期列成了表。'],
      mech: ['Nine swords rise around the court as you light the steles, and the lamp in the shrine at the top burns brighter.', '碑一座座亮起，九柄剑在坪边升起，塔顶神堂里的灯越来越亮。'] },
    { id: 'calc-ab', law: '数', title: ['The Infinite Sword Pavilion', '无限剑阁'], style: ['China · timber hall on a snow peak', '中州 · 雪山上的重檐大殿'], course: ['AP Calculus AB', 'AP Calculus AB'],
      tie: ['In the third century Liu Hui closed in on the circle with polygons of more and more sides, an early use of the idea of a limit.', '三世纪的刘徽用边数越来越多的多边形去逼近圆，这是极限想法的早期用法。'],
      mech: ['Each stele you light raises a sword. Light all nine and they lift into a ring above the hall while the sea of cloud sinks away.', '每点亮一座碑，就有一柄剑升起；九座全亮，九剑升空成环，云海随之落下。'] },
    { id: 'calc-bc', law: '数', title: ['The Endless Stepwell', '无尽阶井'], style: ['India · red sandstone stepwell and observatory', '印度 · 红砂岩的阶井与观星台'], course: ['AP Calculus BC', 'AP Calculus BC'],
      tie: ['Around 1400 Madhava of Kerala wrote sine, cosine and arctangent as infinite series, some two centuries before Europe did.', '1400 年前后，喀拉拉的马德哈瓦把正弦、余弦和反正切写成了无穷级数，比欧洲早约两百年。'],
      mech: ['Rows of oil lamps along the steps light up tier by tier.', '阶井上一排排油灯逐层点亮。'] },
    { id: 'calc3', law: '数', title: ['The Pyramid of Contours', '层云金字塔'], style: ['Maya · stepped pyramid above the cloud forest', '玛雅 · 云上雨林里的阶梯金字塔'], course: ['Calculus III', '多元微积分'],
      tie: ['Chosen for its shape, not its history: a stepped pyramid is a contour map built in stone.', '这里取的是形，不是史：阶梯金字塔就是用石头砌出来的等高线图。'],
      mech: ['The eyes of the two feathered serpents at the foot of the stair begin to glow, and firelight shows in the temple doors.', '台阶脚下两只羽蛇头的眼睛亮起来，顶上神庙的门里透出火光。'] },
    { id: 'diffeq', law: '数', title: ['The Academy of Flux', '流变学院'], style: ['Baroque Europe · academy with a clock tower', '巴洛克欧洲 · 带钟楼的学院'], course: ['Differential Equations', '微分方程'],
      tie: ['Huygens built the pendulum clock in 1656. The Bernoullis and Euler then made differential equations a subject of its own.', '惠更斯 1656 年造出摆钟；此后伯努利家族和欧拉把微分方程发展成了一门学问。'],
      mech: ['The hands of the tower clock move, and the windows light up floor by floor.', '钟楼上的指针在走，窗里的灯一层层亮起。'] },
    { id: 'linalg', law: '数', title: ['The Keep of Myriad Forms', '万象天守'], style: ['Japan · castle keep on a curved stone base', '日本 · 反弯石垣上的天守'], course: ['Linear Algebra', '线性代数'],
      tie: ['Seki Takakazu described determinants in 1683. In his day problems were painted on wooden tablets and hung up for others to solve.', '关孝和在 1683 年提出了行列式。那个年代的人把算题画在木板上挂出来，等别人来解。'],
      mech: ['Lamplight fills the lattice windows floor by floor while petals fall across the court.', '窗格里的灯火一层层亮起，花瓣落满坪台。'] },
    { id: 'phys-mech', law: '力', title: ['The Temple of Craft', '天工神殿'], style: ['Ancient Greece · Doric temple by the sea', '古希腊 · 海边的多立克神殿'], course: ['AP Physics C: Mechanics', 'AP Physics C 力学'],
      tie: ['Archimedes of Syracuse worked out the lever, buoyancy and the compound pulley.', '叙拉古的阿基米德弄清了杠杆、浮力和滑轮组。'],
      mech: ['Lightning masts light one by one, and the fire in the bronze braziers climbs.', '引雷柱一根根亮起，铜火盆里的火越烧越旺。'] },
    { id: 'phys-em', law: '力', title: ['Stormspire', '雷音尖塔'], style: ['Gothic · twin spires under storm cloud', '哥特式 · 阴云下的双塔'], course: ['AP Physics C: Electricity and Magnetism', 'AP Physics C 电磁'],
      tie: ['Franklin\'s lightning rod of 1752 went up on spires first, and Maxwell worked in the age of the Gothic Revival.', '富兰克林 1752 年的避雷针最先装上的就是尖塔；麦克斯韦的年代正盛行哥特复兴式建筑。'],
      mech: ['Stained glass brightens window by window, the rods on both spires charge, and at the end lightning strikes the court.', '彩窗一扇扇亮起，两座塔尖的引雷针蓄满电，最后雷电劈向坪心。'] },
    { id: 'chem', law: '质', title: ['The Temple of Khem', '炼金神庙'], style: ['Ancient Egypt · pylon gate and obelisks', '古埃及 · 塔门与方尖碑'], course: ['AP Chemistry', 'AP Chemistry'],
      tie: ['Alchemy took shape in Greek-speaking Egypt. One account traces the word chemistry to Khem, the Black Land.', '炼金术成形于希腊化时期的埃及；“化学”一词，一说就来自埃及的古名“黑土”。'],
      mech: ['The winged sun over the gate begins to shine, the tips of the obelisks catch the light, and the tide draws back twice.', '门楣上的翼日亮起来，方尖碑的尖顶泛出金光，潮水两度退去。'] },
    { id: 'bio', law: '生', title: ['The Hall of the World Tree', '世界树木殿'], style: ['The Norse north · stave hall beneath a giant tree', '北欧 · 巨树下的木板殿'], course: ['AP Biology', 'AP Biology'],
      tie: ['In 1735 Linnaeus of Uppsala gave living things their system of names. The tree comes from myth: the Norse world tree, standing here for the tree of life.', '1735 年，乌普萨拉的林奈为生物建立了分类命名的体系。那棵树取自神话：北欧的世界树，在这里代表生命之树。'],
      mech: ['Golden lights wake among the branches, the runes on the standing stones glow, and moss spreads over the court.', '枝叶间的金色光点醒过来，石上的符文发亮，青苔爬满坪台。'] },
    { id: 'csa', law: '理', title: ['The House of Wisdom', '智慧宫'], style: ['Islamic golden age · tiled gate, dome and towers', '伊斯兰黄金时代 · 琉璃门墙、穹顶与高塔'], course: ['AP Computer Science A', 'AP Computer Science A'],
      tie: ['The word algorithm comes from the name of al-Khwarizmi, who worked at the House of Wisdom in Baghdad in the ninth century.', '“算法”一词来自花拉子米的名字，他九世纪时在巴格达的智慧宫做学问。'],
      mech: ['Four giant gears start turning one after another, and light comes through the pierced screens.', '四只巨轮一只接一只转起来，花格窗里透出光。'] },
    { id: 'econ', law: '势', title: ['The Golden Market', '万宝金城'], style: ['West Africa · earthen towers on the great river', '西非 · 大河边的夯土高塔'], course: ['AP Economics, covering micro and macro', 'AP Economics（微观与宏观）'],
      tie: ['In 1324 Mansa Musa of Mali gave away so much gold in Cairo that, by the accounts of the time, its price stayed low for years.', '1324 年，马里的曼萨·穆萨在开罗散出的黄金之多，据当时的记载，让当地金价低了许多年。'],
      mech: ['Brass lamps light pair by pair and the great balance slowly comes level.', '铜灯一对对点亮，大天平慢慢持平。'] }
  ];
  function put(el, pair) {   // 把一对中英文放进元素里，各占一个 span
    el.textContent = '';
    ['en', 'zh'].forEach(function (k, i) { var s = document.createElement('span'); s.className = k; s.textContent = pair[i]; el.appendChild(s); });
  }
  function byId(id) { for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i]; return null; }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#seals .place')), bgs = [$('sbg-a'), $('sbg-b')], front = 0, cur = 0;
  function show(i, focus) {
    var s = PLACES[i]; if (!s) return;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    $('sect-glyph').textContent = s.law; put($('sect-title'), s.title); put($('sect-region'), [LAW[s.law][0] + ' · ' + s.style[0], LAW[s.law][1] + ' · ' + s.style[1]]);
    put($('sect-courses'), s.course); put($('sect-law'), s.tie); put($('sect-mech'), s.mech);
    if (i !== cur) {   // 背景：另一张图载入后再淡入，盖住当前这张
      var next = bgs[1 - front], prev = bgs[front], src = 'site/img/p-' + s.id + '.jpg'; cur = i; front = 1 - front;
      next.onload = function () { if (bgs[front] !== next) return; next.classList.add('on'); prev.classList.remove('on'); };
      next.src = src; if (next.complete && next.naturalWidth) next.onload();
    }
    if (focus) { tabs[i].focus(); if (tabs[i].scrollIntoView) tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('mouseenter', function () { new Image().src = 'site/img/p-' + PLACES[i].id + '.jpg'; });   // 指到就先取图，点下去时不用等
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show((i + 1) % tabs.length, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show((i + tabs.length - 1) % tabs.length, true); }
    });
  });
  show(0);

  // ---------- 画面长卷 ----------
  var film = $('film');
  function step(d) { var f = film.querySelector('figure'); if (f) film.scrollBy({ left: d * (f.getBoundingClientRect().width + 14), behavior: still ? 'auto' : 'smooth' }); }
  $('film-prev').addEventListener('click', function () { step(-1); });
  $('film-next').addEventListener('click', function () { step(1); });
  film.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });

  // ---------- 主视觉 ----------
  var hero = $('top'), frame = $('live'), snow = $('snow'), heroSeen = true, liveOn = false;

  // 静态画面每隔几秒换一处；实时画面开着的时候不换（那边自己在巡游，会告诉这里走到了哪一处）
  var SLIDES = ['phys-em', 'linalg', 'chem', 'bio', 'calc-ab', 'csa', 'phys-mech', 'calc3'], hs = [$('hero-a'), $('hero-b')], hf = 0, hi = 0;
  function heroSrc(id) { return id === 'phys-em' ? 'site/img/hero.jpg' : 'site/img/p-' + id + '.jpg'; }   // 第一处另有一张为主视觉取景的图：建筑偏右，给标题让出左边
  function where(id) { var p = byId(id); if (p) put($('where'), [p.title[0].replace(/^The /, '') + ' · ' + p.course[0], p.title[1] + ' · ' + p.course[1]]); }
  function slide() {
    if (liveOn || !heroSeen || document.hidden) return; var n = (hi + 1) % SLIDES.length, next = hs[1 - hf], prev = hs[hf];
    next.onload = function () { next.onload = null; hi = n; hf = 1 - hf; next.classList.add('on'); prev.classList.remove('on'); where(SLIDES[n]); };
    next.src = heroSrc(SLIDES[n]); if (next.complete && next.naturalWidth && next.onload) next.onload();
  }
  if (!still) setInterval(slide, 7000);

  // 浮尘：几十个慢慢飘的光点，放在哪一处的画面上都不违和。只在显示静态画面时画，离开主视觉就停
  (function () {
    if (still || !snow.getContext) return;
    var g = snow.getContext('2d'), W = 0, H = 0, flakes = [], raf = 0, last = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function size() { W = snow.clientWidth; H = snow.clientHeight; snow.width = W * dpr; snow.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, W * H / 26000)); flakes = []; for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .5 + Math.random() * 1.5, v: 5 + Math.random() * 12, w: Math.random() * 6.28, a: .12 + Math.random() * .34 }); }
    function tick(t) {
      raf = 0; if (!heroSeen || liveOn) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; g.clearRect(0, 0, W, H); g.fillStyle = '#ffe9c2';
      for (var i = 0; i < flakes.length; i++) { var f = flakes[i]; f.y += f.v * dt * (.5 + f.r / 2.8); f.w += dt * .9; f.x += (Math.sin(f.w) * 9 + 7) * dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } if (f.x > W + 4) f.x = -4;
        g.globalAlpha = f.a; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.2832); g.fill(); }
      raf = requestAnimationFrame(tick);
    }
    snow.kick = function () { if (!raf && heroSeen && !liveOn) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    addEventListener('resize', size); size(); snow.kick();
  })();

  // 实时画面：把游戏页以“只留画面”的方式嵌在主视觉后面。只在够格的电脑上开：桌面、鼠标、真显卡、网速不慢、没有要求减少动效。
  // 网址带 ?live=1 强制开，?live=0 强制关；点过“暂停”会记住。
  function canLive() {
    if (QS.get('live') === '1') return true;
    if (QS.get('live') === '0' || still || store('apexus-live') === 'off') return false;
    if (!matchMedia('(min-width: 1000px) and (pointer: fine)').matches) return false;
    var c = navigator.connection; if (c && (c.saveData || (c.downlink && c.downlink < 5))) return false;
    if ((navigator.hardwareConcurrency || 4) < 4) return false;
    try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false;
      var x = gl.getExtension('WEBGL_debug_renderer_info'), r = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '';
      if (/swiftshader|llvmpipe|software|basic render/i.test(r)) return false; } catch (e) { return false; }
    return true;
  }
  var supported = (function () { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
  var started = false;
  function startLive() { if (started) return; started = true; frame.src = 'play.html?attract=1'; }
  function stopLive() { started = false; liveOn = false; hero.classList.remove('live'); frame.src = 'about:blank'; if (snow.kick) snow.kick(); label(); where(SLIDES[hi]); }
  function label() { put($('live-toggle'), liveOn ? ['Pause', '暂停'] : ['Run the live scene', '开启实时画面']);
    put($('live-note'), liveOn ? ['The background is the game, running live in your browser', '背景就是游戏本身，正在你的浏览器里实时运行'] : ['The background can run the game live', '背景可以换成实时运行的游戏画面']); }
  addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || !e.data) return;
    if (e.data.apexus === 'attract-ready' && started) { liveOn = true; hero.classList.add('live'); label(); }
    else if (e.data.apexus === 'attract-site' && started) where(e.data.id);
    else if (e.data.apexus === 'attract-slow') stopLive();   // 这台电脑带不动：换回静态画面（不记成用户的选择）
  });
  $('live-toggle').addEventListener('click', function () {
    if (started) { store('apexus-live', 'off'); stopLive(); } else { store('apexus-live', 'on'); startLive(); }
  });
  if (supported && matchMedia('(min-width: 1000px)').matches && !still) { hero.classList.add('can-live'); label(); }
  if (canLive()) { if (document.readyState === 'complete') setTimeout(startLive, 600); else addEventListener('load', function () { setTimeout(startLive, 600); }); }

  // 主视觉离开视野时停掉里面的画面（隐藏的 iframe 不再渲染），回来再继续
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    heroSeen = es[0].isIntersecting; frame.style.display = heroSeen ? '' : 'none'; if (heroSeen && snow.kick) snow.kick();
  }, { threshold: 0.02 }).observe(hero);
})();
