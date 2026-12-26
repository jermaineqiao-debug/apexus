// 网站首页的脚本：语言切换、六个宗门的切换、画廊的前后翻页。
// 页面上两种语言的文字都在，显示哪一种由 <html lang> 决定；这里只负责改 lang 和记住选择（和游戏共用 apexus-lang）。
(function () {
  var root = document.documentElement, $ = function (id) { return document.getElementById(id); };

  // ---------- 语言 ----------
  $('lang').addEventListener('click', function () {
    var zh = !/^zh/i.test(root.lang); root.lang = zh ? 'zh-CN' : 'en';
    try { localStorage.setItem('apexus-lang', zh ? 'zh' : 'en'); } catch (e) {}
  });

  // ---------- 六个宗门 ----------
  var SECTS = [
    { img: 'jiange', title: ['Infinite Sword Pavilion', '无限剑阁'], region: ['Central Plains, on a snow peak', '中州，雪山之巅'],
      law: ['Calculus is swordsmanship here. A limit is where the blade is aimed, the Splitting Sword differentiates, and the Gathering Sword integrates.', '在这里，微积分就是剑法：极限是剑锋所指，析剑求导，聚剑求积。'],
      courses: ['AP Precalculus, AP Calculus AB, AP Calculus BC, Calculus III, Differential Equations, Linear Algebra', 'AP Precalculus、AP Calculus AB、AP Calculus BC、多元微积分、微分方程、线性代数'],
      mech: ['Each stele you light raises one of nine swords. Light all nine and they lift into a ring above the hall while the sea of cloud sinks away.', '每点亮一座碑，就有一柄剑升起；九座全亮，九剑升空成环，云海随之落下。'],
      alt: ['A snow-covered stone court with carved steles and a red timber hall, mountains behind.', '积雪的石坪上立着试炼碑，尽头是朱柱青瓦的大殿，背后是群山。'] },
    { img: 'leiyin', title: ['Thunderforge Citadel', '天工雷音堡'], region: ['The West, in red-rock desert', '西域，红岩戈壁'],
      law: ['Motion, fields and circuits are worked here the way a smith works metal. Lightning is something you draw down and put to use.', '在这里，运动、场和电路像铁一样被锻打；雷电是引下来用的。'],
      courses: ['AP Physics C: Mechanics, AP Physics C: Electricity and Magnetism', 'AP Physics C 力学、AP Physics C 电磁'],
      mech: ['Lightning masts light one by one and arcs jump between them. The sandstorm settles, and at the end all four masts strike the centre of the court.', '引雷柱一根根亮起，柱间电弧跳动；风沙落定，最后四根柱一齐劈向坪心。'],
      alt: ['A two-tier dark hall in a desert court, with lightning arcing from tall masts to the centre.', '戈壁中的坪台与两重檐的大殿，电弧从高柱劈向坪心。'] },
    { img: 'danding', title: ['Elemental Cauldron Sect', '元素丹鼎门'], region: ['Eastern Sea, on an island', '东海，海岛之上'],
      law: ['Chemistry is alchemy at the furnace: what reacts, how fast, and where the balance settles.', '在这里，化学就是炉前的丹道：什么会反应，反应多快，平衡停在哪里。'],
      courses: ['AP Chemistry', 'AP Chemistry'],
      mech: ['The furnace fire climbs from dull red to white, the steam thickens, and the tide draws back twice.', '炉火由暗红烧到白炽，炉汽渐浓，潮水两度退去。'],
      alt: ['An island court with a furnace at its centre and a tiered hall, the sea around it.', '海岛上的坪台，坪心是丹炉，四周是海。'] },
    { img: 'yaowang', title: ['Valley of the Medicine King', '万灵药王谷'], region: ['The South, in a green valley', '南疆，青山雾谷'],
      law: ['Cells, heredity and ecosystems are tended here like a medicine garden.', '在这里，细胞、遗传和生态像药圃一样被照料。'],
      courses: ['AP Biology', 'AP Biology'],
      mech: ['Blossom trees come into flower, moss spreads across the stone, and the herb racks fill.', '花树渐次开放，青苔爬上石面，药匾一架架晒满。'],
      alt: ['A mossy court among green misty mountains, with racks of drying herbs.', '青山雾谷里长着青苔的坪台，旁边是晒药的木架。'] },
    { img: 'jiqiao', title: ['City of Logic and Mechanism', '逻辑机巧城'], region: ['The North, among towers in the haze', '北境，雾中塔林'],
      law: ['Programs are mechanisms here. A loop is a gear train and an object is an automaton you build.', '在这里，程序就是机关：循环是齿轮，对象是亲手造出的机关偶。'],
      courses: ['AP Computer Science A', 'AP Computer Science A'],
      mech: ['Four giant gears start turning one after another and the lights come on in the towers.', '四只巨轮一只接一只转起来，塔上的灯一层层亮起。'],
      alt: ['A court in haze, with lit towers and giant gears beyond the hall.', '雾中的坪台，大殿之外是亮着灯的高塔和巨轮。'] },
    { img: 'tianji', title: ['Tower of Myriad Treasures', '万宝天机楼'], region: ['Heaven’s Ledger Isle', '天机岛'],
      law: ['Markets are read here on a great balance: trade-offs, supply and demand, and the margin.', '在这里，市场放在一座大天平上来读：取舍、供求与边际。'],
      courses: ['AP Economics, covering micro and macro', 'AP Economics（微观与宏观）'],
      mech: ['Lanterns light pair by pair and the great balance slowly comes level.', '灯笼一对对点亮，大天平慢慢持平。'],
      alt: ['A three-tier hall on an island court lined with lit lanterns, a great balance at the centre.', '海岛坪台上的三重檐大殿，两侧灯笼成排，坪心是一座大天平。'] }
  ];
  function put(el, pair) {   // 把一对中英文放进元素里，各占一个 span
    el.textContent = '';
    ['en', 'zh'].forEach(function (k, i) { var s = document.createElement('span'); s.className = k; s.textContent = pair[i]; el.appendChild(s); });
  }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#seals .seal')), img = $('sect-img');
  function show(i, focus) {
    var s = SECTS[i]; if (!s) return;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    img.src = 'site/img/' + s.img + '.jpg'; img.alt = /^zh/i.test(root.lang) ? s.alt[1] : s.alt[0];
    put($('sect-title'), s.title); put($('sect-region'), s.region); put($('sect-law'), s.law); put($('sect-courses'), s.courses); put($('sect-mech'), s.mech);
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show((i + 1) % tabs.length, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show((i + tabs.length - 1) % tabs.length, true); }
    });
  });
  show(0);

  // ---------- 画廊 ----------
  var gal = $('gallery');
  function step(d) { var f = gal.querySelector('figure'); if (f) gal.scrollBy({ left: d * (f.getBoundingClientRect().width + 18), behavior: 'smooth' }); }
  $('gal-prev').addEventListener('click', function () { step(-1); });
  $('gal-next').addEventListener('click', function () { step(1); });
  gal.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
})();
