// 网站首页的脚本：语言切换、顶栏、六个宗门的切换、画面长卷的翻页、主视觉里的飘雪和实时游戏画面。
// 页面上两种语言的文字都在，显示哪一种由 <html lang> 决定；这里只负责改 lang 和记住选择（和游戏共用 apexus-lang）。
// 没有脚本时页面照样完整：主视觉是一张静态画面，宗门显示第一个。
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

  // ---------- 六个宗门 ----------
  var SECTS = [
    { img: 'jiange', title: ['Infinite Sword Pavilion', '无限剑阁'], region: ['Central Plains, on a snow peak', '中州，雪山之巅'],
      law: ['Calculus is swordsmanship here. A limit is where the blade is aimed, the Splitting Sword differentiates, and the Gathering Sword integrates.', '在这里，微积分就是剑法：极限是剑锋所指，析剑求导，聚剑求积。'],
      courses: ['AP Precalculus, AP Calculus AB, AP Calculus BC, Calculus III, Differential Equations, Linear Algebra', 'AP Precalculus、AP Calculus AB、AP Calculus BC、多元微积分、微分方程、线性代数'],
      mech: ['Each stele you light raises one of nine swords. Light all nine and they lift into a ring above the hall while the sea of cloud sinks away.', '每点亮一座碑，就有一柄剑升起；九座全亮，九剑升空成环，云海随之落下。'] },
    { img: 'leiyin', title: ['Thunderforge Citadel', '天工雷音堡'], region: ['The West, in red-rock desert', '西域，红岩戈壁'],
      law: ['Motion, fields and circuits are worked here the way a smith works metal. Lightning is something you draw down and put to use.', '在这里，运动、场和电路像铁一样被锻打；雷电是引下来用的。'],
      courses: ['AP Physics C: Mechanics, AP Physics C: Electricity and Magnetism', 'AP Physics C 力学、AP Physics C 电磁'],
      mech: ['Lightning masts light one by one and arcs jump between them. The sandstorm settles, and at the end all four masts strike the centre of the court.', '引雷柱一根根亮起，柱间电弧跳动；风沙落定，最后四根柱一齐劈向坪心。'] },
    { img: 'danding', title: ['Elemental Cauldron Sect', '元素丹鼎门'], region: ['Eastern Sea, on an island', '东海，海岛之上'],
      law: ['Chemistry is alchemy at the furnace: what reacts, how fast, and where the balance settles.', '在这里，化学就是炉前的丹道：什么会反应，反应多快，平衡停在哪里。'],
      courses: ['AP Chemistry', 'AP Chemistry'],
      mech: ['The furnace fire climbs from dull red to white, the steam thickens, and the tide draws back twice.', '炉火由暗红烧到白炽，炉汽渐浓，潮水两度退去。'] },
    { img: 'yaowang', title: ['Valley of the Medicine King', '万灵药王谷'], region: ['The South, in a green valley', '南疆，青山雾谷'],
      law: ['Cells, heredity and ecosystems are tended here like a medicine garden.', '在这里，细胞、遗传和生态像药圃一样被照料。'],
      courses: ['AP Biology', 'AP Biology'],
      mech: ['Blossom trees come into flower, moss spreads across the stone, and the herb racks fill.', '花树渐次开放，青苔爬上石面，药匾一架架晒满。'] },
    { img: 'jiqiao', title: ['City of Logic and Mechanism', '逻辑机巧城'], region: ['The North, among towers in the haze', '北境，雾中塔林'],
      law: ['Programs are mechanisms here. A loop is a gear train and an object is an automaton you build.', '在这里，程序就是机关：循环是齿轮，对象是亲手造出的机关偶。'],
      courses: ['AP Computer Science A', 'AP Computer Science A'],
      mech: ['Four giant gears start turning one after another and the lights come on in the towers.', '四只巨轮一只接一只转起来，塔上的灯一层层亮起。'] },
    { img: 'tianji', title: ['Tower of Myriad Treasures', '万宝天机楼'], region: ['Heaven’s Ledger Isle', '天机岛'],
      law: ['Markets are read here on a great balance: trade-offs, supply and demand, and the margin.', '在这里，市场放在一座大天平上来读：取舍、供求与边际。'],
      courses: ['AP Economics, covering micro and macro', 'AP Economics（微观与宏观）'],
      mech: ['Lanterns light pair by pair and the great balance slowly comes level.', '灯笼一对对点亮，大天平慢慢持平。'] }
  ];
  function put(el, pair) {   // 把一对中英文放进元素里，各占一个 span
    el.textContent = '';
    ['en', 'zh'].forEach(function (k, i) { var s = document.createElement('span'); s.className = k; s.textContent = pair[i]; el.appendChild(s); });
  }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#seals .seal')), bgs = [$('sbg-a'), $('sbg-b')], front = 0, cur = 0;
  function show(i, focus) {
    var s = SECTS[i]; if (!s) return;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    put($('sect-title'), s.title); put($('sect-region'), s.region); put($('sect-law'), s.law); put($('sect-courses'), s.courses); put($('sect-mech'), s.mech);
    if (i !== cur) {   // 背景：另一张图载入后再淡入，盖住当前这张
      var next = bgs[1 - front], prev = bgs[front], src = 'site/img/' + s.img + '.jpg'; cur = i; front = 1 - front;
      next.onload = function () { if (bgs[front] !== next) return; next.classList.add('on'); prev.classList.remove('on'); };
      next.src = src; if (next.complete && next.naturalWidth) next.onload();
    }
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('mouseenter', function () { new Image().src = 'site/img/' + SECTS[i].img + '.jpg'; });   // 指到就先取图，点下去时不用等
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

  // 飘雪：只在显示静态画面时画，离开主视觉就停
  (function () {
    if (still || !snow.getContext) return;
    var g = snow.getContext('2d'), W = 0, H = 0, flakes = [], raf = 0, last = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function size() { W = snow.clientWidth; H = snow.clientHeight; snow.width = W * dpr; snow.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(220, W * H / 9000)); flakes = []; for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 2.2, v: 18 + Math.random() * 46, w: Math.random() * 6.28, a: .25 + Math.random() * .6 }); }
    function tick(t) {
      raf = 0; if (!heroSeen || liveOn) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; g.clearRect(0, 0, W, H); g.fillStyle = '#fff';
      for (var i = 0; i < flakes.length; i++) { var f = flakes[i]; f.y += f.v * dt * (.5 + f.r / 2.8); f.w += dt * .9; f.x += (Math.sin(f.w) * 14 + 22) * dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } if (f.x > W + 4) f.x = -4;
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
  function stopLive() { started = false; liveOn = false; hero.classList.remove('live'); frame.src = 'about:blank'; if (snow.kick) snow.kick(); label(); }
  function label() { put($('live-toggle'), liveOn ? ['Pause', '暂停'] : ['Run the live scene', '开启实时画面']);
    put($('live-note'), liveOn ? ['The background is the game, running live in your browser', '背景就是游戏本身，正在你的浏览器里实时运行'] : ['The background can run the game live', '背景可以换成实时运行的游戏画面']); }
  addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || !e.data) return;
    if (e.data.apexus === 'attract-ready' && started) { liveOn = true; hero.classList.add('live'); label(); }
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
