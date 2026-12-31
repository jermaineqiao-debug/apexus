// 阿佩克斯 · 各文明的建筑。场景里台基、石板地和九座碑是各处共有的；殿堂和围栏按文明各建一套，互不复用。
// 每个建筑函数返回一个 Group，坐标与中式殿堂相同：台基顶面 y = 1.5，台基前沿 z = -22，人能走到 z = -27.5。
// 现有：gothic（哥特式，雷音尖塔）、tenshu（日式天守，万象天守）。用到时才建，建好后只切换显隐。

export function makeArch(ctx) {
  const { THREE, M, mesh, box, cyl, lathe, merge, P, boxUV, uvMul, canvasTex, ph, retone, ih, state, MECH, OBST, GLOWS, TAU, fence } = ctx;
  const TY = 1.5, V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const shapeOf = pts => new THREE.Shape(pts.map(([x, y]) => V2(x, y)));
  const extrude = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 });
  const quad = (a, b, c, d, uv) => {   // 一个四边形（a b 在下，d c 在上），uv 可给四个角
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    const u = uv || [[0, 0], [1, 0], [1, 1], [0, 1]]; g.setAttribute('uv', new THREE.Float32BufferAttribute([...u[0], ...u[1], ...u[2], ...u[0], ...u[2], ...u[3]], 2)); g.computeVertexNormals(); return g;
  };
  const tri = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals(); return g; };
  const pyramid = (r, h) => new THREE.ConeGeometry(r, h, 4).rotateY(Math.PI / 4);
  const flat = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };   // 棱角分明的石件：按面算法线
  const glowM = (r, g, b, k) => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: new THREE.Color(r, g, b), emissiveIntensity: k, roughness: 0.6 });

  // ====================================================================
  // 哥特式：双塔立面、尖拱大门、玫瑰窗、飞扶壁、石尖顶。塔尖各立一根引雷针。
  /** 尖拱的轮廓点：两段圆弧，圆心在对侧起拱点（半宽 h），半径 R，起拱高 sp。自右下起逆时针到左下。 */
  const og = (h, R, sp, n = 10) => {
    const am = Math.acos(h / R), p = [[R - h, 0], [R - h, sp]];
    for (let i = 1; i <= n; i++) { const a = i / n * am; p.push([-h + R * Math.cos(a), sp + R * Math.sin(a)]); }
    for (let i = n - 1; i >= 0; i--) { const a = i / n * am; p.push([h - R * Math.cos(a), sp + R * Math.sin(a)]); }
    p.push([h - R, 0]); return p;
  };
  /** 一道拱券（门窗的石框）：内半径 R，厚 t，进深 d。立在 xy 平面上，向 +z 挤出。 */
  const ring = (h, R, t, sp, d) => extrude(shapeOf(og(h, R + t, sp).concat(og(h, R, sp).reverse())), d);
  const lancetTex = (seed, louver) => canvasTex(128, 512, (x, w, hh) => {
    x.clearRect(0, 0, w, hh); const sp = hh - w * 0.866 - 6; x.save(); x.beginPath(); x.moveTo(4, hh); x.lineTo(4, hh - sp);
    x.arc(w - 4, hh - sp, w - 8, Math.PI, Math.PI * 4 / 3, false); x.arc(4, hh - sp, w - 8, Math.PI * 5 / 3, Math.PI * 2, false); x.lineTo(w - 4, hh); x.closePath(); x.clip();
    if (louver) { x.fillStyle = '#0b0c10'; x.fillRect(0, 0, w, hh); for (let j = 0; j < 26; j++) { x.fillStyle = '#3b3f48'; x.fillRect(0, j * 20 + 6, w, 7); x.fillStyle = '#6a5a3a'; x.fillRect(0, j * 20 + 13, w, 2); } }
    else {
      const cols = ['#16306e', '#1d4fa0', '#7a1722', '#b8842a', '#1c5c62', '#243a8c', '#5a1a4a'];
      for (let j = 0; j < 34; j++) for (let i = 0; i < 9; i++) { const cx = i * 16 + (j % 2) * 8 - 4, cy = j * 16; x.fillStyle = cols[Math.floor(ih(i + seed * 13, j + seed * 7) * cols.length)]; x.beginPath(); x.moveTo(cx, cy - 9); x.lineTo(cx + 9, cy); x.lineTo(cx, cy + 9); x.lineTo(cx - 9, cy); x.closePath(); x.fill(); }
      x.strokeStyle = '#07080c'; x.lineWidth = 1.6; for (let k = -40; k < 60; k++) { x.beginPath(); x.moveTo(k * 16 - 4, 0); x.lineTo(k * 16 - 4 + hh, hh); x.stroke(); x.beginPath(); x.moveTo(k * 16 - 4, 0); x.lineTo(k * 16 - 4 - hh, hh); x.stroke(); }
      for (const [cy, r] of [[hh * 0.2, 20], [hh * 0.5, 15], [hh * 0.78, 15]]) { x.beginPath(); x.arc(w / 2, cy, r, 0, 7); x.fillStyle = '#d9b24a'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#07080c'; x.stroke(); x.beginPath(); x.arc(w / 2, cy, r * 0.45, 0, 7); x.fillStyle = '#8fd0ff'; x.fill(); }
      x.fillStyle = '#878c94'; x.fillRect(w / 2 - 4, hh * 0.3, 8, hh);   // 中梃
      for (let j = 1; j < 7; j++) { x.fillStyle = '#101216'; x.fillRect(0, hh * 0.3 + j * hh * 0.1, w, 3); }   // 横向的铁条
    }
    x.restore();
  });
  const roseTex = () => canvasTex(512, 512, (x, w) => {
    const c = w / 2; x.clearRect(0, 0, w, w); x.save(); x.beginPath(); x.arc(c, c, c - 2, 0, 7); x.clip(); x.fillStyle = '#0d1a44'; x.fillRect(0, 0, w, w);
    const cols = ['#1d4fa0', '#7a1722', '#16306e', '#b8842a', '#1c5c62', '#5a1a4a'];
    for (let ringI = 0; ringI < 5; ringI++) { const r0 = 40 + ringI * 43, r1 = r0 + 43, n = 12 * (ringI < 2 ? 1 : 2);
      for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; x.beginPath(); x.arc(c, c, r1, a0, a1); x.arc(c, c, r0, a1, a0, true); x.closePath(); x.fillStyle = cols[(i * 5 + ringI * 3 + Math.floor(ih(i, ringI + 40) * 2)) % cols.length]; x.fill(); x.lineWidth = 3; x.strokeStyle = '#07080c'; x.stroke(); } }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; x.beginPath(); x.arc(c + Math.cos(a) * 196, c + Math.sin(a) * 196, 30, 0, 7); x.fillStyle = i % 2 ? '#d9b24a' : '#8fd0ff'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#07080c'; x.stroke(); }
    x.beginPath(); x.arc(c, c, 40, 0, 7); x.fillStyle = '#d9b24a'; x.fill(); x.stroke(); x.beginPath(); x.arc(c, c, 17, 0, 7); x.fillStyle = '#e8f4ff'; x.fill();
    // 中心向外的几圈同心环：场线的图样
    x.strokeStyle = 'rgba(232,244,255,0.55)'; x.lineWidth = 2.5; for (const r of [70, 113, 156]) { x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); }
    x.restore();
  });
  const doorTex = () => canvasTex(256, 704, (x, w, hh) => {
    x.fillStyle = '#6c7078'; x.fillRect(0, 0, w, hh);   // 门楣以上：石面，三片盲窗
    x.fillStyle = '#3d4048'; for (const cx of [64, 128, 192]) { x.beginPath(); x.moveTo(cx - 22, 250); x.lineTo(cx - 22, 120); x.arc(cx + 22, 120, 44, Math.PI, Math.PI * 4 / 3); x.arc(cx - 22, 120, 44, Math.PI * 5 / 3, TAU); x.lineTo(cx + 22, 250); x.closePath(); x.fill(); }
    x.fillStyle = '#50545c'; x.fillRect(0, 262, w, 14);
    for (let i = 0; i < 2; i++) { const x0 = i * 128; x.fillStyle = '#2b1c12'; x.fillRect(x0 + 3, 280, 122, hh - 280);
      for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#332217' : '#27190f'; x.fillRect(x0 + 3 + k * 20.4, 280, 19.6, hh - 280); }
      x.fillStyle = '#0c0c0e'; for (const y of [330, 470, 610]) { x.fillRect(x0 + 3, y, 112, 9); x.beginPath(); x.arc(x0 + (i ? 14 : 114), y + 4, 12, 0, 7); x.fill(); }
      for (let k = 0; k < 5; k++) for (const y of [300, 400, 540, 670]) { x.beginPath(); x.arc(x0 + 16 + k * 24, y, 3, 0, 7); x.fill(); } }
    x.fillStyle = '#050505'; x.fillRect(w / 2 - 2, 280, 4, hh - 280);
  });
  const arcadeTex = () => canvasTex(512, 128, (x, w, hh) => {
    x.fillStyle = '#8f939a'; x.fillRect(0, 0, w, hh);
    for (let i = 0; i < 8; i++) { const cx = 32 + i * 64; x.beginPath(); x.moveTo(cx - 20, hh - 12); x.lineTo(cx - 20, 58); x.arc(cx + 20, 58, 40, Math.PI, Math.PI * 4 / 3); x.arc(cx - 20, 58, 40, Math.PI * 5 / 3, TAU); x.lineTo(cx + 20, hh - 12); x.closePath(); x.fillStyle = '#4b4f58'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#b4b8bf'; x.stroke(); }
    x.fillStyle = 'rgba(20,22,26,0.18)'; for (let i = 0; i < 500; i++) x.fillRect(Math.random() * w, Math.random() * hh, 1 + Math.random() * 6, 1 + Math.random() * 3);
  });

  function gothic() {
    const g = new THREE.Group(), b = new THREE.Group(), SC = 1.22, ZF = -29.2; b.scale.setScalar(SC); b.position.set(0, TY * (1 - SC), -28.5 * (1 - SC)); g.add(b);   // 本体绕正面墙脚放大，围栏不动。ZF 是   // 中间立面的外皮；两座塔的正面再靠前 0.7
    const stone = retone(ph('large_sandstone_blocks', { size: 3.2 }), 0.9, 0.16, [0.94, 0.965, 1.02]);   // 青灰的方石
    const trim = retone(ph('beige_wall_001', { size: 1.6 }), 0.95, 0.12, [0.95, 0.97, 1.03]);                // 线脚和花窗石条：细一些、浅一些
    const slate = retone(ph('clay_roof_tiles_03', { size: 1.25 }), 0.4, 0.05, [0.84, 0.92, 1.14]); slate.side = THREE.DoubleSide;   // 石板瓦
    const S = [], T = [], R = [], GL = [], LV = [];   // 方石、线脚、屋面、彩窗、钟楼的百叶
    const glass = new THREE.MeshStandardMaterial({ map: lancetTex(3), alphaTest: 0.5, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.6 }); glass.emissiveMap = glass.map;
    const louver = new THREE.MeshStandardMaterial({ map: lancetTex(1, true), alphaTest: 0.5, roughness: 0.9, emissive: new THREE.Color(1, 0.62, 0.3), emissiveIntensity: 0.1 }); louver.emissiveMap = louver.map;
    /** 一扇尖拱窗：石框突出墙面，玻璃贴在墙面上。(x, y, z) 是窗台中点，ry 是朝向，h 半宽，sp 起拱高。 */
    const lancet = (x, y, z, ry, h, sp, list = GL) => {
      const apex = sp + h * 2 * 0.866, fr = ring(h, h * 2, 0.2, sp, 0.3), gp = new THREE.PlaneGeometry(h * 2, apex).translate(0, apex / 2, 0.03), sill = box(h * 2 + 0.7, 0.2, 0.5).translate(0, -0.1, 0.2);
      for (const [geo, arr] of [[fr, T], [sill, T], [gp, list]]) { geo.rotateY(ry); geo.translate(x, y, z); arr.push(geo); }
    };
    // —— 中间立面：带大门洞和玫瑰窗洞的山墙 ——
    const W = 6.5, H = 15, HG = 21.5, hp = 2.2, spP = 4.4, RY = 11.7, RR = 2.45;
    const fs = shapeOf([[-W, 0], ...og(hp, hp * 2, spP).reverse(), [W, 0], [W, H], [0, HG], [-W, H]]); const hole = new THREE.Path(); hole.absarc(0, RY, RR, 0, TAU, true); fs.holes.push(hole);
    S.push(extrude(fs, 0.9).translate(0, TY, ZF - 0.9));
    T.push(ring(hp, hp * 2, 0.45, spP, 0.32).translate(0, TY, ZF));                                    // 门外的一道滴水拱
    for (let k = 0; k < 3; k++) { S.push(ring(hp, hp * 2 - 0.3 * (k + 1), 0.3, spP, 0.5).translate(0, TY, ZF - 0.42 * (k + 1)));   // 三层内收的门券，每层前面一根细柱
      for (const s of [-1, 1]) { const cx = s * (hp - 0.3 * k - 0.15), cz = ZF - 0.42 * k + 0.2; T.push(cyl(0.105, 0.105, spP - 0.55, 10).translate(cx, TY + (spP - 0.55) / 2 + 0.3, cz), box(0.3, 0.3, 0.3).translate(cx, TY + 0.15, cz), box(0.32, 0.26, 0.32).translate(cx, TY + spP - 0.12, cz)); } }
    const door = mesh(new THREE.PlaneGeometry(2.7, 7.2).translate(0, TY + 3.6, ZF - 1.3), new THREE.MeshStandardMaterial({ map: doorTex(), roughness: 0.8 }), { cast: false }); b.add(door);
    S.push(box(7.4, 0.15, 1.1).translate(0, TY + 0.075, ZF + 0.45), box(6.4, 0.15, 0.6).translate(0, TY + 0.225, ZF + 0.2));   // 门前两级台阶
    // 玫瑰窗：外圈线脚、辐条、花瓣小拱；玻璃在墙洞里
    T.push(new THREE.TorusGeometry(RR, 0.22, 10, 56).translate(0, TY + RY, ZF + 0.02), new THREE.TorusGeometry(0.72, 0.1, 8, 32).translate(0, TY + RY, ZF - 0.2), new THREE.TorusGeometry(1.55, 0.07, 6, 48).translate(0, TY + RY, ZF - 0.2));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; T.push(P(cyl(0.065, 0.065, 1.66, 6), Math.cos(a) * 1.55, TY + RY + Math.sin(a) * 1.55, ZF - 0.2, 0, 0, a - Math.PI / 2)); const b = (i + 0.5) / 12 * TAU; T.push(P(new THREE.TorusGeometry(0.5, 0.06, 6, 16, Math.PI), Math.cos(b) * 1.93, TY + RY + Math.sin(b) * 1.93, ZF - 0.2, 0, 0, b + Math.PI / 2)); }
    const rose = new THREE.MeshStandardMaterial({ map: roseTex(), roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.7 }); rose.emissiveMap = rose.map;
    b.add(mesh(new THREE.CircleGeometry(RR - 0.02, 56).translate(0, TY + RY, ZF - 0.4), rose, { cast: false }), mesh(box(5, 5, 0.2).translate(0, TY + RY, ZF - 0.75), new THREE.MeshStandardMaterial({ color: 0x06070a, roughness: 1 })));
    // 山墙：腰线、小尖窗、压顶和顶饰
    T.push(box(W * 2 + 0.3, 0.32, 1.2).translate(0, TY + H + 0.1, ZF - 0.4)); lancet(0, TY + H + 1.3, ZF, 0, 0.55, 1.5);
    const gl = Math.hypot(W, HG - H), ga = Math.atan2(HG - H, W); for (const s of [-1, 1]) T.push(P(box(gl + 0.5, 0.34, 1.15), s * W / 2, TY + (H + HG) / 2 + 0.16, ZF - 0.4, 0, 0, -s * ga));
    T.push(lathe([[0.3, 0], [0.34, 0.2], [0.2, 0.5], [0.32, 0.9], [0.14, 1.35], [0.001, 1.75]], 8).translate(0, TY + HG + 0.1, ZF - 0.4));
    // —— 中殿：高墙、陡屋面、屋脊上的小尖塔 ——
    const NZ0 = ZF - 0.9, NZ1 = -41.5, NL = NZ0 - NZ1, NC = (NZ0 + NZ1) / 2;
    S.push(box(W * 2, H, NL - 0.6).translate(0, TY + H / 2, NC - 0.3), tri([W, TY + H, NZ1], [-W, TY + H, NZ1], [0, TY + HG, NZ1]));
    for (const s of [-1, 1]) { const a = [s * (W + 0.5), TY + H - 0.35, NZ0 + 0.2], b = [s * (W + 0.5), TY + H - 0.35, NZ1 - 0.3], c = [0, TY + HG + 0.03, NZ1 - 0.3], d = [0, TY + HG + 0.03, NZ0 + 0.2], sl = Math.hypot(W + 0.5, HG - H + 0.38) / 1.5; R.push(quad(a, b, c, d, [[0, 0], [NL / 1.5, 0], [NL / 1.5, sl], [0, sl]])); }
    T.push(box(0.28, 0.34, NL + 0.4).translate(0, TY + HG + 0.12, NC), flat(new THREE.ConeGeometry(0.62, 7.5, 8)).translate(0, TY + HG + 4.6, NC - 1), box(0.95, 1.4, 0.95).translate(0, TY + HG + 0.6, NC - 1));
    // 侧廊、高窗、飞扶壁
    for (const s of [-1, 1]) {
      S.push(box(4.6, 7.5, 6.6).translate(s * 8.8, TY + 3.75, -38.2));
      R.push(quad([s * 11.4, TY + 7.4, -34.9], [s * 11.4, TY + 7.4, -41.6], [s * W, TY + 10.4, -41.6], [s * W, TY + 10.4, -34.9], [[0, 0], [4.5, 0], [4.5, 3.9], [0, 3.9]]));
      T.push(box(4.9, 0.26, 6.9).translate(s * 8.85, TY + 7.5, -38.2));
      for (const z of [-36.6, -39.9]) { lancet(s * 11.1, TY + 2.2, z, s * Math.PI / 2, 0.6, 2.4); lancet(s * W, TY + 10.9, z, s * Math.PI / 2, 0.55, 2.0); }
      for (const z of [-38.25, -41.3]) {
        S.push(box(1.15, 13.2, 1.25).translate(s * 12.0, TY + 6.6, z), box(1.4, 3.2, 1.5).translate(s * 12.0, TY + 1.6, z)); T.push(box(1.35, 0.24, 1.45).translate(s * 12.0, TY + 13.3, z), pyramid(0.72, 2.9).translate(s * 12.0, TY + 14.85, z));
        S.push(flat(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(s * 11.6, TY + 11.4, z), V3(s * 8.6, TY + 13.9, z), V3(s * 6.6, TY + 14.3, z)), 10, 0.3, 4, false)));
      }
    }
    // —— 双塔 ——
    const TH = 21, tips = [];
    for (const s of [-1, 1]) {
      const cx = s * 9.75, cz = -31.75, f = cz + 3.25;   // 塔身 6.5 见方，正面在 z = -28.5
      S.push(box(6.5, TH, 6.5).translate(cx, TY + TH / 2, cz));
      for (const [dx, dz] of [[-1, 1], [1, 1], [s, -1]]) { const bx = cx + dx * 3.2, bz = cz + dz * 3.2; S.push(box(1.3, 8, 1.3).translate(bx, TY + 4, bz), box(1.08, 7, 1.08).translate(bx, TY + 11.5, bz), box(0.86, 6, 0.86).translate(bx, TY + 18, bz)); T.push(pyramid(0.92, 0.9).translate(bx, TY + 8.4, bz), pyramid(0.76, 0.8).translate(bx, TY + 15.35, bz)); }
      for (const y of [7, 14, TH]) T.push(box(6.9, 0.3, 6.9).translate(cx, TY + y, cz));
      T.push(ring(0.85, 1.7, 0.24, 2.5, 0.3).translate(cx, TY, f)); b.add(mesh(new THREE.PlaneGeometry(1.7, 3.95).translate(cx, TY + 1.98, f + 0.04), new THREE.MeshStandardMaterial({ map: lancetTex(7, true), alphaTest: 0.5, color: 0x6b5138, roughness: 0.85 }), { cast: false }));   // 塔脚的小门
      lancet(cx, TY + 8.1, f, 0, 0.75, 3.3); lancet(s * 13, TY + 8.1, cz, s * Math.PI / 2, 0.75, 3.3);
      for (const o of [-1.3, 1.3]) { lancet(cx + o, TY + 15, f, 0, 0.62, 3.8, LV); lancet(s * 13, TY + 15, cz + o, s * Math.PI / 2, 0.62, 3.8, LV); lancet(cx + o, TY + 15, cz - 3.25, Math.PI, 0.62, 3.8, LV); }
      for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const px = cx + dx * 2.95, pz = cz + dz * 2.95; S.push(box(0.8, 2.4, 0.8).translate(px, TY + TH + 1.2, pz)); T.push(pyramid(0.62, 3.2).translate(px, TY + TH + 4.0, pz)); }
      for (const [dx, dz, w, d] of [[0, 1, 5.1, 0.3], [0, -1, 5.1, 0.3], [1, 0, 0.3, 5.1], [-1, 0, 0.3, 5.1]]) S.push(box(w, 1.0, d).translate(cx + dx * 3.1, TY + TH + 0.5, cz + dz * 3.1));
      S.push(flat(new THREE.ConeGeometry(3.1, 15.5, 8).rotateY(Math.PI / 8)).translate(cx, TY + TH + 7.75, cz));   // 八角石尖顶
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, lx = cx + Math.sin(a) * 2.2, lz = cz + Math.cos(a) * 2.2; S.push(P(box(0.9, 1.5, 0.8), lx, TY + TH + 2.6, lz, 0, a, 0)); T.push(P(pyramid(0.7, 1.1), lx, TY + TH + 3.9, lz, 0, a, 0)); }   // 尖顶脚下的小老虎窗
      T.push(lathe([[0.2, 0], [0.34, 0.25], [0.16, 0.6], [0.26, 0.95], [0.08, 1.3], [0.05, 1.5]], 10).translate(cx, TY + TH + 15.2, cz));
      const tm = glowM(0.4, 0.68, 1.0, 0.3), tp = mesh(new THREE.SphereGeometry(0.17, 14, 10), tm, { cast: false, receive: false }); tp.position.set(cx, TY + TH + 19.9, cz); tips.push(tm);
      b.add(mesh(cyl(0.03, 0.055, 3.3, 6).translate(cx, TY + TH + 18.3, cz), M.bronze), tp);
    }
    b.add(mesh(boxUV(merge(S)), stone), mesh(boxUV(merge(T.map(flat))), trim), mesh(merge(R), slate), mesh(merge(GL), glass, { cast: false }), mesh(merge(LV), louver, { cast: false }));
    // 围栏：矮石墙，墙面是一排盲拱，每隔几步一根带尖帽的石墩
    const am = new THREE.MeshStandardMaterial({ map: arcadeTex(), roughness: 0.95 });
    fence(g, len => { const r = new THREE.Group(), n = Math.max(1, Math.round(len / 4.3)), bay = len / n, A = [], B = [], C = [];
      A.push(P(box(len, 0.18, 0.54), len / 2, 0.09, 0), P(box(len, 0.74, 0.3), len / 2, 0.55, 0)); B.push(P(box(len, 0.12, 0.46), len / 2, 0.98, 0));
      for (let i = 0; i <= n; i++) { A.push(P(box(0.52, 1.32, 0.52), i * bay, 0.66, 0)); B.push(P(box(0.62, 0.1, 0.62), i * bay, 1.37, 0), P(pyramid(0.42, 0.5), i * bay, 1.67, 0)); }
      for (let i = 0; i < n; i++) { const L = bay - 0.6, pl = uvMul(new THREE.PlaneGeometry(L, 0.66), Math.max(1, Math.round(L / 1.9)) / 2, 1), xc = i * bay + bay / 2; C.push(P(pl, xc, 0.55, 0.152), P(pl, xc, 0.55, -0.152, 0, Math.PI, 0)); }
      r.add(mesh(boxUV(merge(A)), stone), mesh(boxUV(merge(B.map(flat))), trim), mesh(merge(C), am, { cast: false })); return r; });
    am.map.wrapS = THREE.RepeatWrapping;
    // 彩窗随点亮的碑一成成亮起来；塔尖的引雷针随进度蓄电，收尾时一闪一闪
    GLOWS.push(k => { glass.emissiveIntensity = 0.45 + 1.5 * k; rose.emissiveIntensity = 0.55 + 1.8 * k; louver.emissiveIntensity = 0.08 + 0.5 * k; });
    state.updates.push((dt, t) => { if (!g.visible) return; const p = MECH.p, f = MECH.fin; tips.forEach((m, i) => { m.emissiveIntensity = 0.25 + 3.2 * p + f * (1.5 + Math.sin(t * 11 + i * 2.1) * 1.5); }); });
    return g;
  }

  // ====================================================================
  // 日式天守：反弯的石垣、黑板壁与白灰墙、三重屋檐、入母屋顶、屋脊两端的金鯱。门旁挂着算额。
  /** 一圈屋檐：从檐口矩形（半宽 ex、ez，高 ey）收到墙根矩形（ix、iz，高 iy）。sag 是屋面的下凹，lift 是翼角起翘。返回几何体和求高度的函数。 */
  const skirt = (ex, ez, ey, ix, iz, iy, o = {}) => {
    const sag = o.sag ?? 0.3, lift = o.lift ?? 0.45, nu = o.nu || 14, nv = o.nv || 6, pos = [], uv = [], idx = [], SL = Math.hypot(ez - iz, iy - ey);
    const yAt = (v, l) => ey + (iy - ey) * v - sag * Math.sin(Math.PI * v) + lift * (1 - v) * (1 - v) * Math.abs(l * l * l);
    const at = (f, l, v) => { const hx = ex + (ix - ex) * v, hz = ez + (iz - ez) * v, y = yAt(v, l); return f === 0 ? [l * hx, y, hz] : f === 1 ? [-l * hx, y, -hz] : f === 2 ? [hx, y, -l * hz] : [-hx, y, l * hz]; };
    for (let f = 0; f < 4; f++) { const base = pos.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, l = i / nu * 2 - 1, p = at(f, l, v), half = f < 2 ? ex + (ix - ex) * v : ez + (iz - ez) * v; pos.push(...p); uv.push(l * half / 1.5, v * SL / 1.5); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const hips = []; for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const pts = []; for (let j = 0; j <= 8; j++) { const v = j / 8; pts.push(V3(sx * (ex + (ix - ex) * v), yAt(v, 1) + 0.1, sz * (ez + (iz - ez) * v))); } hips.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.15, 6, false), new THREE.SphereGeometry(0.2, 8, 6).translate(pts[0].x, pts[0].y + 0.04, pts[0].z)); }
    const edge = []; for (const f of [0, 1, 2, 3]) { const pts = []; for (let i = 0; i <= 12; i++) { const p = at(f, i / 12 * 2 - 1, 0); pts.push(V3(p[0], p[1] - 0.02, p[2])); } edge.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.085, 5, false)); }
    return { geo, hips, edge, yAt, at };
  };
  const boardTex = () => canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#1b1a19'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 8; i++) { x.fillStyle = ['#201f1d', '#191817', '#232120', '#1c1b1a'][i % 4]; x.fillRect(i * 32 + 1, 0, 30, hh); x.fillStyle = '#0a0a0a'; x.fillRect(i * 32, 0, 1.5, hh); } x.fillStyle = 'rgba(120,110,100,0.07)'; for (let i = 0; i < 400; i++) x.fillRect(Math.random() * w, Math.random() * hh, 1, 6 + Math.random() * 30); });
  const winTex = () => canvasTex(128, 128, (x, w, hh) => { x.fillStyle = '#e6e1d6'; x.fillRect(0, 0, w, hh); x.fillStyle = '#3a2c1a'; x.fillRect(9, 9, w - 18, hh - 18); x.fillStyle = '#e6e1d6'; for (let i = 0; i < 6; i++) x.fillRect(22 + i * 16.6, 9, 6, hh - 18); x.strokeStyle = '#1b1917'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, hh - 12); });
  const winGlow = () => canvasTex(128, 128, (x, w, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); x.fillStyle = '#fff'; x.fillRect(9, 9, w - 18, hh - 18); x.fillStyle = '#000'; for (let i = 0; i < 6; i++) x.fillRect(22 + i * 16.6, 9, 6, hh - 18); });
  const katoTex = () => canvasTex(128, 192, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.beginPath(); x.moveTo(8, hh); x.lineTo(8, 96); x.bezierCurveTo(8, 60, 30, 62, 40, 40); x.bezierCurveTo(48, 20, 58, 12, 64, 6); x.bezierCurveTo(70, 12, 80, 20, 88, 40); x.bezierCurveTo(98, 62, 120, 60, 120, 96); x.lineTo(120, hh); x.closePath(); x.fillStyle = '#17130f'; x.fill(); x.save(); x.clip(); x.fillStyle = '#a8854c'; x.fillRect(20, 30, 88, hh); x.fillStyle = '#17130f'; for (let i = 0; i < 5; i++) x.fillRect(32 + i * 16, 0, 4, hh); x.fillRect(0, 118, w, 5); x.restore(); x.lineWidth = 9; x.strokeStyle = '#17130f'; x.stroke(); });
  const rafterTex = () => canvasTex(64, 64, (x, w, hh) => { x.fillStyle = '#e9e5db'; x.fillRect(0, 0, w, hh); x.fillStyle = '#8d8779'; x.fillRect(0, 0, 14, hh); x.fillStyle = '#c9c4b8'; x.fillRect(14, 0, 6, hh); });
  const gateTex = () => canvasTex(256, 256, (x, w, hh) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#2a2019', '#241b14', '#2e231b'][i % 3]; x.fillRect(i * 32, 0, 32, hh); } x.fillStyle = '#0c0b0a'; for (const y of [26, 128, 228]) x.fillRect(0, y - 9, w, 18); for (let i = 0; i < 8; i++) for (const y of [26, 128, 228]) { x.beginPath(); x.arc(i * 32 + 16, y, 5, 0, 7); x.fillStyle = '#5a554c'; x.fill(); } x.fillStyle = '#050505'; x.fillRect(w / 2 - 2, 0, 4, hh); });
  /** 算额：木板上画着算题。kind 0 是算筹摆的三阶方阵，1 是三角形里的内切圆，2 是被方阵拉斜的格子。 */
  const sangakuTex = kind => canvasTex(256, 208, (x, w, hh) => {
    x.clearRect(0, 0, w, hh); x.beginPath(); x.moveTo(6, hh - 4); x.lineTo(6, 46); x.lineTo(w / 2, 4); x.lineTo(w - 6, 46); x.lineTo(w - 6, hh - 4); x.closePath(); x.fillStyle = '#b98f55'; x.fill(); x.save(); x.clip();
    x.strokeStyle = 'rgba(90,60,30,0.35)'; x.lineWidth = 1; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(0, i * 8 + Math.sin(i) * 3); x.bezierCurveTo(80, i * 8 + 5, 170, i * 8 - 5, w, i * 8 + 2); x.stroke(); } x.restore();
    x.lineWidth = 7; x.strokeStyle = '#3a2412'; x.stroke(); x.lineWidth = 3; x.strokeStyle = '#1c1410'; x.fillStyle = '#1c1410';
    if (kind === 0) { const N = [[2, 1, 3], [1, 4, 2], [3, 2, 5]]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const cx = 62 + c * 66, cy = 78 + r * 42, n = N[r][c], up = (r + c) % 2 === 0; for (let k = 0; k < Math.min(n, 5); k++) { if (up) x.fillRect(cx - (n - 1) * 5 + k * 10 - 1.5, cy - 13, 3, 26); else x.fillRect(cx - 14, cy - (n - 1) * 4 + k * 8 - 1.5, 28, 3); } } x.strokeRect(26, 54, 204, 132); }
    else if (kind === 1) { x.beginPath(); x.moveTo(40, 184); x.lineTo(216, 184); x.lineTo(128, 60); x.closePath(); x.stroke(); x.beginPath(); x.arc(128, 143, 40, 0, 7); x.stroke(); x.fillStyle = '#a02a1c'; x.beginPath(); x.arc(128, 86, 14, 0, 7); x.fill(); x.beginPath(); x.arc(74, 170, 12, 0, 7); x.fill(); x.beginPath(); x.arc(182, 170, 12, 0, 7); x.fill(); }
    else { x.lineWidth = 2; for (let i = 0; i <= 5; i++) { x.beginPath(); x.moveTo(50 + i * 26 + 40, 64); x.lineTo(50 + i * 26, 184); x.stroke(); x.beginPath(); x.moveTo(90 - i * 8, 64 + i * 24); x.lineTo(220 - i * 8, 64 + i * 24); x.stroke(); } x.strokeStyle = '#a02a1c'; x.lineWidth = 5; x.beginPath(); x.moveTo(50, 184); x.lineTo(76, 184); x.stroke(); x.beginPath(); x.moveTo(50, 184); x.lineTo(58, 160); x.stroke(); }
  });

  function tenshu() {
    const g = new THREE.Group(), b = new THREE.Group(), SC = 1.18, ZC = -35.2; b.scale.setScalar(SC); b.position.set(0, TY * (1 - SC), -28.6 * (1 - SC)); g.add(b);   // 本体绕石垣正面的墙脚放大；围栏和石灯笼不动
    const plaster = retone(ph('grey_plaster', { size: 2.6 }), 1.55, 0, [1, 0.99, 0.955]);                   // 白灰墙，留着旧墙的水渍
    const tile = retone(ph('clay_roof_tiles_03', { size: 1 }), 0.5, 0.05, [0.9, 0.95, 1.07]); tile.side = THREE.DoubleSide;   // 银灰的本瓦
    const wood = new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.82 }); wood.map.wrapS = wood.map.wrapT = THREE.RepeatWrapping;
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.7 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9b24a, metalness: 1, roughness: 0.3 }), red = new THREE.MeshStandardMaterial({ color: 0x8e2417, roughness: 0.5 });
    const soffit = new THREE.MeshStandardMaterial({ map: rafterTex(), roughness: 0.9, side: THREE.DoubleSide }); soffit.map.wrapS = soffit.map.wrapT = THREE.RepeatWrapping;
    const win = new THREE.MeshStandardMaterial({ map: winTex(), roughness: 0.8, emissive: new THREE.Color(1, 0.62, 0.3), emissiveIntensity: 0.1, emissiveMap: winGlow() });
    const kato = new THREE.MeshStandardMaterial({ map: katoTex(), alphaTest: 0.5, roughness: 0.8, emissive: new THREE.Color(1, 0.72, 0.38), emissiveIntensity: 0.4 }); kato.emissiveMap = kato.map;
    const PL = [], WD = [], TL = [], DK = [], SF = [], WN = [], KT = [], GD = [], RD = [];
    // —— 石垣：下缓上陡的反弯坡面 ——
    const BH = 5.5, bx = 13, bz = 6.6, tx = 10.6, tz = 4.9, NS = 9, lev = j => { const t = j / NS, k = Math.pow(1 - t, 1.9); return [tx + (bx - tx) * k, tz + (bz - tz) * k, TY + BH * t]; }, IS = [];
    for (let j = 0; j < NS; j++) { const [x0, z0, y0] = lev(j), [x1, z1, y1] = lev(j + 1); IS.push(quad([-x0, y0, ZC + z0], [x0, y0, ZC + z0], [x1, y1, ZC + z1], [-x1, y1, ZC + z1]), quad([x0, y0, ZC - z0], [-x0, y0, ZC - z0], [-x1, y1, ZC - z1], [x1, y1, ZC - z1]), quad([x0, y0, ZC + z0], [x0, y0, ZC - z0], [x1, y1, ZC - z1], [x1, y1, ZC + z1]), quad([-x0, y0, ZC - z0], [-x0, y0, ZC + z0], [-x1, y1, ZC + z1], [-x1, y1, ZC - z1])); }
    IS.push(box(tx * 2 + 0.3, 0.22, tz * 2 + 0.3).translate(0, TY + BH + 0.05, ZC)); b.add(mesh(boxUV(merge(IS)), M.wall));
    // —— 一层楼：下半黑板壁，上半白灰墙开一排连子窗；上面一圈屋檐 ——
    const floor = (hx, hz, y0, h, wins) => {
      WD.push(boxUV(box(hx * 2, h * 0.56, hz * 2).translate(0, y0 + h * 0.28, ZC))); PL.push(box(hx * 2 - 0.1, h * 0.44, hz * 2 - 0.1).translate(0, y0 + h * 0.78, ZC)); DK.push(box(hx * 2 + 0.16, 0.14, hz * 2 + 0.16).translate(0, y0 + h * 0.56, ZC));
      if (wins) { const wy = y0 + h * 0.77, ww = 1.15, wh = h * 0.3, nx = Math.max(2, Math.floor(hx * 2 / 2.3)), nz = Math.max(1, Math.floor(hz * 2 / 2.4));
        for (let i = 0; i < nx; i++) { const x = (i + 0.5) / nx * hx * 2 - hx; for (const s of [1, -1]) WN.push(P(new THREE.PlaneGeometry(ww, wh), x, wy, ZC + s * (hz - 0.04), 0, s > 0 ? 0 : Math.PI, 0)); }
        for (let i = 0; i < nz; i++) { const z = (i + 0.5) / nz * hz * 2 - hz; for (const s of [1, -1]) WN.push(P(new THREE.PlaneGeometry(ww, wh), s * (hx - 0.04), wy, ZC + z, 0, s * Math.PI / 2, 0)); } }
    };
    const eave = (ex, ez, ey, ix, iz, iy, o) => { const k = skirt(ex, ez, ey, ix, iz, iy, o), u = skirt(ex - 0.06, ez - 0.06, ey - 0.13, ix, iz, ey - 0.13, { sag: 0, lift: (o && o.lift) ?? 0.45, nu: 10, nv: 1 }); k.geo.translate(0, 0, ZC); u.geo.translate(0, 0, ZC); TL.push(k.geo, ...k.hips.map(h => h.translate(0, 0, ZC))); DK.push(...k.edge.map(h => h.translate(0, 0, ZC))); SF.push(uvMul(u.geo, 5, 1)); return k; };
    const Y1 = TY + BH + 0.16;
    floor(10.2, 4.6, Y1, 3.6, true); const r1 = eave(12.5, 6.9, Y1 + 3.1, 8.2, 3.6, Y1 + 5.2);
    floor(8.2, 3.6, Y1 + 5.0, 3.4, true); eave(10.3, 5.7, Y1 + 7.9, 6.1, 2.7, Y1 + 9.9);
    // 顶层：白灰墙开火灯窗，四面一圈回廊和朱漆栏杆
    const Y3 = Y1 + 9.7, hx3 = 6.0, hz3 = 2.6, H3 = 3.2; PL.push(box(hx3 * 2, H3, hz3 * 2).translate(0, Y3 + H3 / 2, ZC)); DK.push(box(hx3 * 2 + 0.16, 0.16, hz3 * 2 + 0.16).translate(0, Y3 + 0.5, ZC), box(hx3 * 2 + 0.16, 0.16, hz3 * 2 + 0.16).translate(0, Y3 + H3 - 0.2, ZC));
    for (const x of [-3.6, -1.2, 1.2, 3.6]) for (const s of [1, -1]) KT.push(P(new THREE.PlaneGeometry(1.25, 1.9), x, Y3 + 1.55, ZC + s * (hz3 + 0.03), 0, s > 0 ? 0 : Math.PI, 0)); for (const s of [1, -1]) KT.push(P(new THREE.PlaneGeometry(1.25, 1.9), s * (hx3 + 0.03), Y3 + 1.55, ZC, 0, s * Math.PI / 2, 0));
    DK.push(box(hx3 * 2 + 2.2, 0.16, hz3 * 2 + 2.2).translate(0, Y3 + 0.34, ZC));
    for (const [w, d, px, pz] of [[hx3 * 2 + 2.1, 0.09, 0, hz3 + 1.02], [hx3 * 2 + 2.1, 0.09, 0, -hz3 - 1.02], [0.09, hz3 * 2 + 2.1, hx3 + 1.02, 0], [0.09, hz3 * 2 + 2.1, -hx3 - 1.02, 0]]) { RD.push(box(w, 0.09, d).translate(px, Y3 + 1.22, ZC + pz), box(w, 0.07, d).translate(px, Y3 + 0.86, ZC + pz)); const n = Math.round(Math.max(w, d) / 1.35); for (let i = 0; i <= n; i++) { const t = i / n - 0.5, qx = px + (w > d ? t * w : 0), qz = pz + (w > d ? 0 : t * d); RD.push(box(0.1, 0.9, 0.1).translate(qx, Y3 + 0.85, ZC + qz)); GD.push(pyramid(0.09, 0.12).translate(qx, Y3 + 1.36, ZC + qz)); } }
    // —— 入母屋顶：下面一圈檐，上面两坡，两头是山花；正脊两端立金鯱 ——
    const EY = Y3 + H3 - 0.45, ex = 8.4, ez = 5.0, mx = 5.3, mz = 2.4, RYd = EY + 3.9, YM = EY + (RYd - EY) * (1 - mz / ez);
    eave(ex, ez, EY, mx, mz, YM, { sag: 0.14, lift: 0.5 });
    for (const s of [1, -1]) { const n = 5, pos = [], uv = [], idx = []; for (let j = 0; j <= n; j++) { const v = j / n, z = s * mz * (1 - v), y = YM + (RYd - YM) * v - 0.1 * Math.sin(Math.PI * v); pos.push(-mx, y, ZC + z, mx, y, ZC + z); uv.push(0, v * 2, mx * 2 / 1.5, v * 2); } for (let j = 0; j < n; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); TL.push(q); }
    for (const s of [1, -1]) { const gx = s * (mx - 0.45); PL.push(tri([gx, YM - 0.05, ZC + s * mz], [gx, YM - 0.05, ZC - s * mz], [gx, RYd - 0.1, ZC])); const bl = Math.hypot(mz, RYd - YM) + 0.5, ba = Math.atan2(RYd - YM, mz);
      for (const q of [1, -1]) DK.push(P(box(0.16, 0.34, bl), s * (mx - 0.1), (YM + RYd) / 2 + 0.1, ZC + q * mz / 2, q * ba, 0, 0)); GD.push(P(lathe([[0.001, 0], [0.2, 0.12], [0.24, 0.34], [0.12, 0.52], [0.001, 0.6]], 8), s * (mx - 0.02), RYd - 0.95, ZC, 0, 0, s * -Math.PI / 2).scale(1, 1, 1)); }
    TL.push(box(mx * 2 + 0.3, 0.42, 0.5).translate(0, RYd + 0.12, ZC), P(cyl(0.2, 0.2, mx * 2 + 0.5, 8), 0, RYd + 0.42, ZC, 0, 0, Math.PI / 2));
    const fish = new THREE.Shape(); fish.moveTo(0, 0); fish.lineTo(0.66, 0); fish.quadraticCurveTo(0.8, 0.32, 0.54, 0.56); fish.quadraticCurveTo(0.3, 0.9, 0.38, 1.26); fish.lineTo(0.68, 1.7); fish.lineTo(0.32, 1.5); fish.lineTo(0.14, 1.86); fish.lineTo(0.04, 1.36); fish.quadraticCurveTo(-0.1, 0.7, 0, 0);
    for (const s of [1, -1]) { const f = extrude(fish, 0.24).translate(0, 0, -0.12); if (s < 0) f.rotateY(Math.PI); GD.push(f.translate(s * (mx - 0.35), RYd + 0.55, ZC)); }
    // 一重檐正面的千鸟破风：一个小山花压在屋面上
    { const zf = 5.6, v = (6.9 - zf) / (6.9 - 3.6), y0 = r1.yAt(v, 0) - 0.15, hw = 2.9, hh = 2.1, zb = 3.2;
      PL.push(tri([-hw + 0.3, y0, ZC + zf - 0.02], [hw - 0.3, y0, ZC + zf - 0.02], [0, y0 + hh - 0.2, ZC + zf - 0.02]));
      for (const s of [1, -1]) { TL.push(quad([s * (hw + 0.35), y0 - 0.2, ZC + zf + 0.35], [s * (hw + 0.35), y0 - 0.2, ZC + zb], [0, y0 + hh, ZC + zb], [0, y0 + hh, ZC + zf + 0.35], [[0, 0], [1.6, 0], [1.6, 2.4], [0, 2.4]])); const bl = Math.hypot(hw + 0.35, hh + 0.2), ba = Math.atan2(hh + 0.2, hw + 0.35); DK.push(P(box(bl, 0.3, 0.16), s * (hw + 0.35) / 2, y0 + hh / 2 - 0.05, ZC + zf + 0.3, 0, 0, -s * ba)); }
      TL.push(P(cyl(0.15, 0.15, zf - zb + 0.5, 8), 0, y0 + hh + 0.1, ZC + (zf + zb) / 2 + 0.2, Math.PI / 2, 0, 0)); GD.push(P(lathe([[0.001, 0], [0.18, 0.1], [0.22, 0.3], [0.1, 0.46], [0.001, 0.52]], 8), 0, y0 + hh - 0.75, ZC + zf + 0.38, Math.PI / 2, 0, 0)); }
    // —— 石垣前的门：两堵白灰袖墙、门楣、小切妻顶、包铁的门扇 ——
    const GZ = ZC + bz - 0.05, gate = mesh(new THREE.PlaneGeometry(4.2, 3.3).translate(0, TY + 1.65, GZ + 0.02), new THREE.MeshStandardMaterial({ map: gateTex(), roughness: 0.85 }), { cast: false }); b.add(gate);
    for (const s of [1, -1]) { PL.push(box(0.5, 3.5, 2.2).translate(s * 2.35, TY + 1.75, GZ - 1.0)); DK.push(box(0.34, 3.6, 0.34).translate(s * 2.28, TY + 1.8, GZ + 0.12)); }
    DK.push(box(5.4, 0.34, 0.4).translate(0, TY + 3.52, GZ + 0.12));
    for (const s of [1, -1]) TL.push(P(box(6.6, 0.1, 1.9), 0, TY + 4.25, GZ - 0.2 + s * 0.82, s * 0.42, 0, 0)); TL.push(P(cyl(0.13, 0.13, 6.8, 8), 0, TY + 4.66, GZ - 0.2, 0, 0, Math.PI / 2)); PL.push(box(5.2, 0.62, 1.5).translate(0, TY + 3.95, GZ - 0.25));
    // —— 算额架：门左手边，一个带小檐的木架，挂三块算额 ——
    { const sx = -6.6, sz = GZ + 0.45; for (const s of [-1, 1]) DK.push(box(0.16, 2.7, 0.16).translate(sx + s * 1.75, TY + 1.35, sz)); DK.push(box(3.9, 0.14, 0.2).translate(sx, TY + 2.62, sz), box(3.5, 0.09, 0.1).translate(sx, TY + 1.0, sz));
      for (const s of [1, -1]) TL.push(P(box(4.3, 0.07, 0.62), sx, TY + 2.92, sz + s * 0.27, s * 0.44, 0, 0));
      for (let i = 0; i < 3; i++) { const m = new THREE.MeshStandardMaterial({ map: sangakuTex(i), alphaTest: 0.5, roughness: 0.75, side: THREE.DoubleSide }), t = mesh(new THREE.PlaneGeometry(0.98, 0.8), m); t.position.set(sx - 1.1 + i * 1.1, TY + 1.88 - (i % 2) * 0.1, sz + 0.02); t.rotation.z = (i - 1) * 0.03; b.add(t); } }
    // —— 石灯笼：台基前沿左右各一盏 ——
    const lampM = glowM(1.0, 0.62, 0.26, 1.4), LS = [], LG = [];
    for (const s of [-1, 1]) { const lx = s * 7.6, lz = -23.3; LS.push(P(cyl(0.44, 0.52, 0.2, 6), lx, TY + 0.1, lz), P(cyl(0.14, 0.17, 1.15, 10), lx, TY + 0.78, lz), P(cyl(0.4, 0.18, 0.18, 6), lx, TY + 1.44, lz), P(box(0.44, 0.42, 0.44), lx, TY + 1.74, lz), P(new THREE.ConeGeometry(0.66, 0.36, 6), lx, TY + 2.13, lz), P(lathe([[0.08, 0], [0.13, 0.08], [0.06, 0.2], [0.001, 0.3]], 8), lx, TY + 2.3, lz));
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; LG.push(P(new THREE.PlaneGeometry(0.24, 0.24), lx + Math.sin(a) * 0.225, TY + 1.74, lz + Math.cos(a) * 0.225, 0, a, 0)); } OBST.push([lx, lz, 0.75, 'tenshu']); }
    g.add(mesh(boxUV(merge(LS.map(flat))), M.block), mesh(merge(LG), lampM, { cast: false, receive: false }));
    b.add(mesh(boxUV(merge(PL)), plaster), mesh(merge(WD), wood), mesh(merge(TL), tile), mesh(merge(DK), dark), mesh(merge(SF), soffit, { cast: false }), mesh(merge(WN), win, { cast: false }), mesh(merge(KT), kato, { cast: false }), mesh(merge(GD), gold), mesh(merge(RD), red));
    // 围栏：筑地塀。石脚、白灰墙身、木柱、瓦顶
    fence(g, len => { const r = new THREE.Group(), n = Math.max(1, Math.round(len / 3.1)), bay = len / n, A = [P(box(len, 0.24, 0.52), len / 2, 0.12, 0)], B = [P(box(len, 0.7, 0.32), len / 2, 0.59, 0)], C = [], D = [];
      for (const s of [1, -1]) C.push(P(box(len + 0.2, 0.06, 0.4), len / 2, 1.06, s * 0.17, s * 0.5, 0, 0)); C.push(P(cyl(0.075, 0.075, len + 0.2, 6), len / 2, 1.17, 0, 0, 0, Math.PI / 2));
      for (let i = 0; i <= n; i++) D.push(P(box(0.17, 0.74, 0.38), i * bay, 0.6, 0));
      r.add(mesh(boxUV(merge(A)), M.block), mesh(boxUV(merge(B)), plaster), mesh(merge(C), tile), mesh(merge(D), dark)); return r; });
    // 窗里的灯火随点亮的碑一成成亮起来
    GLOWS.push(k => { win.emissiveIntensity = 0.05 + 0.75 * k * k; kato.emissiveIntensity = 0.1 + 0.9 * k * k; lampM.emissiveIntensity = 0.9 + 1.6 * k; });
    return g;
  }

  // ====================================================================
  // 以下各座共用的小工具
  const mat = (slug, size, gain, sat, tint, o) => retone(ph(slug, Object.assign({ size }, o || {})), gain, sat, tint);
  const rw = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const metal = (c, r = 0.35) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r });
  const paint = (c, r = 0.8, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o || {}));
  const decal = (t, o) => new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.85 }, o || {}));
  /** 建筑本体放进一个内层组，绕正面墙脚（z = zf）整体放大 SC 倍；围栏留在外层不放大。 */
  const body = (g, SC, zf) => { const b = new THREE.Group(); b.scale.setScalar(SC); b.position.set(0, TY * (1 - SC), zf * (1 - SC)); g.add(b); return b; };
  /** 棱台：底面半宽 (hx, hz)、中心 (cx, y0, cz)，高 h，四面各向内收 inset（负数就是上大下小）。带顶面。 */
  const taper = (hx, hz, y0, h, inset, cx = 0, cz = 0) => { const tx = hx - inset, tz = hz - inset, y1 = y0 + h;
    return [quad([cx - hx, y0, cz + hz], [cx + hx, y0, cz + hz], [cx + tx, y1, cz + tz], [cx - tx, y1, cz + tz]), quad([cx + hx, y0, cz - hz], [cx - hx, y0, cz - hz], [cx - tx, y1, cz - tz], [cx + tx, y1, cz - tz]),
      quad([cx + hx, y0, cz + hz], [cx + hx, y0, cz - hz], [cx + tx, y1, cz - tz], [cx + tx, y1, cz + tz]), quad([cx - hx, y0, cz - hz], [cx - hx, y0, cz + hz], [cx - tx, y1, cz + tz], [cx - tx, y1, cz - tz]),
      quad([cx - tx, y1, cz + tz], [cx + tx, y1, cz + tz], [cx + tx, y1, cz - tz], [cx - tx, y1, cz - tz])]; };
  /** 半圆拱的轮廓点：半宽 h，起拱高 sp。自右下起逆时针到左下。 */
  const ra = (h, sp, n = 14) => { const p = [[h, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; p.push([h * Math.cos(a), sp + h * Math.sin(a)]); } p.push([-h, 0]); return p; };
  /** 一堵开了拱洞的墙：从 x0 到 x1、高 H，ops 是 [洞中心 x, 轮廓点]（按 x 从小到大）。向 +z 挤出 depth。 */
  const arcadeWall = (x0, x1, H, ops, depth, holes) => { const p = [[x0, 0]]; for (const [cx, pts] of ops) for (const [x, y] of pts.slice().reverse()) p.push([cx + x, y]); p.push([x1, 0], [x1, H], [x0, H]); const sh = shapeOf(p);
    for (const [cx, y0, pts] of holes || []) sh.holes.push(new THREE.Path(pts.map(([x, y]) => V2(cx + x, y0 + y)))); return extrude(sh, depth); };   // holes 是不贴地的洞：[中心 x, 洞底高, 轮廓点]
  /** 两坡顶：屋脊沿 z。檐口半宽 hx、檐高 y0、脊高 y1，z 从 z0（正面）到 z1，四周挑出 over。 */
  const gable = (hx, y0, y1, z0, z1, over = 0.4) => { const sl = Math.hypot(hx + over, y1 - y0) / 1.5, L = (z0 - z1 + over * 2) / 1.5, ye = y0 - over * (y1 - y0) / hx; return [1, -1].map(s => quad([s * (hx + over), ye, z0 + over], [s * (hx + over), ye, z1 - over], [0, y1, z1 - over], [0, y1, z0 + over], [[0, 0], [L, 0], [L, sl], [0, sl]])); };
  /** 一圈矮围墙：墙身、压顶、墩子；face 是贴在墙两面的花纹，top 给墩顶的小件，extra 可再加东西。 */
  const lowWall = (g, o) => fence(g, len => { const r = new THREE.Group(), n = Math.max(1, Math.round(len / (o.bay || 4))), bay = len / n, ch = o.ch || 0.12, A = [P(box(len, o.h, o.t), len / 2, o.h / 2, 0)], B = [P(box(len, ch, o.t + 0.14), len / 2, o.h + ch / 2, 0)], C = [];
    for (let i = 0; i <= n; i++) { A.push(P(box(o.pw, o.ph, o.pw), i * bay, o.ph / 2, 0)); if (o.top) C.push(P(o.top(), i * bay, o.ph, 0)); }
    r.add(mesh(boxUV(merge(A)), o.mat), mesh(boxUV(merge(B)), o.capMat || o.mat)); if (C.length) r.add(mesh(merge(C.map(flat)), o.topMat || o.capMat || o.mat));
    if (o.face) { const F = []; for (let i = 0; i < n; i++) { const L = bay - o.pw - 0.1, pl = uvMul(new THREE.PlaneGeometry(L, o.h - 0.16), Math.max(1, Math.round(L / (o.faceW || 2))), 1), xc = i * bay + bay / 2; F.push(P(pl, xc, o.h / 2 + 0.02, o.t / 2 + 0.008), P(pl, xc, o.h / 2 + 0.02, -o.t / 2 - 0.008, 0, Math.PI, 0)); } r.add(mesh(merge(F), o.face, { cast: false })); }
    if (o.extra) o.extra(r, len, n, bay); return r; });
  /** 火盆：铜盆和一团火。返回火的材质，随进度和时间明灭。 */
  const brazier = (grp, x, y, z, k = 1) => { const fm = glowM(1.0, 0.34, 0.05, 1.8), f = mesh(lathe([[0.001, 0], [0.24 * k, 0.1 * k], [0.32 * k, 0.32 * k], [0.24 * k, 0.62 * k], [0.1 * k, 0.95 * k], [0.001, 1.2 * k]], 10), fm, { cast: false, receive: false }); f.position.set(x, y + 1.24 * k, z);   // 火苗是一枚上尖下圆的橙色火舌
    grp.add(mesh(lathe([[0.34 * k, 0], [0.1 * k, 0.12 * k], [0.09 * k, 0.9 * k], [0.5 * k, 1.16 * k], [0.56 * k, 1.32 * k], [0.46 * k, 1.32 * k]], 12).translate(x, y, z), M.bronze), f); return fm; };
  const fires = (g, list) => { GLOWS.push(k => { for (const m of list) m.userData.k = 1.0 + 1.4 * k; }); state.updates.push((dt, t) => { if (!g.visible) return; list.forEach((m, i) => { m.emissiveIntensity = (m.userData.k || 1.2) * (0.82 + 0.18 * Math.sin(t * 9 + i * 1.9) * Math.sin(t * 5.3 + i)); }); }); };

  // ====================================================================
  // 两河：三层收分的泥砖塔庙，两跑大台阶，台上一座蓝釉砖的门楼，顶上蓝色的神堂
  const reliefTex = () => canvasTex(512, 256, (x, w, hh) => {
    x.fillStyle = '#1c3f8f'; x.fillRect(0, 0, w, hh); x.strokeStyle = 'rgba(8,18,50,0.5)'; x.lineWidth = 1.5;
    for (let j = 0; j < 16; j++) { x.beginPath(); x.moveTo(0, j * 16); x.lineTo(w, j * 16); x.stroke(); for (let i = 0; i < 17; i++) { const ox = (j % 2) * 16; x.beginPath(); x.moveTo(i * 32 + ox, j * 16); x.lineTo(i * 32 + ox, j * 16 + 16); x.stroke(); } }
    const rosette = (cx, cy, r) => { x.fillStyle = '#e9e2c8'; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.42, r * 0.2, a, 0, 7); x.fill(); } x.fillStyle = '#d9a93a'; x.beginPath(); x.arc(cx, cy, r * 0.28, 0, 7); x.fill(); };
    x.fillStyle = '#d9a93a'; x.fillRect(0, 0, w, 8); x.fillRect(0, 40, w, 6); x.fillRect(0, hh - 46, w, 6); x.fillRect(0, hh - 8, w, 8); for (let i = 0; i < 13; i++) { rosette(20 + i * 39.5, 24, 12); rosette(20 + i * 39.5, hh - 24, 12); }
    for (let i = 0; i < 3; i++) { const ox = 44 + i * 160, oy = 122; x.fillStyle = '#d9a93a'; x.beginPath(); x.ellipse(ox + 50, oy, 46, 19, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(ox + 98, oy - 20, 20, 14, -0.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(ox + 116, oy - 32, 13, 10, 0, 0, 7); x.fill();
      for (const lx of [14, 32, 68, 86]) x.fillRect(ox + lx, oy + 8, 9, 38); x.lineWidth = 6; x.strokeStyle = '#d9a93a'; x.beginPath(); x.moveTo(ox + 6, oy - 6); x.quadraticCurveTo(ox - 16, oy - 28, ox - 4, oy - 42); x.stroke(); }
  });
  function ziggurat() {
    const g = new THREE.Group(), b = body(g, 1.3, -27.9), ZB = -30.4;   // ZB 是第一层的正面，两跑台阶在它前面
    const brick = mat('large_sandstone_blocks', 2.4, 1.16, 1.3, [1.3, 1.02, 0.7]), glaze = mat('large_sandstone_blocks', 1.5, 0.66, 0.12, [0.32, 0.54, 1.38]), gold = metal(0xd9b24a, 0.38), A = [], B = [], G = [];
    const merl = (x, y, z, ry, arr) => { arr.push(P(box(0.72, 0.5, 0.42), x, y + 0.25, z, 0, ry, 0), P(box(0.36, 0.34, 0.42), x, y + 0.67, z, 0, ry, 0)); };   // 阶梯形的垛口
    const tiers = [[17, 6.5, 0, 5.2], [12, 4.6, 5.2, 4.6], [7.4, 3.0, 9.8, 4.0]], ZT = [ZB - 6.5, ZB - 7.0, ZB - 7.3];   // 每层：半宽、半深、底高、层高；ZT 是每层的中心，越往上越靠后
    tiers.forEach(([hx, hz, y0, h], k) => { const cz = ZT[k], tx = hx - 0.5, tz = hz - 0.5, yt = TY + y0 + h; A.push(...taper(hx, hz, TY + y0, h, 0.5, 0, cz));
      const n = Math.round(hx * 2 / 2.7); for (let i = 0; i <= n; i++) A.push(P(box(1.0, h - 0.7, 0.5), -hx + 0.6 + i * (hx * 2 - 1.2) / n, TY + y0 + (h - 0.7) / 2, cz + hz - 0.12));   // 正面的壁柱
      const ns = Math.round(hz * 2 / 2.7); for (let i = 0; i <= ns; i++) for (const s of [-1, 1]) A.push(P(box(0.5, h - 0.7, 1.0), s * (hx - 0.12), TY + y0 + (h - 0.7) / 2, cz - hz + 0.6 + i * (hz * 2 - 1.2) / ns));
      for (let x = -tx + 0.5; x <= tx - 0.4; x += 1.45) merl(x, yt, cz + tz - 0.25, 0, A); for (let z = -tz + 0.5; z <= tz - 0.4; z += 1.45) for (const s of [-1, 1]) merl(s * (tx - 0.25), yt, cz + z, Math.PI / 2, A); });
    const SN = 13, SL = 12.6, SH = 5.2; for (const s of [-1, 1]) for (let i = 0; i < SN; i++) { const hgt = (i + 1) * SH / SN; A.push(P(box(SL / SN + 0.02, hgt, 2.4), s * (16.2 - (i + 0.5) * SL / SN), TY + hgt / 2, ZB + 1.2)); }   // 两跑大台阶，向中间升
    A.push(P(box(7.2, SH, 2.4), 0, TY + SH / 2, ZB + 1.2));
    const relief = mesh(new THREE.PlaneGeometry(6.4, 3.2).translate(0, TY + 2.5, ZB + 2.42), decal(reliefTex()), { cast: false }); G.push(P(box(6.8, 0.16, 0.12), 0, TY + 4.2, ZB + 2.44), P(box(6.8, 0.16, 0.12), 0, TY + 0.8, ZB + 2.44));
    const stair = (zf, y0, rise, run, n, w) => { for (let i = 0; i < n; i++) { const hgt = (i + 1) * rise / n; A.push(P(box(w, hgt, run / n + 0.02), 0, y0 + hgt / 2, zf - (i + 0.5) * run / n)); } for (const s of [-1, 1]) A.push(P(box(0.5, rise + 0.7, run), s * (w / 2 + 0.25), y0 + (rise + 0.7) / 2, zf - run / 2)); };
    stair(ZB - 0.25, TY + 5.2, 4.6, 2.15, 10, 3.2); stair(ZB - 2.95, TY + 9.8, 4.0, 1.35, 9, 2.6);
    // 台上的门楼：两座蓝釉砖的墩台夹一道圆拱门
    const GY = TY + 5.2, GZ = ZB + 0.55; for (const s of [-1, 1]) { B.push(P(box(2.0, 7.4, 2.4), s * 3.0, GY + 3.7, GZ)); G.push(P(box(2.12, 0.2, 2.52), s * 3.0, GY + 6.2, GZ)); for (const dx of [-0.6, 0.6]) merl(s * 3.0 + dx, GY + 7.4, GZ + 0.95, 0, B); }
    B.push(arcadeWall(-2.0, 2.0, 5.6, [[0, ra(1.35, 2.6)]], 1.6).translate(0, GY, GZ - 0.8)); G.push(P(box(4.0, 0.2, 1.7), 0, GY + 4.75, GZ)); for (let x = -1.5; x <= 1.5; x += 1.0) merl(x, GY + 5.6, GZ + 0.5, 0, B);
    // 顶上的神堂
    const CY = TY + 13.8, CZ = ZT[2]; B.push(P(box(8.2, 4.6, 4.2), 0, CY + 2.3, CZ)); G.push(P(box(8.5, 0.3, 4.5), 0, CY + 4.75, CZ), P(box(8.5, 0.22, 4.5), 0, CY + 0.11, CZ), P(box(3.0, 0.2, 0.2), 0, CY + 3.75, CZ + 2.14)); for (let x = -3.6; x <= 3.61; x += 1.2) merl(x, CY + 4.9, CZ + 1.85, 0, B);
    const dm = glowM(1.0, 0.6, 0.22, 0.8), fl = [brazier(b, -4.6, GY, ZB + 1.6, 0.9), brazier(b, 4.6, GY, ZB + 1.6, 0.9)];
    b.add(mesh(boxUV(merge(A)), brick), mesh(boxUV(merge(B)), glaze), mesh(merge(G.map(flat)), gold), relief, mesh(new THREE.PlaneGeometry(2.4, 3.5).translate(0, CY + 1.95, CZ + 2.11), dm, { cast: false }));
    lowWall(g, { bay: 4.4, h: 0.8, t: 0.42, pw: 0.6, ph: 1.05, mat: brick, extra: (r, len) => { const Mz = []; for (let x = 0.9; x < len - 0.6; x += 1.3) merl(x, 0.92, 0, 0, Mz); if (Mz.length) r.add(mesh(boxUV(merge(Mz)), brick)); } });
    GLOWS.push(k => { dm.emissiveIntensity = 0.5 + 2.2 * k; }); fires(g, fl); return g;
  }

  // ====================================================================
  // 古希腊：三阶台基上的多立克围柱式神殿，三陇板檐壁、山花、陶瓦顶；殿前两只铜火盆
  const friezeTex = () => rw(canvasTex(256, 64, (x, w, hh) => { x.fillStyle = '#e9e4d8'; x.fillRect(0, 0, w, hh); x.fillStyle = '#2b4f8f'; x.fillRect(0, 6, 84, hh - 12); x.fillStyle = '#16305e'; for (const gx of [16, 40, 64]) x.fillRect(gx, 6, 7, hh - 12);
    x.fillStyle = '#b8402a'; x.fillRect(0, 0, w, 6); x.fillStyle = '#cfc7b4'; x.fillRect(84, 6, w - 84, hh - 12); x.fillStyle = '#d9b24a'; x.beginPath(); x.arc(170, hh / 2, 15, 0, 7); x.fill(); x.fillStyle = '#b8402a'; x.beginPath(); x.arc(170, hh / 2, 7, 0, 7); x.fill(); }));
  const meanderTex = () => rw(canvasTex(256, 64, (x, w, hh) => { x.fillStyle = '#e6e0d2'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#2b4f8f'; x.lineWidth = 6; for (let i = 0; i < 4; i++) { const o = i * 64; x.beginPath(); x.moveTo(o, 52); x.lineTo(o, 12); x.lineTo(o + 48, 12); x.lineTo(o + 48, 40); x.lineTo(o + 20, 40); x.lineTo(o + 20, 26); x.lineTo(o + 34, 26); x.stroke(); x.beginPath(); x.moveTo(o, 52); x.lineTo(o + 64, 52); x.stroke(); } }));
  function greek() {
    const g = new THREE.Group(), b = body(g, 1.34, -27.9), ZF = -28.6, HX = 14.4, HZ = 6.4, ZC = ZF - HZ, SY = TY + 1.05, CH = 8.43;   // 柱子立在 SY，柱高 CH
    const marble = mat('beige_wall_001', 2.6, 1.2, 0.25, [1.0, 0.985, 0.94]), terra = mat('clay_roof_tiles_03', 1.1, 1.0, 0.9, [1.08, 0.86, 0.7]), gold = metal(0xd9b24a, 0.35), A = [], C = [], G = []; terra.side = THREE.DoubleSide;
    for (let i = 0; i < 3; i++) A.push(P(box((HX + 0.9 - i * 0.45) * 2, 0.35, (HZ + 0.9 - i * 0.45) * 2), 0, TY + 0.175 + i * 0.35, ZC));
    const shaft = flat(lathe([[0.74, 0], [0.745, 0.5], [0.73, 2.6], [0.68, 5.2], [0.6, 7.5], [0.58, 7.75]], 20)), cap = lathe([[0.58, 0], [0.66, 0.12], [0.88, 0.34], [0.9, 0.42]], 20), ab = box(1.9, 0.26, 1.9);
    const col = (x, z) => { C.push(P(shaft, x, SY, z), P(cap, x, SY + 7.75, z), P(ab, x, SY + 8.3, z)); };
    for (let i = 0; i < 8; i++) { col(-12.6 + i * 3.6, ZF - 1.2); col(-12.6 + i * 3.6, ZC - HZ + 1.2); } for (const j of [1, 2]) for (const s of [-1, 1]) col(s * 12.6, ZF - 1.2 - j * (HZ * 2 - 2.4) / 3);
    const EY = SY + CH, EW = 27.3, ED = HZ * 2 - 0.5, PY = EY + 2.47, PH = 3.6; A.push(P(box(EW, 1.05, ED), 0, EY + 0.525, ZC), P(box(EW, 1.1, ED), 0, EY + 1.6, ZC), P(box(EW + 0.9, 0.32, ED + 0.9), 0, EY + 2.31, ZC));
    const fm = decal(friezeTex()), F = [P(uvMul(new THREE.PlaneGeometry(EW, 1.0), Math.round(EW / 1.8), 1), 0, EY + 1.6, ZC + ED / 2 + 0.012), P(uvMul(new THREE.PlaneGeometry(EW, 1.0), Math.round(EW / 1.8), 1), 0, EY + 1.6, ZC - ED / 2 - 0.012, 0, Math.PI, 0)];
    for (const s of [-1, 1]) F.push(P(uvMul(new THREE.PlaneGeometry(ED, 1.0), Math.round(ED / 1.8), 1), s * (EW / 2 + 0.012), EY + 1.6, ZC, 0, s * Math.PI / 2, 0));
    for (const zf of [ZC + ED / 2 + 0.2, ZC - ED / 2 - 0.2]) A.push(tri([-EW / 2 - 0.2, PY, zf], [EW / 2 + 0.2, PY, zf], [0, PY + PH, zf]), tri([EW / 2 + 0.2, PY, zf], [-EW / 2 - 0.2, PY, zf], [0, PY + PH, zf]));
    const rl = Math.hypot(EW / 2 + 0.5, PH), raA = Math.atan2(PH, EW / 2 + 0.5); for (const s of [-1, 1]) A.push(P(box(rl + 0.3, 0.3, 0.7), s * (EW / 4 + 0.2), PY + PH / 2 + 0.12, ZC + ED / 2 + 0.3, 0, 0, -s * raA));
    G.push(P(cyl(1.05, 1.05, 0.14, 28), 0, PY + 1.3, ZC + ED / 2 + 0.3, Math.PI / 2, 0, 0), P(lathe([[0.16, 0], [0.42, 0.5], [0.3, 1.0], [0.001, 1.5]], 8), 0, PY + PH + 0.2, ZC + ED / 2 + 0.3)); for (const s of [-1, 1]) G.push(P(lathe([[0.14, 0], [0.32, 0.35], [0.2, 0.7], [0.001, 1.0]], 8), s * (EW / 2 + 0.3), PY + 0.2, ZC + ED / 2 + 0.3));
    const R = gable(EW / 2 + 0.45, PY, PY + PH, ZC + ED / 2 + 0.45, ZC - ED / 2 - 0.45, 0.1);
    A.push(P(box(HX * 2 - 8.6, CH - 0.1, HZ * 2 - 5.6), 0, SY + (CH - 0.1) / 2, ZC));   // 内殿
    const door = mesh(box(3.3, 6.4, 0.2).translate(0, SY + 3.2, ZC + HZ - 2.72), M.bronze); G.push(P(box(3.9, 0.3, 0.3), 0, SY + 6.6, ZC + HZ - 2.7)); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) G.push(P(cyl(0.09, 0.09, 0.08, 10), s * 0.8, SY + 1.0 + j * 1.5, ZC + HZ - 2.6, Math.PI / 2, 0, 0));
    const fl = [brazier(b, -5.4, SY, ZF - 0.25, 1.15), brazier(b, 5.4, SY, ZF - 0.25, 1.15)];
    b.add(mesh(boxUV(merge(A)), marble), mesh(boxUV(merge(C)), marble), mesh(merge(F), fm, { cast: false }), mesh(merge(R), terra), mesh(merge(G.map(flat)), gold), door);
    lowWall(g, { bay: 4.2, h: 0.78, t: 0.4, pw: 0.56, ph: 1.1, mat: marble, face: decal(meanderTex()), faceW: 1.3, top: () => new THREE.SphereGeometry(0.24, 10, 8).translate(0, 0.2, 0), topMat: marble });
    fires(g, fl); return g;
  }

  // ====================================================================
  // 古埃及：两座收分的塔门夹一道大门，凹弧檐口，门楣上的翼日，门前一对方尖碑和旗杆
  const egyTex = () => canvasTex(512, 512, (x, w, hh) => { x.fillStyle = '#c8a876'; x.fillRect(0, 0, w, hh); const cols = ['#1f5a7a', '#a53a22', '#2f6b3c', '#d9a93a', '#3a2a1c'];
    for (let i = 0; i < 16; i++) { x.fillStyle = cols[i % 2 ? 0 : 2]; x.beginPath(); x.moveTo(i * 32 + 4, 44); x.lineTo(i * 32 + 16, 8); x.lineTo(i * 32 + 28, 44); x.closePath(); x.fill(); } x.fillStyle = cols[1]; x.fillRect(0, 46, w, 8); x.fillStyle = cols[3]; x.fillRect(0, 56, w, 5);
    for (let c = 0; c < 6; c++) { const x0 = 14 + c * 83; x.strokeStyle = cols[4]; x.lineWidth = 3; x.strokeRect(x0, 80, 68, 410);
      for (let r = 0; r < 9; r++) { const cy = 104 + r * 45, k = Math.floor(ih(c + 3, r + 11) * 5); x.fillStyle = cols[(c + r) % 4]; x.strokeStyle = cols[(c + r + 1) % 4]; x.lineWidth = 5;
        if (k === 0) { x.beginPath(); x.arc(x0 + 34, cy, 13, 0, 7); x.fill(); } else if (k === 1) { x.beginPath(); for (let q = 0; q < 5; q++) x.lineTo(x0 + 12 + q * 11, cy + (q % 2 ? -9 : 9)); x.stroke(); } else if (k === 2) { x.beginPath(); x.moveTo(x0 + 16, cy + 13); x.lineTo(x0 + 34, cy - 14); x.lineTo(x0 + 52, cy + 13); x.closePath(); x.fill(); } else if (k === 3) { x.fillRect(x0 + 14, cy - 12, 40, 7); x.fillRect(x0 + 14, cy + 4, 40, 7); } else { x.beginPath(); x.ellipse(x0 + 34, cy, 20, 9, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(x0 + 34, cy, 5, 0, 7); x.fill(); } } } });
  const wingTex = () => canvasTex(512, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); const cols = ['#1f5a7a', '#a53a22', '#d9a93a', '#2f6b3c'];
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const x0 = w / 2 + s * (34 + i * 18), len = 96 - i * 5.5; x.fillStyle = cols[i % 4]; x.beginPath(); x.moveTo(x0, 22 + i * 1.5); x.lineTo(x0 + s * 16, 24 + i * 1.5); x.lineTo(x0 + s * 12, 22 + len); x.lineTo(x0 + s * 2, 22 + len - 6); x.closePath(); x.fill(); } });
  function egypt() {
    const g = new THREE.Group(), b = body(g, 1.25, -27.9), ZF = -30.2, HZ = 2.6, ZC = ZF - HZ, PHt = 15.5, A = [], T = [], G = [], D = [];
    const sand = mat('large_sandstone_blocks', 2.8, 1.22, 1.3, [1.28, 1.05, 0.74]), gold = metal(0xd9b24a, 0.3), em = decal(egyTex());
    const cavetto = (hx, hz, y, cx, cz) => { T.push(P(box(hx * 2 + 0.24, 0.26, hz * 2 + 0.24), cx, y + 0.13, cz), ...taper(hx, hz, y + 0.26, 1.1, -0.6, cx, cz), P(box(hx * 2 + 1.3, 0.2, hz * 2 + 1.3), cx, y + 1.46, cz)); };   // 凹弧檐：一道圆线、一圈外翻、一块压顶
    for (const s of [-1, 1]) { const cx = s * 11.2; A.push(...taper(8.4, HZ, TY, PHt, 1.2, cx, ZC)); cavetto(7.2, HZ - 1.2, TY + PHt, cx, ZC);
      D.push(P(new THREE.PlaneGeometry(12.6, 11), cx, TY + 7.6, ZC + HZ - 0.56, -0.077, 0, 0));   // 塔门正面的彩绘，顺着墙面后倾
      for (const px of [-4.3, 4.3]) { T.push(P(cyl(0.085, 0.12, 19.5, 8), cx + px, TY + 9.75, ZF + 0.3)); G.push(P(new THREE.SphereGeometry(0.16, 8, 6), cx + px, TY + 19.6, ZF + 0.3)); } }
    A.push(P(box(5.8, 3.4, 3.6), 0, TY + 10.1, ZC)); cavetto(2.9, 1.8, TY + 11.8, 0, ZC); A.push(P(box(33.5, 11, 8.5), 0, TY + 5.5, ZC - 6.8)); cavetto(16.75, 4.25, TY + 11, 0, ZC - 6.8);   // 门楣，以及塔门后面的柱厅
    const flag = paint(0xb23a22, 0.9, { side: THREE.DoubleSide }), FG = []; for (const s of [-1, 1]) for (const px of [-4.3, 4.3]) FG.push(P(new THREE.PlaneGeometry(2.3, 0.5), s * 11.2 + px + 1.2, TY + 18.9, ZF + 0.3));
    const sun = glowM(1.0, 0.62, 0.18, 0.9), wing = decal(wingTex(), { alphaTest: 0.5, side: THREE.DoubleSide });
    const papy = lathe([[0.5, 0], [0.56, 0.3], [0.46, 1.2], [0.42, 6.0], [0.5, 6.3], [0.86, 7.4], [0.6, 7.9], [0.6, 8.2]], 14); for (const s of [-1, 1]) T.push(P(papy, s * 1.55, TY, ZC - 0.6));   // 门洞里两根纸莎草柱
    const innerT = canvasTex(64, 128, (x, w, hh) => { const gr = x.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#050302'); gr.addColorStop(0.55, '#3a1c0a'); gr.addColorStop(1, '#d98a3a'); x.fillStyle = gr; x.fillRect(0, 0, w, hh); x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(22, 46, 20, hh); }),
      inner = new THREE.MeshStandardMaterial({ color: 0x0a0604, roughness: 1, emissive: new THREE.Color(1, 0.62, 0.3), emissiveIntensity: 0.3, emissiveMap: innerT }) /* 门洞深处：上暗下亮的火光，中间一道更深的内门 */, tipM = new THREE.MeshStandardMaterial({ color: 0xd9b24a, metalness: 1, roughness: 0.28, emissive: new THREE.Color(1, 0.7, 0.25), emissiveIntensity: 0 });
    for (const s of [-1, 1]) { const ox = s * 5.6, oz = -28.75; A.push(P(box(1.9, 0.6, 1.9), ox, TY + 0.3, oz), ...taper(0.68, 0.68, TY + 0.6, 11.2, 0.24, ox, oz)); b.add(mesh(pyramid(0.63, 1.15).translate(ox, TY + 12.37, oz), tipM)); }   // 方尖碑
    b.add(mesh(boxUV(merge(A)), sand), mesh(boxUV(merge(T.map(flat))), sand), mesh(merge(D), em, { cast: false }), mesh(merge(G), gold), mesh(merge(FG), flag, { cast: false }),
      mesh(new THREE.PlaneGeometry(5.6, 8.4).translate(0, TY + 4.2, ZC - 1.7), inner, { cast: false }), mesh(new THREE.PlaneGeometry(6.2, 1.5).translate(0, TY + 10.1, ZC + 1.83), wing, { cast: false }), mesh(cyl(0.72, 0.72, 0.16, 28).rotateX(Math.PI / 2).translate(0, TY + 10.15, ZC + 1.9), sun, { cast: false }));
    lowWall(g, { bay: 4.4, h: 0.82, t: 0.44, pw: 0.62, ph: 1.05, mat: sand, top: () => merge(taper(0.31, 0.31, 0, 0.34, -0.14)) });
    GLOWS.push(k => { sun.emissiveIntensity = 0.6 + 2.6 * k; inner.emissiveIntensity = 0.25 + 1.1 * k; tipM.emissiveIntensity = 0.9 * k * k; }); return g;
  }

  // ====================================================================
  // 印度：红砂岩的阶井立面（一排排小台阶砌成的三角纹）、两层柱廊、白石穹顶的小亭；右边一座巨型日晷，左边一只仰仪
  const jaliTex = () => rw(canvasTex(128, 128, (x, w, hh) => { x.fillStyle = '#8f3d2a'; x.fillRect(0, 0, w, hh); x.lineWidth = 5; for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) { const cx = i * 64 + 32, cy = j * 64 + 32; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r = k % 2 ? 13 : 29; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fillStyle = '#1d0a06'; x.fill(); x.strokeStyle = '#5a2015'; x.stroke(); } }));
  function stepwell() {
    const g = new THREE.Group(), b = body(g, 1.2, -27.9), ZF = -29.6, HZ = 5.7, ZC = ZF - HZ, TH = 5.6, A = [], W = [], G = [], L = [];
    const red = mat('large_sandstone_blocks', 2.4, 1.02, 1.25, [1.5, 0.76, 0.56]), white = mat('beige_wall_001', 2.4, 1.24, 0.2, [1, 0.99, 0.96]), gold = metal(0xd9b24a, 0.35), jali = decal(jaliTex()), lampM = glowM(1.0, 0.62, 0.22, 1.2);
    for (const s of [-1, 1]) A.push(...taper(6.85, HZ, TY, TH, 0.25, s * 9.15, ZC));   // 阶井的台身，中间留出大台阶的缺口
    A.push(P(box(4.8, TH, 6.2), 0, TY + TH / 2, ZC - 2.6));
    for (let r = 0; r < 3; r++) { const y0 = TY + 0.12 + r * 1.8, uw = 2.6; for (let c = 0; c < 5; c++) for (const s of [-1, 1]) { const cx = s * (3.6 + (r % 2) * 0.65 + c * uw + (r % 2 ? 0 : uw / 2) - 0.4); if (Math.abs(cx) > 15.2 || Math.abs(cx) < 3.5) continue;
        for (let i = 0; i < 5; i++) A.push(P(box(uw * (1 - i / 5) - 0.06, 0.34, 0.6), cx, y0 + 0.17 + i * 0.34, ZF + 0.12 - r * 0.08)); L.push(P(new THREE.SphereGeometry(0.07, 6, 5), cx, y0 + 1.78, ZF + 0.2 - r * 0.08)); } }
    const SN = 14, RUN = 5.0; for (let i = 0; i < SN; i++) { const hgt = (i + 1) * TH / SN; W.push(P(box(4.2, hgt, RUN / SN + 0.02), 0, TY + hgt / 2, ZF + 1.55 - (i + 0.5) * RUN / SN)); } for (const s of [-1, 1]) A.push(P(box(0.5, 1.3, 1.9), s * 2.35, TY + 0.65, ZF + 0.75));   // 大台阶
    // 台上的两层柱廊
    const pillar = (x, y, z, h) => { A.push(P(box(0.7, 0.4, 0.7), x, y + 0.2, z), P(flat(cyl(0.27, 0.3, h - 1.0, 8)), x, y + 0.4 + (h - 1.0) / 2, z), P(box(0.62, 0.22, 0.62), x, y + h - 0.49, z), P(box(1.5, 0.32, 0.7), x, y + h - 0.2, z)); };
    const storey = (hx, hz, y, h, cz, n) => { for (let i = 0; i < n; i++) { const x = -hx + 0.6 + i * (hx * 2 - 1.2) / (n - 1); pillar(x, y, cz + hz - 0.5, h); pillar(x, y, cz - hz + 0.5, h); }
      A.push(P(box(hx * 2 - 0.9, h, 0.4), 0, y + h / 2, cz - 0.3), P(box(hx * 2 + 0.4, 0.34, hz * 2 + 0.4), 0, y + h + 0.17, cz)); W.push(P(box(hx * 2 + 2.6, 0.12, hz * 2 + 2.6), 0, y + h + 0.06, cz));   // 背墙、屋面、白石的大出檐
      for (let i = 0; i < n - 1; i++) { const x0 = -hx + 0.6 + i * (hx * 2 - 1.2) / (n - 1), bw = (hx * 2 - 1.2) / (n - 1); G.push(P(uvMul(new THREE.PlaneGeometry(bw - 0.6, h - 1.1), 2, 2), x0 + bw / 2, y + (h - 1.1) / 2 + 0.3, cz - 0.08)); }
      for (let x = -hx + 0.3; x <= hx - 0.2; x += 0.85) A.push(P(pyramid(0.3, 0.5), x, y + h + 0.59, cz + hz)); };
    const PZ = ZC - 0.3; storey(13.2, 3.4, TY + TH, 3.7, PZ, 9); storey(7.2, 2.6, TY + TH + 4.05, 3.3, PZ - 0.4, 5);
    const dome = (x, y, z, r) => { for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) A.push(P(flat(cyl(0.16, 0.19, r * 1.25, 8)), x + dx * r * 0.82, y + r * 0.62, z + dz * r * 0.82)); A.push(P(box(r * 2.5, 0.2, r * 2.5), x, y + r * 1.3, z)); W.push(P(box(r * 2.9, 0.1, r * 2.9), x, y + r * 1.42, z), P(lathe([[r, 0], [r * 1.02, r * 0.15], [r * 0.92, r * 0.5], [r * 0.66, r * 0.85], [r * 0.3, r * 1.08], [r * 0.07, r * 1.18]], 20), x, y + r * 1.46, z)); L.push(P(lathe([[0.05, 0], [0.16, 0.12], [0.07, 0.3], [0.12, 0.42], [0.001, 0.7]], 8), x, y + r * 2.62, z)); };
    const Y2 = TY + TH + 4.05 + 3.3 + 0.34; dome(0, Y2, PZ - 0.4, 2.3); dome(-5.2, Y2, PZ - 0.4, 1.35); dome(5.2, Y2, PZ - 0.4, 1.35); const Y1 = TY + TH + 3.7 + 0.34; dome(-11.2, Y1, PZ, 1.5); dome(11.2, Y1, PZ, 1.5);
    // 右：巨型日晷（一道斜指天极的三角墙，两翼是刻度弧）；左：仰仪（石台里的一只白石半球碗）
    const GX = 19.4, gz0 = -28.6, gz1 = -40.6, gh = 6.4, gs = new THREE.Shape([V2(0, 0), V2(gz0 - gz1, 0), V2(gz0 - gz1, gh)]); A.push(extrude(gs, 1.0).rotateY(Math.PI / 2).translate(GX - 0.5, TY, gz0));
    for (const s of [-1, 1]) W.push(P(new THREE.TorusGeometry(2.9, 0.24, 6, 22, Math.PI / 2), GX + s * 0.5, TY + 0.2, -35.4, 0, s > 0 ? 0 : Math.PI, 0)); W.push(P(box(1.25, 0.14, 12.6), GX, TY + 3.36, (gz0 + gz1) / 2, Math.atan2(gh, gz0 - gz1), 0, 0));
    A.push(P(box(4.6, 1.5, 4.6), -19.4, TY + 0.75, -33)); const bowl = mesh(new THREE.SphereGeometry(1.9, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2).translate(-19.4, TY + 1.52, -33), paint(0xf1ede2, 0.6, { side: THREE.DoubleSide })); W.push(P(new THREE.TorusGeometry(1.92, 0.1, 6, 28), -19.4, TY + 1.52, -33, Math.PI / 2, 0, 0));
    b.add(mesh(boxUV(merge(A)), red), mesh(boxUV(merge(W.map(flat))), white), mesh(merge(G), jali, { cast: false }), mesh(merge(L), lampM, { cast: false, receive: false }), bowl);
    lowWall(g, { bay: 4.2, h: 0.8, t: 0.36, pw: 0.56, ph: 1.08, mat: red, capMat: white, face: jali, faceW: 1.2, top: () => lathe([[0.12, 0], [0.25, 0.2], [0.16, 0.42], [0.001, 0.64]], 10), topMat: white });
    GLOWS.push(k => { lampM.emissiveIntensity = 0.5 + 3.0 * k; }); return g;
  }

  // ====================================================================
  // 玛雅：七层陡峭的阶梯金字塔，正中一道大台阶，顶上的神庙和高耸的屋脊饰；台阶脚下一对羽蛇头
  const fretTex = () => rw(canvasTex(128, 64, (x, w, hh) => { x.fillStyle = '#a9a694'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#6b2f20'; x.lineWidth = 7; x.beginPath(); x.moveTo(6, 54); x.lineTo(6, 12); x.lineTo(60, 12); x.lineTo(60, 44); x.lineTo(28, 44); x.lineTo(28, 28); x.lineTo(44, 28); x.stroke(); x.beginPath(); x.moveTo(60, 44); x.lineTo(92, 44); x.lineTo(92, 12); x.lineTo(124, 12); x.stroke(); }));
  const combTex = () => canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#b3ae9c'; x.fillRect(0, 0, w, hh); const R = '#8e3524', D = '#2c1c14'; x.fillStyle = R; x.fillRect(64, 70, 128, 130); x.fillStyle = '#b3ae9c'; x.fillRect(84, 96, 30, 26); x.fillRect(142, 96, 30, 26); x.fillStyle = D; x.fillRect(92, 102, 14, 14); x.fillRect(150, 102, 14, 14);
    x.fillStyle = '#b3ae9c'; x.fillRect(118, 122, 20, 34); x.fillRect(100, 156, 56, 12); x.fillStyle = D; x.fillRect(96, 176, 64, 10); x.fillStyle = R; for (let i = 0; i < 4; i++) { x.fillRect(64 + i * 14, 56 - i * 13, 128 - i * 28, 10); } for (const sx of [10, 206]) { x.fillRect(sx, 84, 40, 100); x.fillStyle = '#b3ae9c'; x.fillRect(sx + 9, 94, 22, 80); x.fillStyle = R; x.fillRect(sx + 16, 102, 8, 64); }
    x.fillStyle = 'rgba(179,174,156,0.45)'; for (let i = 0; i < 260; i++) x.fillRect(Math.random() * w, Math.random() * hh, 2 + Math.random() * 9, 2 + Math.random() * 6); x.fillStyle = R; x.fillRect(0, 214, w, 12); x.fillRect(0, 238, w, 8); });
  function maya() {
    const g = new THREE.Group(), b = body(g, 1.34, -27.9), ZF = -28.9, HZ = 6.6, ZC = ZF - HZ, NT = 7, TH = 2.0, H = NT * TH, A = [], Rr = [], J = [];
    const lime = mat('japanese_stone_wall', 2.6, 1.18, 0.55, [1.03, 1.0, 0.9]), stucco = paint(0x8e3524, 0.9), jade = paint(0x2f7a52, 0.6), eyeM = glowM(1.0, 0.75, 0.2, 0.3), fireM = glowM(0.9, 0.36, 0.08, 0.3);
    for (let k = 0; k < NT; k++) { const hx = 11.5 - k * 0.9, hz = HZ - k * 0.6; A.push(...taper(hx, hz, TY + k * TH, TH, 0.32, 0, ZC), P(box(hx * 2 - 0.3, 0.34, hz * 2 - 0.3), 0, TY + (k + 1) * TH - 0.17, ZC)); }
    const zt = ZC + HZ - (NT - 1) * 0.6 - 0.32, z0 = ZF + 1.0, RUN = z0 - zt, SN = 28, ang = Math.atan2(H, RUN), SL = Math.hypot(H, RUN);   // 大台阶：从台前一直升到塔顶
    for (let i = 0; i < SN; i++) { const hgt = (i + 1) * H / SN; A.push(P(box(5.0, hgt, RUN / SN + 0.02), 0, TY + hgt / 2, z0 - (i + 0.5) * RUN / SN)); } for (const s of [-1, 1]) Rr.push(P(box(0.85, 0.7, SL + 0.4), s * 2.95, TY + H / 2 + 0.2, (z0 + zt) / 2, ang, 0, 0));
    const TYp = TY + H, TZ = ZC - 0.5; A.push(P(box(8.6, 3.9, 4.4), 0, TYp + 1.95, TZ), ...taper(4.5, 2.4, TYp + 3.9, 1.0, 0.5, 0, TZ)); Rr.push(P(box(8.8, 0.5, 4.6), 0, TYp + 3.2, TZ));   // 顶上的神庙，檐下一道红彩
    A.push(...taper(3.5, 0.95, TYp + 4.9, 5.8, 0.55, 0, TZ - 1.1));   // 屋脊饰
    const comb = mesh(new THREE.PlaneGeometry(6.0, 5.4).rotateX(-0.094).translate(0, TYp + 7.8, TZ - 1.1 + 0.95 - 0.26), decal(combTex()), { cast: false });
    const doors = []; for (const x of [-2.6, 0, 2.6]) doors.push(P(new THREE.PlaneGeometry(1.3, 2.5), x, TYp + 1.3, TZ + 2.21));
    for (const s of [-1, 1]) { const hx = s * 3.25, hz = ZF + 1.2; A.push(P(box(1.0, 0.85, 1.5), hx, TY + 0.95, hz), P(box(0.9, 0.3, 1.2), hx, TY + 0.2, hz + 0.25), P(box(1.1, 1.1, 0.9), hx, TY + 0.7, hz - 1.0));   // 羽蛇头：上颌、下颌、颈
      for (let i = 0; i < 5; i++) J.push(P(new THREE.ConeGeometry(0.2, 1.0, 5), hx + (i - 2) * 0.24, TY + 1.72, hz - 0.72, -0.5, 0, (2 - i) * 0.32)); for (const e of [-0.34, 0.34]) b.add(mesh(new THREE.SphereGeometry(0.11, 8, 6).translate(hx + e, TY + 1.12, hz + 0.72), eyeM, { cast: false })); Rr.push(P(new THREE.ConeGeometry(0.09, 0.3, 5), hx - 0.3, TY + 0.4, hz + 0.72, Math.PI, 0, 0), P(new THREE.ConeGeometry(0.09, 0.3, 5), hx + 0.3, TY + 0.4, hz + 0.72, Math.PI, 0, 0)); }
    b.add(mesh(boxUV(merge(A)), lime), mesh(merge(Rr.map(flat)), stucco), mesh(merge(J.map(flat)), jade), comb, mesh(merge(doors), fireM, { cast: false }));
    lowWall(g, { bay: 4.4, h: 0.8, t: 0.44, pw: 0.66, ph: 1.0, mat: lime, face: decal(fretTex()), faceW: 1.5, top: () => box(0.82, 0.16, 0.82).translate(0, 0.08, 0) });
    GLOWS.push(k => { eyeM.emissiveIntensity = 0.2 + 3.2 * k; fireM.emissiveIntensity = 0.15 + 1.3 * k; }); return g;
  }

  // ====================================================================
  // 西非萨赫勒：夯土的高墙和扶壁，三座圆顶的塔，墙上伸出一排排木椽，塔尖顶着白色的卵；墙下两个集市棚子
  const awnTex = (c1, c2) => rw(canvasTex(64, 64, (x, w, hh) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * 8, 0, 8, hh); } }));
  const carveTex = () => canvasTex(128, 192, (x, w, hh) => { x.fillStyle = '#3a2718'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#1c120a'; x.lineWidth = 3; for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const cx = 16 + i * 32, cy = 16 + j * 32; x.beginPath(); x.moveTo(cx, cy - 12); x.lineTo(cx + 12, cy); x.lineTo(cx, cy + 12); x.lineTo(cx - 12, cy); x.closePath(); x.stroke(); x.fillStyle = '#8a7a5a'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); } x.fillStyle = '#120b06'; x.fillRect(w / 2 - 2, 0, 4, hh); });
  function sahel() {
    const g = new THREE.Group(), b = body(g, 1.2, -27.9), ZF = -29.5, HZ = 4.2, ZC = ZF - HZ, WH = 9.6, A = [], Wd = [], E = [], Gd = [];
    const adobe = mat('beige_wall_001', 3.0, 0.98, 1.5, [1.22, 0.9, 0.6]), wood = paint(0x32241a, 0.9), egg = paint(0xf2ede0, 0.5), gold = metal(0xe0b548, 0.3), glow = glowM(1.0, 0.58, 0.2, 0.4), lampM = glowM(1.0, 0.6, 0.22, 1.2);
    const bullet = (r, h) => lathe([[r, 0], [r * 0.95, h * 0.3], [r * 0.62, h * 0.68], [r * 0.2, h * 0.94], [0.001, h]], 10);
    A.push(...taper(17.5, HZ, TY, WH, 0.5, 0, ZC));
    const tower = (cx, hw, h, cz) => { A.push(...taper(hw, hw - 0.2, TY, h, hw * 0.26, cx, cz)); const tw = hw * 0.74; A.push(P(bullet(tw * 1.22, 3.2), cx, TY + h - 0.2, cz)); Wd.push(P(cyl(0.05, 0.07, 1.6, 6), cx, TY + h + 3.5, cz)); E.push(P(new THREE.SphereGeometry(0.24, 10, 8).scale(1, 1.25, 1), cx, TY + h + 4.4, cz));
      for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) A.push(P(bullet(0.34, 1.5), cx + dx * tw * 0.9, TY + h - 0.1, cz + dz * (tw - 0.2) * 0.9));
      for (let y = 4.6; y < h - 1.2; y += 2.5) { const f = y / h, fw = hw - hw * 0.26 * f, zf = cz + (hw - 0.2) - hw * 0.26 * f; for (let i = 0; i < 5; i++) Wd.push(P(cyl(0.06, 0.06, 1.3, 6), cx + (i - 2) * fw * 0.4, TY + y, zf + 0.35, Math.PI / 2, 0, 0)); } };
    tower(0, 2.9, 18.5, ZF - 1.5); tower(-10, 2.4, 15.2, ZF - 1.3); tower(10, 2.4, 15.2, ZF - 1.3);
    for (let x = -16.6; x <= 16.61; x += 2.37) { if (Math.abs(x) < 3.4 || Math.abs(Math.abs(x) - 10) < 2.9) continue; A.push(...taper(0.5, 0.45, TY, WH + 1.1, 0.14, x, ZF + 0.02), P(bullet(0.42, 1.5), x, TY + WH + 1.05, ZF - 0.1)); for (const y of [6.3, 8.4]) for (const dx of [-0.75, 0.75]) Wd.push(P(cyl(0.05, 0.05, 1.1, 6), x + dx + 0.44, TY + y, ZF - 0.1, Math.PI / 2, 0, 0)); }
    for (let x = -16.2; x <= 16.21; x += 1.08) A.push(P(bullet(0.24, 0.7), x, TY + WH - 0.05, ZF - 0.62));
    for (const s of [-1, 1]) for (const z of [-2.6, 0, 2.6]) A.push(...taper(0.45, 0.5, TY, WH + 1.1, 0.14, s * 17.3, ZC + z), P(bullet(0.42, 1.5), s * 17.2, TY + WH + 1.05, ZC + z));
    const dz0 = ZF - 1.5 + 2.7 - 0.12; b.add(mesh(new THREE.PlaneGeometry(2.3, 3.7).translate(0, TY + 1.85, dz0 + 0.02), decal(carveTex()), { cast: false })); Wd.push(P(box(3.1, 0.3, 0.3), 0, TY + 3.85, dz0 + 0.05));
    const WN = []; for (const [x, y, z] of [[0, 8.2, ZF - 1.5 + 2.7 - 0.34], [0, 12.4, ZF - 1.5 + 2.7 - 0.52], [-10, 7.6, ZF - 1.3 + 2.2 - 0.32], [10, 7.6, ZF - 1.3 + 2.2 - 0.32], [-10, 11.2, ZF - 1.3 + 2.2 - 0.47], [10, 11.2, ZF - 1.3 + 2.2 - 0.47]]) { WN.push(P(new THREE.PlaneGeometry(0.8, 1.0), x, TY + y, z + 0.06)); Wd.push(P(box(1.0, 0.12, 0.2), x, TY + y + 0.58, z + 0.1), P(box(0.07, 1.0, 0.07), x, TY + y, z + 0.1)); }
    // 集市棚子：四根杆、一面条纹布，底下摆着金、盐和布
    const stall = (cx, t) => { const z = ZF + 0.85; for (const [dx, dz, h] of [[-1.7, 0.6, 2.3], [1.7, 0.6, 2.3], [-1.7, -0.6, 2.8], [1.7, -0.6, 2.8]]) Wd.push(P(cyl(0.05, 0.06, h, 6), cx + dx, TY + h / 2, z + dz)); const c = mesh(uvMul(new THREE.PlaneGeometry(3.9, 1.5), 3, 1).rotateX(-Math.PI / 2 + 0.39).translate(cx, TY + 2.56, z), decal(t, { side: THREE.DoubleSide })); b.add(c);
      Wd.push(P(box(3.2, 0.1, 1.0), cx, TY + 0.4, z)); for (let i = 0; i < 9; i++) Gd.push(P(new THREE.SphereGeometry(0.11, 8, 6), cx - 1.1 + (i % 3) * 0.2 + ih(i, 3) * 0.08, TY + 0.55 + Math.floor(i / 3) * 0.12, z + (i % 2) * 0.14)); for (let i = 0; i < 3; i++) E.push(P(box(0.42, 0.14 + i * 0.12, 0.3), cx + 0.1 + i * 0.5, TY + 0.52 + i * 0.06, z));
      const lm = mesh(new THREE.SphereGeometry(0.12, 8, 6).translate(cx + 1.3, TY + 1.9, z), lampM, { cast: false, receive: false }); b.add(lm); };
    stall(-5.6, awnTex('#27406e', '#e9e2d0')); stall(5.6, awnTex('#a8432a', '#e0b860'));
    b.add(mesh(boxUV(merge(A)), adobe), mesh(merge(Wd.map(flat)), wood), mesh(merge(E.map(flat)), egg), mesh(merge(Gd), gold), mesh(merge(WN), glow, { cast: false }));
    lowWall(g, { bay: 3.8, h: 0.78, t: 0.46, pw: 0.6, ph: 0.95, ch: 0.06, mat: adobe, top: () => bullet(0.3, 0.75) });
    GLOWS.push(k => { glow.emissiveIntensity = 0.25 + 2.0 * k; lampM.emissiveIntensity = 0.8 + 2.0 * k; }); return g;
  }

  // ====================================================================
  // 巴洛克：暖黄灰泥墙的学院，石砌的底层，卷涡山花，石板瓦的四坡顶；正中一座钟楼，铜绿的钟形顶，钟面的指针会走
  /** 一扇拱窗的两张贴图：样子（石框、深色玻璃、白窗棂；窗外透明）和夜里发亮的部分。 */
  const archWin = (frame = '#efe9da') => { const draw = glow => (x, w, hh) => { x.clearRect(0, 0, w, hh); if (glow) { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); } const path = (m) => { x.beginPath(); x.moveTo(m, hh - m); x.lineTo(m, w / 2); x.arc(w / 2, w / 2, w / 2 - m, Math.PI, 0); x.lineTo(w - m, hh - m); x.closePath(); };
      if (!glow) { path(2); x.fillStyle = frame; x.fill(); } path(13); x.fillStyle = glow ? '#fff' : '#18212c'; x.fill(); x.fillStyle = glow ? '#000' : frame; x.fillRect(w / 2 - 3, 13, 6, hh - 26); for (const y of [w / 2, hh * 0.52, hh * 0.76]) x.fillRect(13, y - 2.5, w - 26, 5); if (!glow) x.fillRect(0, hh - 12, w, 12); };
    const m = new THREE.MeshStandardMaterial({ map: canvasTex(96, 176, draw(false)), alphaTest: 0.5, roughness: 0.6, emissive: new THREE.Color(1, 0.74, 0.42), emissiveIntensity: 0.1 }); m.emissiveMap = canvasTex(96, 176, draw(true)); return m; };
  const clockTex = () => canvasTex(256, 256, (x, w) => { const c = w / 2; x.clearRect(0, 0, w, w); x.beginPath(); x.arc(c, c, c - 2, 0, 7); x.fillStyle = '#c9a03c'; x.fill(); x.beginPath(); x.arc(c, c, c - 14, 0, 7); x.fillStyle = '#f3efe2'; x.fill(); x.fillStyle = '#1a1a1c';
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0, r0 = c - (big ? 44 : 28), r1 = c - 20; x.save(); x.translate(c, c); x.rotate(a); x.fillRect(-(big ? 4 : 1.2), -r1, big ? 8 : 2.4, r1 - r0); x.restore(); } x.beginPath(); x.arc(c, c, c - 52, 0, 7); x.lineWidth = 2; x.strokeStyle = '#1a1a1c'; x.stroke(); });
  const ironTex = () => rw(canvasTex(64, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = '#15161a'; for (const bx of [8, 24, 40, 56]) { x.fillRect(bx - 2, 16, 4, hh - 16); x.beginPath(); x.moveTo(bx - 6, 20); x.lineTo(bx, 0); x.lineTo(bx + 6, 20); x.closePath(); x.fill(); } x.fillRect(0, 30, w, 5); x.fillRect(0, hh - 14, w, 6); }));
  function baroque() {
    const g = new THREE.Group(), b = body(g, 1.32, -27.9), ZF = -29.1, ZC = ZF - 4.2, BH = 11, A = [], S = [], T = [], R = [], C = [], WN = [], G = [];
    const plaster = mat('beige_wall_001', 2.8, 1.06, 1.5, [1.2, 1.03, 0.68]), stone = mat('large_sandstone_blocks', 2.0, 1.16, 0.2, [1.0, 0.99, 0.95]), trim = mat('beige_wall_001', 2.2, 1.2, 0.12, [1, 0.99, 0.96]), slate = mat('clay_roof_tiles_03', 1.2, 0.42, 0.05, [0.86, 0.93, 1.12]), copper = mat('green_metal_rust', 1.8, 1.05, 1.1, [0.9, 1.05, 0.98]), gold = metal(0xd9b24a, 0.3), win = archWin(); slate.side = THREE.DoubleSide;
    const block = (cx, hx, zf, d, h) => { const cz = zf - d / 2; S.push(P(box(hx * 2, 3.5, d), cx, TY + 1.75, cz)); A.push(P(box(hx * 2 - 0.1, h - 3.5, d - 0.1), cx, TY + 3.5 + (h - 3.5) / 2, cz)); T.push(P(box(hx * 2 + 0.3, 0.26, d + 0.3), cx, TY + 3.6, cz), P(box(hx * 2 + 0.7, 0.5, d + 0.7), cx, TY + h + 0.1, cz)); for (const s of [-1, 1]) T.push(P(box(0.5, h - 3.7, 0.5), cx + s * (hx - 0.12), TY + 3.7 + (h - 3.7) / 2, zf - 0.12)); };
    const roof = (cx, ex, ez, ey, ix, iz, iy, cz) => { const k = skirt(ex, ez, ey, ix, iz, iy, { sag: 0, lift: 0, nu: 2, nv: 1 }); R.push(k.geo.translate(cx, 0, cz), P(box(ix * 2, 0.1, iz * 2), cx, iy, cz)); T.push(...k.hips.map(h => h.translate(cx, 0, cz))); };
    const wins = (xs, ys, z) => { for (const x of xs) for (const y of ys) WN.push(P(new THREE.PlaneGeometry(1.35, 2.45), x, TY + y, z)); };
    block(0, 10, ZF, 8.4, BH); roof(0, 10.5, 4.7, TY + BH + 0.35, 6.4, 0.9, TY + BH + 4.6, ZC); wins([-8.1, -5.5, 5.5, 8.1], [1.9, 5.6, 8.8], ZF + 0.03);
    for (const s of [-1, 1]) { block(s * 13.9, 3.9, ZF - 0.9, 6.6, 7.6); roof(s * 13.9, 4.4, 3.8, TY + 7.95, 1.6, 1.0, TY + 10.6, ZF - 0.9 - 3.3); wins([s * 12.3, s * 15.5], [1.9, 5.5], ZF - 0.87); }
    // 正中的凸出一间：大门、三扇窗、卷涡山花
    S.push(P(box(7.0, 3.5, 1.0), 0, TY + 1.75, ZF + 0.35)); A.push(P(box(6.9, BH - 3.5, 1.0), 0, TY + 3.5 + (BH - 3.5) / 2, ZF + 0.35)); T.push(P(box(7.5, 0.5, 1.5), 0, TY + BH + 0.1, ZF + 0.3), P(box(7.2, 0.26, 1.2), 0, TY + 3.6, ZF + 0.35)); wins([-2.2, 0, 2.2], [5.6, 8.8], ZF + 0.88);
    const vs = new THREE.Shape(); vs.moveTo(-3.6, 0); vs.quadraticCurveTo(-3.6, 1.7, -2.3, 1.7); vs.quadraticCurveTo(-1.6, 1.7, -1.6, 2.7); vs.lineTo(-1.6, 3.2); vs.absarc(0, 3.2, 1.6, Math.PI, 0, true); vs.lineTo(1.6, 2.7); vs.quadraticCurveTo(1.6, 1.7, 2.3, 1.7); vs.quadraticCurveTo(3.6, 1.7, 3.6, 0); vs.lineTo(-3.6, 0);
    A.push(extrude(vs, 0.7).translate(0, TY + BH + 0.35, ZF + 0.1)); for (const [x, y] of [[-2.5, 1.9], [2.5, 1.9], [0, 5.0]]) G.push(P(new THREE.SphereGeometry(0.3, 12, 10), x, TY + BH + 0.5 + y, ZF + 0.45));
    const eye = glowM(1.0, 0.74, 0.42, 0.3); T.push(P(new THREE.TorusGeometry(0.95, 0.13, 8, 28), 0, TY + BH + 3.3, ZF + 0.82));
    const door = mesh(new THREE.PlaneGeometry(2.3, 3.2).translate(0, TY + 1.62, ZF + 0.87), decal(gateTex(), { color: 0x9a7c5c }), { cast: false }); for (const s of [-1, 1]) T.push(P(cyl(0.2, 0.23, 3.1, 14), s * 1.6, TY + 1.55, ZF + 1.0), P(box(0.56, 0.2, 0.56), s * 1.6, TY + 3.2, ZF + 1.0)); T.push(P(box(4.2, 0.3, 0.9), 0, TY + 3.42, ZF + 0.95)); S.push(P(box(5.2, 0.16, 0.5), 0, TY + 0.08, ZF + 1.1));
    for (const x of [-7.6, -5.0, 5.0, 7.6]) { A.push(P(box(1.1, 1.3, 1.1), x, TY + BH + 1.5, ZC + 3.5)); R.push(...gable(0.62, TY + BH + 2.15, TY + BH + 2.8, ZC + 4.1, ZC + 3.0, 0.1).map(q => q.translate(x, 0, 0))); }
    // 钟楼：方塔、四面钟、敞开的钟亭、铜绿的钟形顶
    const TZ = ZC - 0.3, T0 = TY + BH + 0.3, TS = 10.2; A.push(P(box(5.2, TS, 5.2), 0, T0 + TS / 2, TZ)); for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) T.push(P(box(0.6, TS, 0.6), dx * 2.5, T0 + TS / 2, TZ + dz * 2.5)); T.push(P(box(5.9, 0.4, 5.9), 0, T0 + TS + 0.2, TZ), P(box(5.6, 0.3, 5.6), 0, T0 + 4.3, TZ));
    const face = new THREE.MeshStandardMaterial({ map: clockTex(), alphaTest: 0.5, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.15 }); face.emissiveMap = face.map; const CYc = T0 + 7.0, hands = [];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, pv = new THREE.Group(); pv.position.set(Math.sin(a) * 2.63, CYc, TZ + Math.cos(a) * 2.63); pv.rotation.y = a; pv.add(mesh(new THREE.CircleGeometry(2.0, 40), face, { cast: false }));
      const hm = mesh(box(0.14, 1.55, 0.04).translate(0, 0.68, 0.05), paint(0x141416, 0.5), { cast: false }), hh = mesh(box(0.2, 1.05, 0.04).translate(0, 0.44, 0.07), hm.material, { cast: false }); pv.add(hm, hh); hands.push([hm, hh]); b.add(pv); }
    const BY = T0 + TS + 0.4, bell = arcadeWall(-2.5, 2.5, 3.8, [[0, ra(1.45, 1.6)]], 0.6); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; A.push(P(bell, Math.sin(a) * 2.0, BY, TZ + Math.cos(a) * 2.0, 0, a, 0)); } T.push(P(box(5.6, 0.4, 5.6), 0, BY + 4.0, TZ));
    C.push(P(lathe([[3.05, 0], [3.1, 0.4], [2.8, 1.5], [2.0, 2.8], [1.05, 3.5], [0.72, 3.7], [0.72, 4.7], [0.95, 4.8], [0.55, 5.7], [0.14, 6.4], [0.001, 6.6]], 24), 0, BY + 4.2, TZ)); G.push(P(new THREE.SphereGeometry(0.3, 12, 10), 0, BY + 11.0, TZ), P(cyl(0.02, 0.05, 1.6, 6), 0, BY + 12.0, TZ)); G.push(P(lathe([[0.001, 0], [0.5, 0.15], [0.62, 0.7], [0.2, 0.95], [0.001, 1.0]], 14), 0, BY + 1.6, TZ));
    b.add(mesh(boxUV(merge(A)), plaster), mesh(boxUV(merge(S)), stone), mesh(boxUV(merge(T.map(flat))), trim), mesh(merge(R), slate), mesh(boxUV(merge(C)), copper), mesh(merge(WN), win, { cast: false }), mesh(merge(G), gold), door, mesh(new THREE.CircleGeometry(0.92, 28).translate(0, TY + BH + 3.3, ZF + 0.82), eye, { cast: false }));
    const iron = decal(ironTex(), { alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.5 });
    lowWall(g, { bay: 4.1, h: 0.32, t: 0.44, pw: 0.56, ph: 1.3, mat: stone, capMat: trim, top: () => new THREE.SphereGeometry(0.26, 12, 10).translate(0, 0.26, 0), topMat: trim, extra: (r, len, n, bay) => { const F = []; for (let i = 0; i < n; i++) F.push(P(uvMul(new THREE.PlaneGeometry(bay - 0.6, 0.92), Math.round((bay - 0.6) / 0.55), 1), i * bay + bay / 2, 0.9, 0)); r.add(mesh(merge(F), iron, { cast: false })); } });
    GLOWS.push(k => { win.emissiveIntensity = 0.06 + 1.3 * k * k; face.emissiveIntensity = 0.12 + 0.9 * k; eye.emissiveIntensity = 0.2 + 1.6 * k; });
    state.updates.push((dt, t) => { if (!g.visible) return; const m = t * 0.35 * (0.3 + 0.7 * state.flow); for (const [hm, hh] of hands) { hm.rotation.z = -m; hh.rotation.z = -m / 12; } }); return g;
  }

  // ====================================================================
  // 北欧：层层陡坡木瓦顶的木板殿，山花上的龙首，顶上的小塔和尖顶；殿后一棵通天的世界树，殿前两块符文石
  const staveTex = () => rw(canvasTex(128, 128, (x, w, hh) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#3b2a1d', '#33241a', '#42301f', '#2e2017'][i % 4]; x.fillRect(i * 16, 0, 16, hh); x.fillStyle = '#17100b'; x.fillRect(i * 16, 0, 1.6, hh); } x.fillStyle = 'rgba(160,130,90,0.08)'; for (let i = 0; i < 260; i++) x.fillRect(Math.random() * w, Math.random() * hh, 1, 5 + Math.random() * 26); }));
  const knotTex = () => canvasTex(128, 224, (x, w, hh) => { x.fillStyle = '#3a2819'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#b08a4e'; x.lineWidth = 5; for (let j = 0; j < 9; j++) for (const sx of [14, w - 14]) { x.beginPath(); x.arc(sx, 14 + j * 25, 10, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(14, 0); x.lineTo(14, hh); x.moveTo(w - 14, 0); x.lineTo(w - 14, hh); x.stroke();
    x.fillStyle = '#120c08'; x.beginPath(); x.moveTo(30, hh); x.lineTo(30, 70); x.arc(64, 70, 34, Math.PI, 0); x.lineTo(98, hh); x.closePath(); x.fill(); x.strokeStyle = '#6e5330'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#6e5330'; x.fillRect(62, 70, 4, hh); for (const y of [110, 160, 200]) x.fillRect(34, y, 60, 5); });
  const runeTex = () => canvasTex(64, 192, (x, w, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round';   // 五个字，每个字是几笔折线
    const R = [[[[32, 4], [32, 34]], [[32, 10], [46, 18], [32, 26]]], [[[20, 4], [20, 34]], [[20, 19], [44, 4]], [[20, 19], [44, 34]]], [[[32, 4], [32, 34]], [[18, 12], [46, 26]]], [[[20, 34], [32, 4], [44, 34]]], [[[22, 4], [42, 34]], [[42, 4], [22, 34]]]];
    R.forEach((strokes, i) => { for (const pts of strokes) { x.beginPath(); pts.forEach(([px, py], k) => { if (k) x.lineTo(px, py + i * 37 + 2); else x.moveTo(px, py + i * 37 + 2); }); x.stroke(); } }); });
  const leafTex = () => rw(canvasTex(128, 128, (x, w, hh) => { x.fillStyle = '#24451f'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 900; i++) { x.fillStyle = ['#2f5a26', '#1c3a1a', '#3d6e2e', '#4f8236', '#16301a'][Math.floor(Math.random() * 5)]; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * hh, 2 + Math.random() * 5, 1.5 + Math.random() * 3, Math.random() * 3, 0, 7); x.fill(); } }));
  function norse() {
    const g = new THREE.Group(), b = body(g, 1.42, -27.9), ZF = -29.0, HZ = 6.4, ZC = ZF - HZ, A = [], R = [], D = [];
    const wood = new THREE.MeshStandardMaterial({ map: staveTex(), roughness: 0.85 }), dark = paint(0x1c140e, 0.8), gold = metal(0xcaa24a, 0.4), shingle = mat('clay_roof_tiles_03', 0.9, 0.46, 0.7, [1.16, 0.86, 0.6]); wood.map.repeat.set(1 / 1.5, 1 / 1.5); shingle.side = THREE.DoubleSide;
    const tier = (hx, hz, y0, h) => A.push(P(box(hx * 2, h, hz * 2), 0, y0 + h / 2, ZC));
    const eave = (ex, ez, ey, ix, iz, iy) => { const k = skirt(ex, ez, ey, ix, iz, iy, { sag: -0.12, lift: 0, nu: 2, nv: 4 }); R.push(k.geo.translate(0, 0, ZC)); D.push(...k.hips.map(h => h.translate(0, 0, ZC))); };
    tier(7.6, HZ, TY, 2.7); eave(8.5, HZ + 0.9, TY + 2.5, 5.4, 4.3, TY + 7.0); tier(5.4, 4.3, TY + 6.6, 2.4); eave(6.1, 5.0, TY + 8.7, 3.4, 3.0, TY + 13.0); tier(3.4, 3.0, TY + 12.6, 3.0);
    const NY = TY + 15.6, NR = NY + 5.4; R.push(...gable(3.4, NY, NR, ZC + 3.0, ZC - 3.0, 0.5)); for (const zf of [ZC + 3.0, ZC - 3.0]) A.push(tri([-3.4, NY, zf], [3.4, NY, zf], [0, NR, zf]), tri([3.4, NY, zf], [-3.4, NY, zf], [0, NR, zf]));   // 中殿的两坡顶，山花朝前
    const TQ = NR - 1.4; A.push(P(box(2.4, 3.6, 2.4), 0, TQ + 1.8, ZC)); R.push(...gable(1.2, TQ + 3.6, TQ + 5.6, ZC + 1.2, ZC - 1.2, 0.35)); A.push(tri([-1.2, TQ + 3.6, ZC + 1.2], [1.2, TQ + 3.6, ZC + 1.2], [0, TQ + 5.6, ZC + 1.2])); R.push(P(pyramid(0.8, 6.0), 0, TQ + 7.6, ZC));
    const PZ = ZF + 0.9; A.push(P(box(4.2, 3.6, 1.9), 0, TY + 1.8, PZ - 0.05)); R.push(...gable(2.1, TY + 3.6, TY + 7.0, PZ + 0.9, PZ - 1.0, 0.45)); A.push(tri([-2.1, TY + 3.6, PZ + 0.9], [2.1, TY + 3.6, PZ + 0.9], [0, TY + 7.0, PZ + 0.9]));   // 门廊
    const ds = new THREE.Shape(); ds.moveTo(0, 0); ds.lineTo(0.35, 0); ds.quadraticCurveTo(0.9, 0.5, 1.2, 1.3); ds.quadraticCurveTo(1.5, 1.7, 2.15, 1.55); ds.lineTo(2.25, 1.8); ds.lineTo(1.8, 1.95); ds.lineTo(2.2, 2.2); ds.lineTo(1.55, 2.25); ds.lineTo(1.35, 2.6); ds.lineTo(1.2, 2.1); ds.quadraticCurveTo(0.7, 1.7, 0.5, 1.0); ds.quadraticCurveTo(0.3, 0.5, 0, 0.5); ds.lineTo(0, 0);
    const dragon = extrude(ds, 0.16).translate(0, 0, -0.08).rotateY(-Math.PI / 2); for (const [y, z, k] of [[NR - 0.25, ZC + 3.4, 1], [TY + 6.8, PZ + 1.25, 0.72], [TQ + 5.45, ZC + 1.5, 0.6]]) D.push(P(dragon.clone().scale(k, k, k), 0, y, z)); D.push(P(dragon, 0, NR - 0.25, ZC - 3.4, 0, Math.PI, 0));
    const door = mesh(new THREE.PlaneGeometry(2.3, 3.3).translate(0, TY + 1.68, PZ + 0.91), decal(knotTex()), { cast: false });
    // 世界树：殿后崖下长上来的巨树，枝头的金色光点随进度亮起
    const bark = new THREE.MeshStandardMaterial({ map: staveTex(), roughness: 1, color: 0x8a7a66 }), leaf = new THREE.MeshStandardMaterial({ map: leafTex(), roughness: 0.95 }), mote = glowM(1.0, 0.82, 0.4, 0.3), TR = [], LF = [], MT = [], TX = 0, TZ = -50; bark.map.repeat.set(0.25, 0.08); leaf.map.repeat.set(3, 3);
    TR.push(P(cyl(2.3, 4.2, 52, 14), TX, 8, TZ)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; TR.push(P(cyl(0.7, 1.7, 10, 8), TX + Math.cos(a) * 3.6, -14, TZ + Math.sin(a) * 3.6, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)); }
    for (let i = 0; i < 11; i++) { const a = -0.25 + i / 10 * (Math.PI + 0.5), up = 24 + ih(i, 5) * 8, len = 15 + ih(i, 9) * 11, ex = TX + Math.cos(a) * len, ez = TZ - Math.sin(a) * len * 0.55 + 3, ey = up + 7 + ih(i, 2) * 9;
      TR.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(TX, up, TZ), V3(TX + Math.cos(a) * len * 0.5, up + 7, TZ - Math.sin(a) * len * 0.25), V3(ex, ey, ez)), 10, 0.75, 7, false));
      for (let j = 0; j < 4; j++) { const r = 3.6 + ih(i * 4 + j, 7) * 2.6; LF.push(P(new THREE.IcosahedronGeometry(r, 2).scale(1.2, 0.78, 1.1), ex + (ih(i, j + 20) - 0.5) * 9, ey + (ih(i, j + 30) - 0.3) * 8, ez + (ih(i, j + 40) - 0.5) * 7)); MT.push(P(new THREE.SphereGeometry(0.16, 6, 5), ex + (ih(i, j + 50) - 0.5) * 12, ey - 2.5 - ih(i, j + 60) * 4, ez + 3 + ih(i, j + 70) * 4)); } }
    for (let i = 0; i < 9; i++) LF.push(P(new THREE.IcosahedronGeometry(5 + ih(i, 77) * 2.4, 2).scale(1.25, 0.85, 1.1), TX + (i - 4) * 4.6, 40 + ih(i, 88) * 9 - Math.abs(i - 4) * 0.8, TZ + 2));
    g.add(mesh(merge(TR), bark), mesh(merge(LF), leaf), mesh(merge(MT), mote, { cast: false, receive: false }));
    // 符文石
    const rune = new THREE.MeshStandardMaterial({ color: 0x0c1014, roughness: 0.9, emissive: new THREE.Color(0.45, 0.8, 1.0), emissiveIntensity: 0.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); rune.emissiveMap = rune.map = runeTex(); const RS = [], RP = [];
    for (const s of [-1, 1]) { RS.push(...taper(0.62, 0.24, TY, 2.7, 0.14, s * 8.4, -23.4)); RP.push(P(new THREE.PlaneGeometry(0.72, 2.1), s * 8.4, TY + 1.4, -23.4 + 0.215, -0.05, 0, 0)); OBST.push([s * 8.4, -23.4, 0.85, 'norse']); }
    g.add(mesh(boxUV(merge(RS)), M.block), mesh(merge(RP), rune, { cast: false, receive: false }));
    b.add(mesh(boxUV(merge(A)), wood), mesh(merge(R), shingle), mesh(merge(D.map(flat)), dark), door);
    const shA = paint(0x9a2b1e, 0.7), shB = paint(0x2b4a7a, 0.7);
    fence(g, len => { const r = new THREE.Group(), n = Math.max(1, Math.round(len / 3.2)), bay = len / n, Wd = [P(box(len, 0.1, 0.09), len / 2, 0.92, 0), P(box(len, 0.1, 0.09), len / 2, 0.5, 0)], SA = [], SB = [], BO = [];
      for (let i = 0; i <= n; i++) Wd.push(P(box(0.2, 1.2, 0.2), i * bay, 0.6, 0), P(pyramid(0.17, 0.22), i * bay, 1.31, 0)); for (let i = 0; i < n; i++) { (i % 2 ? SA : SB).push(P(cyl(0.44, 0.44, 0.07, 18), i * bay + bay / 2, 0.72, 0, Math.PI / 2, 0, 0)); BO.push(P(new THREE.SphereGeometry(0.11, 8, 6).scale(1, 1, 0.9), i * bay + bay / 2, 0.72, 0)); }
      r.add(mesh(merge(Wd.map(flat)), dark)); if (SA.length) r.add(mesh(merge(SA), shA)); if (SB.length) r.add(mesh(merge(SB), shB)); r.add(mesh(merge(BO), gold)); return r; });
    GLOWS.push(k => { mote.emissiveIntensity = 0.2 + 3.4 * k; rune.emissiveIntensity = 0.35 + 2.2 * k; }); return g;
  }

  // ====================================================================
  // 伊斯兰黄金时代：高大的门墙和尖拱龛，两翼两层拱廊，砖墙上的琉璃几何砖饰，松石蓝的穹顶，两座观星塔；门墙上一面缓缓转动的星盘
  const tileTex = () => rw(canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#133d80'; x.fillRect(0, 0, w, hh); const star = (cx, cy, r, c, lw) => { x.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, rr = k % 2 ? r * 0.52 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = c; x.fill(); x.lineWidth = lw; x.strokeStyle = '#dfe6dc'; x.stroke(); };
    for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { star(i * 128, j * 128, 46, '#1a8f9a', 2); star(i * 128, j * 128, 15, '#d9b24a', 1.5); } for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { star(64 + i * 128, 64 + j * 128, 28, '#1c5fa8', 2); star(64 + i * 128, 64 + j * 128, 10, '#1a8f9a', 1.5); }
    x.strokeStyle = 'rgba(223,230,220,0.7)'; x.lineWidth = 1.6; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.strokeRect(i * 128 + 30, j * 128 + 30, 68, 68); }));
  const domeTex = () => rw(canvasTex(128, 128, (x, w, hh) => { x.fillStyle = '#1fa2a8'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#0f5f78'; x.lineWidth = 5; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 128, hh); x.stroke(); x.beginPath(); x.moveTo(i * 64 + 128, 0); x.lineTo(i * 64, hh); x.stroke(); } x.fillStyle = '#e9d37a'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(i * 64, j * 64, 5, 0, 7); x.fill(); } }));
  const reteTex = () => canvasTex(256, 256, (x, w) => { const c = w / 2; x.clearRect(0, 0, w, w); x.strokeStyle = '#e6c25a'; x.lineWidth = 9; x.beginPath(); x.arc(c, c, c - 8, 0, 7); x.stroke(); x.lineWidth = 6; x.beginPath(); x.arc(c, c + 26, 64, 0, 7); x.stroke(); x.beginPath(); x.arc(c - 10, c - 30, 92, 0.3, 2.6); x.stroke();
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = 60 + (i % 3) * 22; x.beginPath(); x.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); x.lineTo(c + Math.cos(a + 0.22) * (r + 30), c + Math.sin(a + 0.22) * (r + 30)); x.lineTo(c + Math.cos(a + 0.4) * r, c + Math.sin(a + 0.4) * r); x.stroke(); } x.fillStyle = '#e6c25a'; x.beginPath(); x.arc(c, c, 10, 0, 7); x.fill(); x.fillRect(c - 3, 8, 6, w - 16); });
  const screenTex = glow => rw(canvasTex(64, 64, (x, w, hh) => { x.fillStyle = glow ? '#000' : '#2a1d12'; x.fillRect(0, 0, w, hh); x.fillStyle = glow ? '#fff' : '#0c0806'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r = k % 2 ? 7 : 13; x.lineTo(16 + i * 32 + Math.cos(a) * r, 16 + j * 32 + Math.sin(a) * r); } x.closePath(); x.fill(); } }));
  function wisdom() {
    const g = new THREE.Group(), b = body(g, 1.15, -27.9), ZF = -28.9, A = [], Tl = [], Tm = [], G = [], SC = [];
    const brick = mat('large_sandstone_blocks', 1.7, 1.16, 1.25, [1.26, 1.0, 0.72]), tile = decal(tileTex(), { roughness: 0.35 }), domeM = decal(domeTex(), { roughness: 0.3 }), gold = metal(0xe0bb52, 0.3), screen = new THREE.MeshStandardMaterial({ map: screenTex(false), roughness: 0.8, emissive: new THREE.Color(1, 0.6, 0.26), emissiveIntensity: 0.1, emissiveMap: screenTex(true) }), darkM = paint(0x0b0806, 1), turq = paint(0x1fa2a8, 0.35);
    domeM.map.repeat.set(10, 4);
    // 门墙：一面高墙里开一个尖拱大龛
    const pa = og(1.7, 5.9, 6.6); A.push(arcadeWall(-6.6, 6.6, 16.4, [[0, pa]], 2.8).translate(0, TY, ZF - 2.8)); Tm.push(ring(1.7, 5.9, 0.36, 6.6, 0.34).translate(0, TY, ZF - 0.1));
    const strip = (w, h, x, y, z, ru, rv) => Tl.push(P(uvMul(new THREE.PlaneGeometry(w, h), ru, rv), x, y, z)); for (const s of [-1, 1]) strip(1.5, 15.2, s * 5.65, TY + 7.8, ZF + 0.02, 1, 10); strip(9.8, 2.5, 0, TY + 14.6, ZF + 0.02, 6, 1.6);
    A.push(P(box(13.6, 0.5, 3.2), 0, TY + 16.65, ZF - 1.4), P(box(9.0, 13, 0.4), 0, TY + 6.5, ZF - 5.0), P(box(13.2, 16.4, 2.4), 0, TY + 8.2, ZF - 4.0)); strip(8.4, 12.2, 0, TY + 6.1, ZF - 2.75, 5, 7);   // 龛的后墙贴满琉璃
    const idoor = mesh(new THREE.PlaneGeometry(2.6, 4.6).translate(0, TY + 2.3, ZF - 2.72), darkM, { cast: false }); Tm.push(ring(0.55, 1.85, 0.22, 2.9, 0.2).translate(0, TY, ZF - 2.74));
    for (const s of [-1, 1]) Tm.push(P(cyl(0.32, 0.36, 16.4, 12), s * 6.6, TY + 8.2, ZF - 0.05));
    // 两翼：两层尖拱廊，洞里是透光的花格
    const lo = og(0.6, 1.95, 2.5), hi = og(0.55, 1.75, 1.8); for (const s of [-1, 1]) { const x0 = s > 0 ? 6.6 : -18.6, cxs = [2.0, 6.0, 10.0].map(v => x0 + v); A.push(arcadeWall(x0, x0 + 12, 9.4, cxs.map(c => [c, lo]), 0.9, cxs.map(c => [c, 5.3, hi])).translate(0, TY, ZF - 1.9), P(box(12, 9.4, 5.2), x0 + 6, TY + 4.7, ZF - 4.6), P(box(12.4, 0.4, 6.6), x0 + 6, TY + 9.6, ZF - 4.0));
      for (const c of cxs) { SC.push(P(uvMul(new THREE.PlaneGeometry(2.9, 4.3), 3, 4.4), c, TY + 2.15, ZF - 1.94), P(uvMul(new THREE.PlaneGeometry(2.6, 3.5), 2.7, 3.6), c, TY + 7.05, ZF - 1.94)); } strip(12, 0.8, x0 + 6, TY + 8.95, ZF - 0.98, 7.5, 0.5); strip(12, 0.5, x0 + 6, TY + 4.9, ZF - 0.98, 7.5, 0.31); }
    // 穹顶和鼓座
    const DZ = ZF - 9.2, DY = TY + 11.4; A.push(P(cyl(5.5, 5.5, 3.8, 36), 0, DY + 1.9, DZ), P(box(13.2, 11.4, 9), 0, TY + 5.7, DZ)); const drum = mesh(uvMul(cyl(5.56, 5.56, 1.6, 36, 1), 9, 1).translate(0, DY + 2.6, DZ), tile, { cast: false });
    const dome = mesh(lathe([[5.5, 0], [5.85, 0.9], [5.9, 2.2], [5.4, 4.2], [4.3, 6.0], [2.8, 7.5], [1.25, 8.6], [0.28, 9.3], [0.001, 9.6]], 40).translate(0, DY + 3.8, DZ), domeM); G.push(P(lathe([[0.3, 0], [0.5, 0.3], [0.16, 0.8], [0.34, 1.2], [0.001, 1.9]], 12), 0, DY + 13.3, DZ));
    // 观星塔
    for (const s of [-1, 1]) { const tx = s * 19.9, tz = ZF - 1.4; A.push(P(cyl(1.0, 1.2, 21, 18), tx, TY + 10.5, tz), P(lathe([[1.0, 0], [1.55, 0.7], [1.6, 0.95], [1.05, 0.95]], 18), tx, TY + 20.6, tz)); for (const y of [6, 12, 17.5]) Tl.push(P(uvMul(cyl(1.19 - y * 0.0085, 1.2 - y * 0.0085, 1.1, 18, 1, true), 5, 0.6), tx, TY + y, tz));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; Tm.push(P(cyl(0.07, 0.07, 2.2, 6), tx + Math.cos(a) * 0.9, TY + 22.65, tz + Math.sin(a) * 0.9)); } Tm.push(P(lathe([[1.1, 0], [1.18, 0.25], [0.9, 0.95], [0.4, 1.45], [0.001, 1.7]], 18), tx, TY + 23.75, tz));
      G.push(P(new THREE.TorusGeometry(0.62, 0.04, 6, 24), tx, TY + 26.4, tz), P(new THREE.TorusGeometry(0.62, 0.04, 6, 24), tx, TY + 26.4, tz, 0, Math.PI / 2, 0.5), P(cyl(0.03, 0.03, 1.1, 6), tx, TY + 25.9, tz)); }
    // 星盘
    const AY = TY + 13.95, plate = mesh(cyl(1.5, 1.5, 0.12, 40).rotateX(Math.PI / 2).translate(0, AY, ZF + 0.1), gold), rete = mesh(new THREE.CircleGeometry(1.42, 40), decal(reteTex(), { alphaTest: 0.4, metalness: 0.9, roughness: 0.35, color: 0xfff0c0 }), { cast: false }); rete.position.set(0, AY, ZF + 0.19);
    const lampM = glowM(1.0, 0.66, 0.28, 1.0), lamp = mesh(lathe([[0.001, 0], [0.26, 0.2], [0.34, 0.55], [0.16, 0.9], [0.05, 1.0]], 12).translate(0, TY + 7.4, ZF - 1.4), lampM, { cast: false }); G.push(P(cyl(0.015, 0.015, 4.2, 4), 0, TY + 10.5, ZF - 1.4));
    b.add(mesh(boxUV(merge(A)), brick), mesh(merge(Tl), tile, { cast: false }), mesh(merge(Tm.map(flat)), turq), mesh(merge(G), gold), mesh(merge(SC), screen, { cast: false }), idoor, drum, dome, plate, rete, lamp);
    lowWall(g, { bay: 4.2, h: 0.8, t: 0.42, pw: 0.6, ph: 1.05, mat: brick, face: tile, faceW: 1.0, top: () => new THREE.SphereGeometry(0.34, 14, 8, 0, TAU, 0, Math.PI / 2), topMat: turq });
    GLOWS.push(k => { screen.emissiveIntensity = 0.05 + 1.1 * k * k; lampM.emissiveIntensity = 0.7 + 2.2 * k; }); state.updates.push((dt, t) => { if (g.visible) rete.rotation.z = -t * 0.05 * (0.4 + 0.6 * state.flow); }); return g;
  }

  return { gothic, tenshu, ziggurat, greek, egypt, stepwell, maya, sahel, baroque, norse, wisdom };
}
