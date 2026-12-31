// 阿佩克斯 · 写实场景（试剑坪）。实拍材质与天空来自 Poly Haven（CC0），松树用 ez-tree（MIT）。
// 这个文件由九个分段拼成：core mats court hall pine nature trial theme main。
// ======================================================================
// 分段：core
// 样板场景·核心：渲染器、实拍材质加载、天空光照、后期。素材来自 Poly Haven（CC0）。
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeArch } from './arch.js';

THREE.Cache.enabled = true;
const QS = new URLSearchParams(location.search), LOW = QS.get('q') === 'low' || matchMedia('(pointer: coarse)').matches, RES = window.__res || (LOW ? '1k' : '2k');
const LOCAL = QS.get('assets') || window.__assets || '', PH = LOCAL || 'https://dl.polyhaven.org/file/ph-assets/';       // 素材根目录：默认直接用 Poly Haven，收进仓库后改成本地路径
const canvas = document.getElementById('view') || document.createElement('canvas'), ownCanvas = !canvas.parentNode; if (ownCanvas) { canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block;outline:none'; canvas.tabIndex = 0; document.body.appendChild(canvas); }
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1 : 2)); renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const MAXA = renderer.capabilities.getMaxAnisotropy(), texLoader = new THREE.TextureLoader(), pending = [];
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 8000);
const TAU = Math.PI * 2, clamp01 = v => Math.min(1, Math.max(0, v)), ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

const TCACHE = new Map();
function tex(url, srgb, rep) { const ck = srgb ? null : url + '|' + (rep || 1); if (ck && TCACHE.has(ck)) return TCACHE.get(ck); let done; pending.push(new Promise(r => { done = r; })); const t = texLoader.load(url, () => done(), undefined, () => { console.warn('贴图未载入', url); done(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXA; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.repeat.set(rep, rep); if (ck) TCACHE.set(ck, t); return t; }
/** 一套实拍材质：颜色、法线、AO 与粗糙度。size 是一张贴图在世界里铺多少米（几何体的 UV 以米为单位）。 */
function ph(slug, o = {}) {
  const res = o.res || RES, b = PH + 'Textures/jpg/' + res + '/' + slug + '/' + slug + '_', rep = 1 / (o.size || 1);
  const m = new THREE.MeshStandardMaterial({ roughness: o.rough ?? 1, metalness: 0, color: o.tint ?? 0xffffff });
  if (!o.noMap) m.map = tex(b + 'diff_' + res + '.jpg', true, rep);
  if (!o.noNormal) { m.normalMap = tex(b + 'nor_gl_' + res + '.jpg', false, rep); if (o.normal) m.normalScale.set(o.normal, o.normal); }
  const arm = tex(b + 'arm_' + res + '.jpg', false, rep); m.aoMap = arm; m.roughnessMap = arm; if (o.ao != null) m.aoMapIntensity = o.ao;
  return m;
}
/** 给方正的几何体按世界坐标铺 UV（单位米）：每个面按它朝向的轴来投影。 */
function boxUV(g) {
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v; if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); } uv[i * 2] = u; uv[i * 2 + 1] = v; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const uvMul = (g, su, sv) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); return g; };
/** 摆放一个几何体（克隆后平移旋转），用于合并。 */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3();
function P(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const c = g.clone(); c.applyMatrix4(_m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s)); return c; }
const merge = list => mergeGeometries(list.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); return g; }), false);
const mesh = (g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = o.cast !== false; x.receiveShadow = o.receive !== false; return x; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);
const lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);

/** 本地素材里的天空是一张 PNG：左半 RGB 尾数、右半指数（tools/pack_assets.py 从 .hdr 原样转出），这里还原成浮点贴图。 */
async function loadSkyPng(url) {
  const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('天空贴图未载入 ' + url)); i.src = url; });
  const w = im.width / 2, h = im.height, c = document.createElement('canvas'); c.width = im.width; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const a = x.getImageData(0, 0, w, h).data, e = x.getImageData(w, 0, w, h).data, d = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { const k = i * 4, ex = e[k]; if (ex) { const f = Math.pow(2, ex - 128) / 255; d[k] = a[k] * f; d[k + 1] = a[k + 1] * f; d[k + 2] = a[k + 2] * f; } d[k + 3] = 1; }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true; return t;
}
/** 天空：载入一张实拍全景天空，找出太阳的方向和颜色，再把太阳本体压暗（它的光改由方向光提供，这样才有清晰的影子）。 */
async function loadSky(slug, res = RES) {
  const hdr = LOCAL ? await loadSkyPng(PH + 'HDRIs/png/' + res + '/' + slug + '_' + res + '.png') : await new RGBELoader().setDataType(THREE.FloatType).loadAsync(PH + 'HDRIs/hdr/' + res + '/' + slug + '_' + res + '.hdr');
  const d = hdr.image.data, w = hdr.image.width, h = hdr.image.height, n = d.length / (w * h); let best = 0, bi = 0;
  for (let i = 0; i < w * h; i++) { const l = d[i * n] * 0.2126 + d[i * n + 1] * 0.7152 + d[i * n + 2] * 0.0722; if (l > best) { best = l; bi = i; } }
  const col = bi % w, row = Math.floor(bi / w), topFirst = hdr.flipY !== false, v = topFirst ? 1 - (row + 0.5) / h : (row + 0.5) / h, el = (v - 0.5) * Math.PI, phi = ((col + 0.5) / w - 0.5) * TAU;
  const dir = new THREE.Vector3(Math.cos(el) * Math.cos(phi), Math.sin(el), Math.cos(el) * Math.sin(phi));
  const sc = new THREE.Color(d[bi * n], d[bi * n + 1], d[bi * n + 2]); const mx = Math.max(sc.r, sc.g, sc.b) || 1; sc.multiplyScalar(1 / mx);
  const CL = 40; let hr = 0, hg = 0, hb = 0, hn = 0, r0 = Math.floor(h * 0.47), r1 = Math.floor(h * 0.5);
  for (let i = 0; i < w * h; i++) { const l = Math.max(d[i * n], d[i * n + 1], d[i * n + 2]); if (l > CL) { const k = CL / l; d[i * n] *= k; d[i * n + 1] *= k; d[i * n + 2] *= k; } }
  for (let r = r0; r < r1; r++) for (let c = 0; c < w; c += 4) { const i = (r * w + c) * n; hr += d[i]; hg += d[i + 1]; hb += d[i + 2]; hn++; }
  hdr.needsUpdate = true; hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = hdr; farScene.environment = hdr; farScene.background = hdr;
  return { hdr, dir, color: sc, peak: best, elevation: el * 180 / Math.PI, horizon: new THREE.Color(hr / hn, hg / hn, hb / hn), info: [w, h, n, hdr.flipY] };
}
// 后期：环境遮蔽、轻微泛光、镜头质感（暗角、冷暖分离、颗粒）、色调映射
const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4 });
const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
const farScene = new THREE.Scene(); composer.addPass(new RenderPass(farScene, camera));   // 远景（天空、远山、云海）单独一层，不参与环境遮蔽
const mainPass = new RenderPass(scene, camera); mainPass.clear = false; mainPass.clearDepth = true; composer.addPass(mainPass);
const gtao = new GTAOPass(scene, camera, innerWidth, innerHeight); gtao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.2, thickness: 1.2, scale: 1.25, samples: 16 }); gtao.blendIntensity = 1; composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.12, 0.7, 0.92); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.3 }, uGrain: { value: 0.045 }, uSat: { value: 1.06 }, uCon: { value: 1.1 }, uTint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uTime; uniform float uVig; uniform float uGrain; uniform float uSat; uniform float uCon; uniform vec3 uTint; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); c.rgb = pow(max(c.rgb, vec3(0.0)) / 0.18, vec3(uCon)) * 0.18; float v = smoothstep(0.9, 0.25, length(vUv - 0.5)); c.rgb *= mix(1.0 - uVig, 1.0, v); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); c.rgb = mix(vec3(l), c.rgb, uSat); c.rgb *= mix(vec3(0.95, 0.99, 1.06), vec3(1.05, 1.0, 0.94), smoothstep(0.03, 0.7, l)); float n = fract(sin(dot(vUv * (1.0 + fract(uTime)), vec2(12.9898, 78.233))) * 43758.5453); c.rgb *= uTint * (1.0 + (n - 0.5) * uGrain); gl_FragColor = c; }' });
composer.addPass(grade); composer.addPass(new OutputPass());
const state = { running: true, t: 0, tw: 0, flow: 1, post: true, updates: [], q: LOW ? 0 : 2 };   // tw、flow：世界自己的钟和它走得多快（熵蚀越重越慢）
/** 画质分档：2 高（环境遮蔽、泛光、4096 阴影），1 中（降分辨率、2048 阴影），0 低（关后期）。帧率持续偏低时自动降一档。 */
function setQuality(q, sun) { state.q = q; const pr = Math.min(devicePixelRatio, q === 2 ? 2 : q === 1 ? 1.25 : 1); renderer.setPixelRatio(pr); composer.setPixelRatio(pr); composer.setSize(innerWidth, innerHeight); gtao.enabled = q > 0; bloom.enabled = q > 0; if (sun) { const s = q === 2 ? 4096 : q === 1 ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } } }

// ======================================================================
// 分段：mats
// 噪声与材质库
const ih = (x, z) => { let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let nv = 0, ndx = 0, ndz = 0;
function noised(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz), a = ih(ix, iz), b = ih(ix + 1, iz), c = ih(ix, iz + 1), d = ih(ix + 1, iz + 1), k = a - b - c + d; nv = a + (b - a) * ux + (c - a) * uz + k * ux * uz; ndx = 6 * fx * (1 - fx) * (b - a + k * uz); ndz = 6 * fz * (1 - fz) * (c - a + k * ux); }
function fbm(x, z, oct = 4) { let a = 0, b = 0.5; for (let i = 0; i < oct; i++) { noised(x, z); a += b * nv; b *= 0.5; const t = 1.6 * x - 1.2 * z; z = 1.2 * x + 1.6 * z; x = t; } return a; }
function eroded(x, z, oct = 9) { let a = 0, b = 1, dx = 0, dz = 0; for (let i = 0; i < oct; i++) { noised(x, z); dx += ndx; dz += ndz; a += b * nv / (1 + dx * dx + dz * dz); b *= 0.5; const t = 1.6 * x - 1.2 * z; z = 1.2 * x + 1.6 * z; x = t; } return a; }
/** 用一个函数画一张灰度贴图：f(u, v) 返回 0..1。 */
function grayTex(S, f) { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = Math.round(clamp01(f(i / S, j / S)) * 255), k = (j * S + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = MAXA; return t; }
/** 改一张颜色贴图的色调（逐像素，所有浏览器都能用）：gain 亮度，sat 饱和度，tint 是乘上去的颜色 [r, g, b]。照片里的污渍和斑驳都保留。 */
function retone(m, gain, sat, tint) { const t = m.map; let done = false; const go = () => { if (done) return; const im = t.image; if (!im || !im.width) return; done = true; clearInterval(iv); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data, T = tint || [1, 1, 1]; for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; a[i] = Math.min(255, (l + (a[i] - l) * sat) * gain * T[0]); a[i + 1] = Math.min(255, (l + (a[i + 1] - l) * sat) * gain * T[1]); a[i + 2] = Math.min(255, (l + (a[i + 2] - l) * sat) * gain * T[2]); } x.putImageData(d, 0, 0); t.image = c; t.needsUpdate = true; }, iv = setInterval(go, 150); state.updates.push(go); return m; }   // 定时器之外，每帧也试一次：页面在后台时定时器会被拖慢
/** 朝上的面落雪：按世界坐标的噪声成片出现，不是整面刷白。lo/hi 是朝上的程度，cut 越小雪越多，freq 是雪斑的疏密。 */
const SNOW = { k: { value: 1 }, c: { value: new THREE.Color(0.9, 0.925, 0.96) } }, DRIFT = [], ROOFSNOW = [], HALLS = {};
// 各文明的建筑：CN 是中式的栏杆（换成别的文明时隐藏），ARCHS 是建好的别种建筑，TAGV 给挡人的东西查“它现在在不在”，GLOWS 是随进度亮起来的窗
const CN = new THREE.Group(), ARCHS = {}, TAGV = { hall: CN }, GLOWS = [];
// 机关的状态：done 九座碑各自亮没亮，p 亮了几成，fin 九座全亮后的收尾（0 到 1），其余是各宗门机关要用到的把手
const MECH = { done: [], p: 0, fin: 0, sect: 'jiange', fog: 1, expo: 1, bg: 1, snow0: 1, driftOp0: 1, seaBase: -96, snap: 0, leaf: [], herbs: [], gears: [], tips: [], lamps: [], bolts: [], cityWin: null, swords: null };
function snowTop(m, lo = 0.55, hi = 0.8, cut = 0.45, freq = 0.8) {
  const head = '#include <common>\nvarying vec3 vSN; varying vec3 vSP;';
  m.onBeforeCompile = sh => {
    sh.uniforms.uSnowK = SNOW.k; sh.uniforms.uSnowC = SNOW.c;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', head).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvSN = normalize(mat3(modelMatrix) * objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', head + '\nuniform float uSnowK; uniform vec3 uSnowC;\nfloat sH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat sVN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sH(i), sH(i + vec2(1.0, 0.0)), f.x), mix(sH(i + vec2(0.0, 1.0)), sH(i + vec2(1.0, 1.0)), f.x), f.y); }')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat sM = sVN(vSP.xz * ' + freq.toFixed(3) + ') * 0.62 + sVN(vSP.xz * ' + (freq * 4.3).toFixed(3) + ') * 0.26 + sVN(vSP.xz * ' + (freq * 17).toFixed(3) + ') * 0.12; float sK = smoothstep(' + lo.toFixed(3) + ', ' + hi.toFixed(3) + ', normalize(vSN).y) * smoothstep(' + (cut - 0.07).toFixed(3) + ', ' + (cut + 0.07).toFixed(3) + ', sM) * uSnowK; diffuseColor.rgb = mix(diffuseColor.rgb, uSnowC, sK);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.92, sK);');
  };
  m.customProgramCacheKey = () => 'snowTop' + [lo, hi, cut, freq].join('_'); return m;
}
const M = {};
function buildMats() {
  M.paving = ph('large_floor_tiles_02', { size: 3.2 });
  M.stone = ph('beige_wall_001', { size: 1.3 });                                  // 栏杆的石料：偏白的细石
  M.stoneR = ph('beige_wall_001', { size: 0.5 });                                 // 同一种石料，给车出来的圆件用
  M.carve = ph('beige_wall_001', { size: 1.3, noNormal: true });                  // 栏板的浮雕面
  for (const k of ['stone', 'stoneR', 'carve']) { retone(M[k], 1.5, 0.32, [1, 0.985, 0.95]); M[k].aoMapIntensity = 1.5; }
  M.wall = ph('japanese_stone_wall', { size: 3.2 });
  M.block = ph('large_sandstone_blocks', { size: 2.6 });
  M.snow = ph('snow_02', { size: 2.6 });
  M.snowG = ph('snow_02', { size: 1.4 });
  for (const k of ['snow', 'snowG']) M[k].color.setRGB(2.0, 2.06, 2.16);          // 这张雪的照片本身偏灰，提到新雪该有的亮度                                          // 有厚度的积雪
  M.redWall = retone(ph('grey_plaster', { size: 2.4 }), 1, 0); M.redWall.color.setRGB(0.95, 0.27, 0.2, THREE.SRGBColorSpace);   // 旧红墙：灰泥的斑驳染成朱红
  M.lacquer = retone(ph('grey_plaster', { size: 1.1, rough: 0.6 }), 0.96, 0); M.lacquer.color.setRGB(0.86, 0.2, 0.15, THREE.SRGBColorSpace);   // 柱子和门框的朱漆
  M.green = retone(ph('grey_plaster', { size: 0.7, rough: 0.75 }), 0.75, 0); M.green.color.setRGB(0.3, 0.62, 0.58, THREE.SRGBColorSpace);    // 斗拱的青绿
  M.roof = retone(ph('clay_roof_tiles_03', { size: 1 }), 0.62, 0.06, [0.9, 0.95, 1.06]);   // 青灰筒瓦
  snowTop(M.stone, 0.6, 0.9, 0.5, 0.7); snowTop(M.stoneR, 0.55, 0.9, 0.5, 0.7); snowTop(M.block, 0.6, 0.9, 0.58, 1.3); snowTop(M.roof, 0.42, 0.7, 0.5, 0.45);
  M.bronze = ph('green_metal_rust', { size: 0.9 }); M.bronze.metalnessMap = M.bronze.aoMap; M.bronze.metalness = 1; M.bronze.color.set(0xb9b08a);   // 带铜绿的青铜
}

// ======================================================================
// 分段：court
// 试剑坪：石板地、残雪、汉白玉栏杆、香炉
function carveTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 128); x.filter = 'blur(1.6px)';
  x.strokeStyle = '#d2d2d2'; x.lineWidth = 9; x.strokeRect(10, 10, 492, 108);
  x.fillStyle = '#5a5a5a'; x.fillRect(24, 24, 464, 80);
  x.strokeStyle = '#c6c6c6'; x.lineWidth = 6; x.lineCap = 'round';
  const cloud = (cx, cy, s, f) => { x.beginPath(); for (let a = 0; a < 9.4; a += 0.2) { const r = s * (0.25 + a * 0.085); x.lineTo(cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * 0.62); } x.stroke(); };
  cloud(256, 66, 34, 1); cloud(256, 66, 34, -1); cloud(140, 64, 24, 1); cloud(372, 64, 24, -1); cloud(70, 64, 16, -1); cloud(442, 64, 16, 1);
  const t = new THREE.CanvasTexture(c); t.anisotropy = MAXA; return t;
}
/** 一段栏杆，沿 +x 从 0 到 len：地栿、望柱（带柱头）、栏板（浮雕）、净瓶、寻杖；扶手上和根部有积雪。seed 让每段的雪不一样。 */
function buildRail(len, seed = 1) {
  const n = Math.max(1, Math.round(len / 2.05)), bay = len / n, S = [], R = [], C = [], N = [];
  S.push(P(box(len, 0.14, 0.3), len / 2, 0.07, 0));
  const cap = lathe([[0.11, 0], [0.135, 0.04], [0.125, 0.075], [0.078, 0.11], [0.112, 0.17], [0.12, 0.25], [0.095, 0.34], [0.045, 0.415], [0.001, 0.44]], 16);
  const vase = lathe([[0.03, 0], [0.055, 0.02], [0.04, 0.05], [0.075, 0.13], [0.06, 0.2], [0.032, 0.25], [0.05, 0.285], [0.035, 0.3]], 12);
  for (let i = 0; i <= n; i++) { const x = i * bay; S.push(P(box(0.24, 1.08, 0.24), x, 0.68, 0), P(box(0.3, 0.06, 0.3), x, 1.2, 0)); R.push(P(cap, x, 1.23, 0)); }
  for (let i = 0; i < n; i++) {
    const x0 = i * bay + 0.12, L = bay - 0.24, xc = x0 + L / 2, r1 = ih(i, seed), r2 = ih(i, seed + 7);
    S.push(P(box(L, 0.5, 0.1), xc, 0.39, 0), P(box(L, 0.07, 0.14), xc, 0.675, 0), P(box(L, 0.05, 0.07), xc, 1.005, 0));
    R.push(P(cyl(0.06, 0.06, L, 8), xc, 1.075, 0, 0, 0, Math.PI / 2));
    for (const f of [0.27, 0.73]) R.push(P(vase, x0 + L * f, 0.71, 0));
    const pl = new THREE.PlaneGeometry(L - 0.12, 0.4); C.push(P(pl, xc, 0.39, 0.0515), P(pl, xc, 0.39, -0.0515, 0, Math.PI, 0));
    if (r1 > 0.25) N.push(P(new THREE.SphereGeometry(1, 12, 6).scale(L * (0.26 + r1 * 0.24), 0.03, 0.054), x0 + L * (0.3 + r2 * 0.4), 1.126, 0));          // 扶手上的雪
    for (const s of [-1, 1]) if (ih(i, seed + 3 + s) > 0.3) N.push(P(new THREE.SphereGeometry(1, 12, 6).scale(L * (0.34 + r2 * 0.3), 0.1 + r1 * 0.09, 0.2 + r2 * 0.1), xc + (r1 - 0.5) * 0.4, 0.0, s * (0.22 + r2 * 0.08)));   // 根部的雪堆
  }
  const g = new THREE.Group(); g.add(mesh(boxUV(merge(S)), M.stone), mesh(merge(R), M.stoneR), mesh(merge(C), M.carve, { cast: false })); if (N.length) g.add(mesh(merge(N), M.snowG, { cast: false })); return g;
}
/** 鼎式香炉：石座、三足、鼓腹、双耳、炉盖。 */
function buildCenser() {
  const g = new THREE.Group(), B = [];
  g.add(mesh(boxUV(merge([P(box(2.2, 0.3, 2.2), 0, 0.15, 0), P(box(1.8, 0.3, 1.8), 0, 0.45, 0)])), M.block));
  B.push(P(lathe([[0.001, 0.62], [0.3, 0.6], [0.56, 0.72], [0.66, 0.98], [0.62, 1.2], [0.5, 1.3], [0.56, 1.36], [0.6, 1.44], [0.52, 1.46], [0.5, 1.4], [0.001, 1.4]], 28), 0, 0.6, 0));
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; B.push(P(lathe([[0.07, 0], [0.1, 0.05], [0.07, 0.25], [0.13, 0.62], [0.001, 0.7]], 12), Math.cos(a) * 0.42, 0.6, Math.sin(a) * 0.42)); }
  for (const s of [-1, 1]) B.push(P(new THREE.TorusGeometry(0.2, 0.045, 8, 20, Math.PI), s * 0.6, 2.0, 0, 0, Math.PI / 2, 0));
  B.push(P(lathe([[0.5, 0], [0.46, 0.1], [0.3, 0.26], [0.12, 0.34], [0.1, 0.44], [0.16, 0.5], [0.001, 0.58]], 24), 0, 2.02, 0));
  g.add(mesh(merge(B), M.bronze)); return g;
}
function buildCourt(world) {
  buildMats(); M.carve.bumpMap = carveTex(); M.carve.bumpScale = 6;
  const H = 30.3, g = new THREE.PlaneGeometry(H * 2, H * 2); g.rotateX(-Math.PI / 2); uvMul(g, H * 2, H * 2); world.add(mesh(g, M.paving, { cast: false }));
  const body = boxUV(box(H * 2 + 1.4, 14, H * 2 + 1.4)); body.translate(0, -7.02, 0); world.add(mesh(body, M.wall));
  // 残雪：一层带透明度的雪，靠边、靠栏杆的地方厚，中间薄
  const sg = new THREE.PlaneGeometry(H * 2, H * 2); sg.rotateX(-Math.PI / 2); const sm = M.snow.clone(); sm.transparent = true; sm.depthWrite = false; sm.polygonOffset = true; sm.polygonOffsetFactor = -2;
  sm.alphaMap = grayTex(1024, (u, v) => { const x = (u - 0.5) * 2, z = (v - 0.5) * 2, edge = Math.max(Math.abs(x), Math.abs(z)), n = fbm(u * 9 + 3, v * 9 + 7, 5), fine = fbm(u * 60, v * 60, 3); const k = n * 0.85 + fine * 0.3, e = ss(0.86, 0.99, edge); return ss(0.6 - e * 0.5, 0.66 - e * 0.5, k); });
  const sn = mesh(sg, sm, { cast: false }); sn.position.y = 0.012; sn.renderOrder = 1; sm.map = M.snow.map.clone(); sm.map.repeat.set(H * 2 / 2.6, H * 2 / 2.6); sm.normalMap = M.snow.normalMap.clone(); sm.normalMap.repeat.copy(sm.map.repeat); sm.aoMap = sm.roughnessMap = null; world.add(sn); DRIFT.push(sn);
  world.add(CN); const rail = (x, z, ry, len, seed) => { const r = buildRail(len, seed); r.position.set(x, 0, z); r.rotation.y = ry; CN.add(r); };
  rail(-H + 0.15, H - 0.15, 0, H - 4.15, 11); rail(4, H - 0.15, 0, H - 4.15, 23); rail(H - 0.15, H - 0.15, Math.PI / 2, H * 2 - 0.3, 37); rail(-H + 0.15, -H + 0.15, -Math.PI / 2, H * 2 - 0.3, 51);
  const steps = []; for (let i = 0; i < 12; i++) steps.push(P(box(8, 0.17, 0.36), 0, -0.085 - i * 0.17, H + 0.18 + i * 0.36)); world.add(mesh(boxUV(merge(steps)), M.block));
  // 扫到一边的雪堆
  const piles = []; for (let i = 0; i < 16; i++) { const a = ih(i, 91), b = ih(i, 92), side = i % 4, t = (a - 0.5) * 52, r = 0.7 + b * 1.3, x = side === 0 ? t : side === 1 ? 28.4 : side === 2 ? t : -28.4, z = side === 0 ? 28.3 : side === 1 ? t : -20.6, sgm = new THREE.SphereGeometry(1, 14, 8); const p = sgm.attributes.position; for (let k = 0; k < p.count; k++) { const d = 1 + (fbm(p.getX(k) * 2 + i, p.getZ(k) * 2, 3) - 0.5) * 0.5; p.setXYZ(k, p.getX(k) * d, p.getY(k), p.getZ(k) * d); } if (side === 2 && Math.abs(x) < 7) continue; piles.push(P(sgm.scale(r, 0.16 + b * 0.16, r * (0.6 + a * 0.5)), x, 0.0, z, 0, a * 6, 0)); }
  const pm = mesh(merge(piles), M.snowG.clone(), { cast: false }); pm.geometry.computeVertexNormals(); world.add(pm); DRIFT.push(pm);
  PROPS.censer = buildCenser(); PROPS.censer.position.set(0, 0, 1); world.add(PROPS.censer);
}

// ======================================================================
// 分段：hall
// 藏锋殿：台基、踏跺、朱柱、额枋彩画、斗拱、隔扇、庑殿顶（筒瓦、瓦当、屋脊、脊兽、积雪）
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXA; return t; }
const latticeTex = () => canvasTex(256, 1024, (x, w, h) => {
  x.clearRect(0, 0, w, h); const top = 40, mid = h * 0.6, low = h * 0.68;
  x.fillStyle = '#5a5a5a'; for (let i = 0; i <= 9; i++) { x.fillRect(22 + i * (w - 50) / 9, top, 6, mid - top); } for (let j = 0; j <= 22; j++) x.fillRect(22, top + j * (mid - top) / 22, w - 44, 6);
  x.fillStyle = '#787878'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26); x.fillRect(0, 0, 22, h); x.fillRect(w - 22, 0, 22, h); x.fillRect(0, mid, w, low - mid); x.fillRect(22, low, w - 44, h - low - 26);
  x.strokeStyle = '#454545'; x.lineWidth = 5; x.strokeRect(40, low + 22, w - 80, h - low - 70); x.strokeRect(36, mid + 12, w - 72, low - mid - 24);
  x.fillStyle = 'rgba(20,8,6,0.22)'; for (let i = 0; i < 260; i++) x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 1 + Math.random() * 16);
  const g = x.createLinearGradient(0, h * 0.7, 0, h); g.addColorStop(0, 'rgba(60,50,40,0)'); g.addColorStop(1, 'rgba(70,62,52,0.5)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, h);
});
const paintTex = () => canvasTex(1024, 128, (x, w, h) => {
  x.fillStyle = '#1d4a48'; x.fillRect(0, 0, w, h); x.fillStyle = '#213a66'; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18);
  for (let i = 0; i < 4; i++) { const cx = 128 + i * 256; x.strokeStyle = '#c9a44a'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 96, 64); x.lineTo(cx - 40, 26); x.lineTo(cx + 40, 26); x.lineTo(cx + 96, 64); x.lineTo(cx + 40, 102); x.lineTo(cx - 40, 102); x.closePath(); x.stroke(); x.fillStyle = '#2b5f8a'; x.fill(); x.beginPath(); x.arc(cx, 64, 24, 0, 7); x.fillStyle = '#2f7a5a'; x.fill(); x.stroke(); x.beginPath(); x.arc(cx, 64, 9, 0, 7); x.fillStyle = '#d8c58a'; x.fill(); }
  x.strokeStyle = '#c9a44a'; x.lineWidth = 3; x.strokeRect(2, 20, w - 4, h - 40);
  x.fillStyle = 'rgba(10,10,10,0.25)'; for (let i = 0; i < 900; i++) x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 9, 1 + Math.random() * 3);
  x.fillStyle = 'rgba(120,112,100,0.16)'; for (let i = 0; i < 300; i++) x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 14, 1 + Math.random() * 4);
});
const plaqueTex = (name = '藏锋殿') => canvasTex(512, 192, (x, w, h) => { x.fillStyle = '#16243f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a44a'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#d9b860'; x.font = '900 118px "Songti SC","STSong","Noto Serif SC","SimSun",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, h / 2 + 6); });
/** 殿身一层。o.IN 大于零时屋顶做成腰檐（中间留给上一层），o.noBase 不建台基，o.noPlaque 不挂匾。 */
function buildHall(world, G = world, o = {}) {
  const IN = o.IN || 0, Z0 = -31, FZ = -22, TY = 1.5, XR = 14.1 + IN, ZE = 9.4 - IN, EY = 8.75, RH = o.RH || 5.6, LIFT = IN ? 0.9 : 1.15, SL = 11.2 * ZE / 9.4, TS = 1.5, yOf = v => EY + RH * Math.pow(Math.max(0, 1 - v), 1.75);
  const red = M.lacquer, green = M.green, tile = M.roof; if (!M.roofBase) { M.roofBase = M.roof.clone(); M.roofBase.side = THREE.DoubleSide; M.roofBase.color.set(0x8f949b); }
  const tileBase = M.roofBase, paint = M.paint || (M.paint = new THREE.MeshStandardMaterial({ map: paintTex(), roughness: 0.6 }));
  // 台基与踏跺
  if (!o.noBase) {
    const S = [P(box(47, TY, 20), 0, TY / 2, Z0 - 1)]; for (let i = 0; i < 9; i++) S.push(P(box(10, TY / 9, 0.38), 0, TY - (i + 0.5) * TY / 9, FZ + 0.19 + i * 0.38)); for (const s of [-1, 1]) S.push(P(box(0.7, 0.4, 3.9), s * 5.35, TY / 2 + 0.05, FZ + 1.72, Math.atan2(TY, 3.42)));
    world.add(mesh(boxUV(merge(S)), M.block));
    const top = new THREE.PlaneGeometry(47, 20); top.rotateX(-Math.PI / 2); uvMul(top, 47, 20); const tp = mesh(top, M.paving, { cast: false }); tp.position.set(0, TY + 0.004, Z0 - 1); world.add(tp);
    let seed = 61; for (const [x0, len] of [[-23.3, 17.9], [5.4, 17.9]]) { const r = buildRail(len, seed += 9); r.position.set(x0, TY, FZ - 0.25); CN.add(r); }
  }
  // 柱、柱础、墙
  const C = [], B = [], W = []; for (let i = 0; i < 8; i++) for (const z of [FZ - 2.5, FZ - 6.2]) { const x = -17.5 + i * 5; C.push(P(uvMul(cyl(0.3, 0.33, 6.1, 24), 2, 6), x, TY + 3.05, z)); B.push(P(lathe([[0.5, 0], [0.52, 0.08], [0.44, 0.2], [0.36, 0.22]], 24), x, TY, z)); }
  W.push(P(box(35.6, 6.1, 0.3), 0, TY + 3.05, FZ - 12.5), P(box(0.3, 6.1, 6.3), -17.65, TY + 3.05, FZ - 9.35), P(box(0.3, 6.1, 6.3), 17.65, TY + 3.05, FZ - 9.35));
  G.add(mesh(merge(C), red), mesh(merge(B), M.stoneR), mesh(boxUV(merge(W)), M.redWall), mesh(box(35, 6, 5.6).translate(0, TY + 3, FZ - 9.3), new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 1 }), { cast: false }));
  // 隔扇：每间四扇，镂空的格心前后两层（有厚度），后面衬一层纸
  const lm = M.lattice || (M.lattice = new THREE.MeshStandardMaterial({ map: latticeTex(), color: new THREE.Color().setRGB(0.88, 0.26, 0.19, THREE.SRGBColorSpace), alphaTest: 0.5, roughness: 0.62, side: THREE.DoubleSide })), L = [], Pp = [];
  for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const x = -15 + i * 5 + (k - 1.5) * 1.09; L.push(P(new THREE.PlaneGeometry(1.07, 5.2), x, TY + 2.75, FZ - 6.2), P(new THREE.PlaneGeometry(1.07, 5.2), x, TY + 2.75, FZ - 6.165)); Pp.push(P(new THREE.PlaneGeometry(1.0, 2.9), x, TY + 3.75, FZ - 6.26)); }
  G.add(mesh(merge(L), lm), mesh(merge(Pp), M.paper || (M.paper = new THREE.MeshStandardMaterial({ color: 0xcfc3a6, roughness: 0.9, emissive: 0x3a2c14, emissiveIntensity: 0.5 })), { cast: false }), mesh(boxUV(box(40, 0.36, 0.34).translate(0, TY + 0.18, FZ - 6.2)), red), mesh(boxUV(box(40, 0.5, 0.34).translate(0, TY + 5.6, FZ - 6.2)), red));
  // 额枋（彩画）、斗拱、挑檐桁、椽子
  const beam = box(40.6, 0.62, 0.42); uvMul(beam, 6, 1); G.add(mesh(beam.translate(0, TY + 6.0, FZ - 2.5), paint), mesh(boxUV(box(41, 0.18, 0.62).translate(0, TY + 6.4, FZ - 2.5)), red));
  const D = []; for (let i = 0; i < 33; i++) { const x = -20 + i * 1.25, y = TY + 6.5, z = FZ - 2.5; D.push(P(box(0.4, 0.24, 0.4), x, y + 0.12, z), P(box(1.0, 0.17, 0.2), x, y + 0.33, z), P(box(0.2, 0.17, 1.5), x, y + 0.33, z + 0.3), P(box(1.2, 0.17, 0.2), x, y + 0.6, z + 0.55), P(box(0.2, 0.17, 2.2), x, y + 0.6, z + 0.5), P(box(0.3, 0.14, 0.3), x, y + 0.76, z + 1.45), P(box(1.2, 0.15, 0.2), x, y + 0.88, z + 1.45)); }
  G.add(mesh(boxUV(merge(D)), green), mesh(uvMul(cyl(0.2, 0.2, 43, 12), 40, 1).rotateZ(Math.PI / 2).translate(0, TY + 7.5, FZ - 1.05), red));
  const raf = new THREE.InstancedMesh(cyl(0.075, 0.075, 3.4, 8).rotateX(Math.PI / 2), red, 150), im = new THREE.Matrix4(), iq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.26, 0, 0)), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < 150; i++) raf.setMatrixAt(i, im.compose(new THREE.Vector3(-22.4 + i * 0.3, TY + 7.72, FZ - 1.0), iq, one)); raf.castShadow = raf.receiveShadow = true; G.add(raf);
  // 庑殿顶：四个坡面。底下一层是板瓦，上面顺坡的一垄垄是筒瓦，檐口每垄一枚瓦当
  const slopes = [[0, Z0 + IN, 0, 1, 1, 0, XR], [0, Z0 - IN, 0, -1, -1, 0, XR], [XR, Z0, 1, 0, 0, -1, IN], [-XR, Z0, -1, 0, 0, 1, IN]], pt = (sl, l, v, dy = 0) => { const w = sl[6] + v * ZE, s = w > 1e-6 ? clamp01(Math.abs(l) / w) : 0, y = yOf(v) + LIFT * v * v * v * s * s * s + dy; return new THREE.Vector3(sl[0] + sl[2] * v * ZE + sl[4] * l, y, sl[1] + sl[3] * v * ZE + sl[5] * l); };
  const surf = (sl, dy, nu, nvv, metric) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= nvv; j++) for (let i = 0; i <= nu; i++) { const v = j / nvv, w = sl[6] + v * ZE, l = (i / nu * 2 - 1) * w, p = pt(sl, l, v, dy); pos.push(p.x, p.y, p.z); if (metric) uv.push(l / TS, v * SL / TS); else uv.push(i / nu, v); } for (let j = 0; j < nvv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const tubeUV = (g, len) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 0.35, u.getX(i) * len / TS); return g; };
  const bases = [], thin = [], thick = [], tubes = [], eaves = [], disc = cyl(0.098, 0.098, 0.04, 10).rotateX(Math.PI / 2);
  for (const sl of slopes) {
    bases.push(surf(sl, 0, 48, 14, true)); thin.push(surf(sl, 0.1, 48, 14)); thick.push(surf(sl, 0.165, 48, 14)); const W1 = sl[6] + ZE, ep = [];
    for (let l = -W1 + 0.16; l < W1; l += 0.32) { const v0 = sl[6] > 0 ? Math.max(0, (Math.abs(l) - sl[6]) / ZE) : Math.abs(l) / ZE; if (v0 > 0.96) continue; const pts = []; for (let j = 0; j <= 9; j++) pts.push(pt(sl, l, v0 + (1.012 - v0) * j / 9, 0.05)); tubes.push(tubeUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 9, 0.078, 6, false), (1.012 - v0) * SL)); const e = pts[9]; tubes.push(P(disc, e.x, e.y - 0.006, e.z, 0, Math.atan2(sl[2], sl[3]), 0)); }
    for (let j = 0; j <= 28; j++) ep.push(pt(sl, (j / 28 * 2 - 1) * W1, 1.0, -0.05)); eaves.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ep), 56, 0.095, 4, false));
  }
  G.add(mesh(merge(bases), tileBase), mesh(merge(tubes), tile), mesh(merge(eaves), red));
  // 屋面积雪：薄的一层落在瓦垄之间，厚的一层盖住瓦垄；越靠屋脊越多，檐口晒化了
  const snowM = (k, f) => { const m = new THREE.MeshStandardMaterial({ color: M.snow.color, map: M.snow.map.clone(), normalMap: M.snow.normalMap.clone(), roughness: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaMap: M['snowA' + k] || (M['snowA' + k] = grayTex(512, f)) }); m.map.repeat.set(14, 4); m.normalMap.repeat.set(14, 4); return m; };
  const nz = (u, v) => fbm(u * 9 + 5, v * 3 + 1, 4) * 0.9 + fbm(u * 40, v * 14, 2) * 0.12;
  const s1 = mesh(merge(thin), snowM(1, (u, v) => ss(0.3 + v * 0.34, 0.4 + v * 0.34, nz(u, v))), { cast: false }); s1.renderOrder = 2;
  const s2 = mesh(merge(thick), snowM(2, (u, v) => ss(0.47 + v * 0.3, 0.52 + v * 0.3, nz(u, v)) * ss(1.0, 0.82, v)), { cast: false }); s2.renderOrder = 3; G.add(s1, s2); ROOFSNOW.push(s1, s2);
  // 正脊、垂脊、脊端、脊兽
  const RY = yOf(0), R = IN ? [uvMul(boxUV(merge([P(box(XR * 2 + 0.7, 0.6, 0.5), 0, RY + 0.12, Z0 + IN), P(box(XR * 2 + 0.7, 0.6, 0.5), 0, RY + 0.12, Z0 - IN), P(box(0.5, 0.6, IN * 2), XR, RY + 0.12, Z0), P(box(0.5, 0.6, IN * 2), -XR, RY + 0.12, Z0)])), 1 / TS, 1 / TS)] : [uvMul(boxUV(P(box(XR * 2 + 0.6, 0.55, 0.5), 0, RY + 0.2, Z0)), 1 / TS, 1 / TS), uvMul(P(cyl(0.3, 0.3, XR * 2 + 0.8, 10).rotateZ(Math.PI / 2), 0, RY + 0.62, Z0), 0.6, 19)];
  const beast = lathe([[0.1, 0], [0.125, 0.07], [0.07, 0.16], [0.115, 0.27], [0.085, 0.36], [0.04, 0.45], [0.001, 0.48]], 8);
  for (const s of [-1, 1]) { if (!IN) R.push(tubeUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.1, 0.5], [0.75, 0.75], [1.2, 1.4], [1.05, 2.15], [0.55, 2.5], [0.2, 2.25]].map(([a, b]) => new THREE.Vector3(s * (XR + a), RY + b, Z0))), 14, 0.24, 7, false), 3)); for (const f of [0, 1]) { const sl = slopes[f], pts = []; for (let j = 0; j <= 10; j++) { const v = j / 10; pts.push(pt(sl, s * (sl[6] + v * ZE), v, 0.16)); } R.push(tubeUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.22, 7, false), 14)); for (const v of [0.78, 0.835, 0.89, 0.945, 0.995]) { const p = pt(sl, s * (sl[6] + v * ZE), v, 0.34); R.push(P(beast, p.x, p.y, p.z)); } } }
  G.add(mesh(merge(R), tile));
  const RS = []; if (!IN) for (let i = 0; i < 9; i++) { const a = ih(i, 71), b = ih(i, 72); RS.push(P(new THREE.SphereGeometry(1, 12, 8).scale(1.1 + a * 1.5, 0.14 + b * 0.1, 0.35), -XR + 1.6 + i * (XR * 2 - 3.2) / 8 + (a - 0.5) * 1.2, RY + 0.9, Z0)); }
  if (!IN) { const rs = mesh(merge(RS), M.snowG, { cast: false }); G.add(rs); ROOFSNOW.push(rs); }
  if (o.noPlaque) return; const pq = mesh(new THREE.PlaneGeometry(3.4, 1.28), M.plaque || (M.plaque = new THREE.MeshStandardMaterial({ map: plaqueTex(), roughness: 0.5 })), { cast: false }); pq.position.set(0, TY + 6.95, FZ - 2.05); pq.rotation.x = 0.16; G.add(pq, mesh(box(3.6, 1.44, 0.12).translate(0, TY + 6.95, FZ - 2.14), red));
}

/** 几重檐的殿：下面每层是腰檐，往上一层比一层收小，最上一层是庑殿顶。用到时才建。 */
function hallTiers(world, n) {
  if (HALLS[n]) return HALLS[n]; const root = new THREE.Group(); let g = root;
  for (let i = 0; i < n; i++) { const top = i === n - 1; buildHall(world, g, { IN: top ? 0 : 3.2, RH: top ? 5.6 : 2.7, noBase: true, noPlaque: i > 0 }); if (!top) { const u = new THREE.Group(), sx = 0.9, sy = 0.68, sz = 0.64; u.scale.set(sx, sy, sz); u.position.set(0, 8.75 + 2.7 - 0.35 - sy * 1.5, 29.5 * sz - 31); g.add(u); g = u; } }
  world.add(root); return HALLS[n] = root;
}

// ======================================================================
// 分段：pine
// 古松与山石
/** 本地素材里的模型是一个 .json（gltf 加上写在里面的 base64 数据）：在内存里拼成 GLB 交给加载器，贴图按相对路径取。 */
async function loadPacked(base, name) {
  const j = await (await fetch(base + name)).json(), bin = Uint8Array.from(atob(j.buffers[0].uri.split(',')[1]), c => c.charCodeAt(0)); delete j.buffers[0].uri;
  const js = new TextEncoder().encode(JSON.stringify(j)), jl = (js.length + 3) & ~3, bl = (bin.length + 3) & ~3, glb = new Uint8Array(28 + jl + bl), dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, glb.length, true); dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); glb.fill(32, 20, 20 + jl); glb.set(js, 20);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); glb.set(bin, 28 + jl); return new GLTFLoader().parseAsync(glb.buffer, base);
}
async function loadPH(slug) { const man = new THREE.LoadingManager(); let res; if (LOCAL) res = await loadPacked(PH + 'Models/gltf/1k/' + slug + '/', slug + '_1k.json'); else { const j = await (await fetch('https://api.polyhaven.com/files/' + slug)).json(), g = j.gltf['1k'].gltf; man.setURLModifier(u => { for (const k in g.include) if (u.endsWith(k)) return g.include[k].url; return u; }); res = await new GLTFLoader(man).loadAsync(g.url); } res.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = MAXA; } }); return res.scene; }
function makePine(ez, seed, k) {
  const t = new ez.Tree(); t.loadPreset('Pine Medium'); const o = t.options; o.seed = seed; o.type = 'deciduous';
  Object.assign(o.branch, { levels: 3, children: { 0: 5, 1: 3, 2: 3 }, angle: { 1: 84, 2: 52, 3: 42 }, start: { 1: 0.56, 2: 0.3, 3: 0.25 }, length: { 0: 8.5 * k, 1: 6.6 * k, 2: 2.8 * k, 3: 0.9 * k }, radius: { 0: 0.5 * k, 1: 0.55, 2: 0.6, 3: 0.6 }, taper: { 0: 0.62, 1: 0.7, 2: 0.7, 3: 0.7 }, gnarliness: { 0: 0.32, 1: 0.3, 2: 0.22, 3: 0.1 }, twist: { 0: 0.5, 1: 0.2, 2: 0, 3: 0 }, sections: { 0: 14, 1: 10, 2: 8, 3: 6 }, segments: { 0: 12, 1: 8, 2: 6, 3: 4 } });
  o.branch.force = { direction: { x: 0.9, y: 0.4, z: 0.2 }, strength: 0.02 }; Object.assign(o.leaves, { type: 'pine', count: 6, size: 0.95 * k, sizeVariance: 0.45, angle: 30, start: 0.3 }); o.bark.type = 'pine';
  t.generate(); t.traverse(m => { if (!m.isMesh) return; const old = m.material, leaf = m === t.leavesMesh || old.alphaTest > 0 || old.transparent; m.material = new THREE.MeshStandardMaterial({ map: old.map, normalMap: old.normalMap || null, aoMap: old.aoMap || null, roughnessMap: old.roughnessMap || null, roughness: leaf ? 0.78 : 1, metalness: 0, side: leaf ? THREE.DoubleSide : THREE.FrontSide, alphaTest: leaf ? 0.5 : 0, color: leaf ? 0x86977a : 0xffffff }); if (!leaf) snowTop(m.material, 0.5, 0.86, 0.44, 1.7); m.castShadow = m.receiveShadow = true; }); return t;
}
/** 花树和枯树：枝形比松树矮而开张。花树把叶片按明暗染成深浅两种粉；枯树不带叶，树皮晒得发白。 */
function makeTree(ez, kind, seed, k) {
  if (kind === 'pine') return makePine(ez, seed, k);
  const LEAF = { green: ['0.03, 0.08, 0.018', '0.12, 0.25, 0.055'], autumn: ['0.3, 0.07, 0.012', '0.75, 0.33, 0.04'] }[kind] || ['0.6, 0.2, 0.3', '0.92, 0.6, 0.7'];   // 花树粉，常绿，秋叶（线性色；在真显卡上对过）
  const t = new ez.Tree(); try { t.loadPreset('Ash Medium'); } catch (e) {} const o = t.options, dead = kind === 'dead'; o.seed = seed; o.type = 'deciduous';
  Object.assign(o.branch, { levels: 3, children: { 0: dead ? 4 : 6, 1: dead ? 3 : 4, 2: 3 }, angle: { 1: 58, 2: 48, 3: 40 }, start: { 1: 0.38, 2: 0.3, 3: 0.2 }, length: { 0: 4.6 * k, 1: 4.4 * k, 2: 2.6 * k, 3: 1.1 * k }, radius: { 0: 0.36 * k, 1: 0.6, 2: 0.62, 3: 0.6 }, taper: { 0: 0.6, 1: 0.7, 2: 0.7, 3: 0.7 }, gnarliness: { 0: dead ? 0.42 : 0.28, 1: 0.3, 2: 0.25, 3: 0.12 }, twist: { 0: 0.3, 1: 0.1, 2: 0, 3: 0 }, sections: { 0: 10, 1: 8, 2: 6, 3: 5 }, segments: { 0: 10, 1: 7, 2: 5, 3: 4 } });
  o.branch.force = { direction: { x: 0, y: 1, z: 0 }, strength: 0.012 }; Object.assign(o.leaves, { type: 'ash', count: dead ? 1 : 14, size: 1.05 * k, sizeVariance: 0.5, angle: 40, start: 0.15 }); o.bark.type = 'oak';
  t.generate(); t.traverse(m => { if (!m.isMesh) return; const old = m.material, leaf = m === t.leavesMesh || old.alphaTest > 0 || old.transparent; if (leaf && dead) { m.visible = false; return; }
    m.material = new THREE.MeshStandardMaterial({ map: old.map, normalMap: old.normalMap || null, aoMap: old.aoMap || null, roughnessMap: old.roughnessMap || null, roughness: leaf ? 0.8 : 1, metalness: 0, side: leaf ? THREE.DoubleSide : THREE.FrontSide, alphaTest: leaf ? 0.5 : 0, color: leaf ? 0xffffff : dead ? 0xcdbb9e : 0x9a8f86 });
    if (leaf) MECH.leaf.push(m.material); if (leaf) m.material.customProgramCacheKey = () => 'leaf-' + kind;   /* 几种树的染色函数源码相同，不给各自的键就会共用头一个编译出来的着色器，颜色全一样 */
    if (leaf) m.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat bl = dot(diffuseColor.rgb, vec3(0.2, 0.7, 0.1)); diffuseColor.rgb = mix(vec3(' + LEAF[0] + '), vec3(' + LEAF[1] + '), smoothstep(0.03, 0.3, bl));'); }; else snowTop(m.material, 0.5, 0.86, 0.44, 1.7);
    m.castShadow = m.receiveShadow = true; }); return t;
}
const TREES = {};
async function buildPine(world) {
  try {
    const ez = await import('ez-tree'), t = makePine(ez, api.pineSeed || 4711, 1); t.position.set(13, -0.2, 15); t.rotation.y = 2.2; world.add(t); api.pine = t; TREES.pine = [t];
    /** 换树：pine 松、blossom 花树、dead 枯树、none 不要树。用到时才生成。 */
    api.setTrees = kind => { api.treeKind = kind; if (kind !== 'none' && !TREES[kind]) { try { const a = makeTree(ez, kind, 4711, 1); a.position.set(13, -0.2, 15); a.rotation.y = 2.2; world.add(a); TREES[kind] = [a]; if (state.q > 0) { const b = makeTree(ez, kind, 977, 0.72); b.position.set(-22.5, -0.2, -9.5); b.rotation.y = 5.1; world.add(b); TREES[kind].push(b); } } catch (e) { api.info.treeErr = kind + ': ' + String(e && e.stack || e).slice(0, 300); } } for (const k in TREES) for (const x of TREES[k]) x.visible = k === kind; };
    const bb = new THREE.Box3().setFromObject(t); api.info.pine = { size: bb.getSize(new THREE.Vector3()).toArray().map(Math.round), meshes: t.children.map(c => [c.type, c.geometry && c.geometry.attributes.position.count, c.material && c.material.type]) };
    if (state.q > 0) { const t2 = makePine(ez, 977, 0.72); t2.position.set(-22.5, -0.2, -9.5); t2.rotation.y = 5.1; world.add(t2); api.pine2 = t2; TREES.pine.push(t2); }
    api.setTrees(api.treeKind || 'pine');
  } catch (e) { api.info.pineErr = String(e && e.stack || e).slice(0, 400); }
  try { const rk = await loadPH('rock_moss_set_01'); api.info.rocks = []; const at = { rock01: [10.6, 13.4, 0.4, 0.7], rock02: [15.8, 13.9, 2.1, 0.72], rock03: [14.6, 17.4, 1.2, 0.62], rock04: [11.4, 16.9, 3.3, 0.58], rock05: [27.6, 27.2, 0.7, 1.3], rock06: [-26.8, 26.4, 2.6, 1.4] }, done = new Set();
    for (const o of [...rk.children]) { const k = o.name.split('_').pop(), a = at[k]; if (!a) continue; o.traverse(m => { if (m.isMesh && !done.has(m.material)) { done.add(m.material); snowTop(m.material, 0.5, 0.82, 0.4, 1.3); } }); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), g = new THREE.Group(); o.position.sub(c); o.position.y += (c.y - b.min.y) - 0.12; g.add(o); g.position.set(a[0], 0, a[1]); g.rotation.y = a[2]; g.scale.setScalar(a[3]); world.add(g); api.info.rocks.push(k); if (k === 'rock03' && state.q > 0) { const g2 = g.clone(); g2.position.set(-24.6, 0, -11.6); g2.rotation.y = 4.4; g2.scale.setScalar(0.85); world.add(g2); } } } catch (e) { api.info.rockErr = String(e && e.stack || e).slice(0, 400); }
}

// ======================================================================
// 分段：nature
// 远山、云海、飘雪（古松和山石在后面）
const MTN = { rock: { value: new THREE.Vector3(0.9, 0.86, 0.82) }, cover: { value: new THREE.Vector3(2.1, 2.1, 2.1) }, k: { value: 0 }, sat: { value: 0.6 } }, CLOUDS = [], PART = { vy: 1, vx: 1 };
function mountainMat() {
  const rock = tex(PH + 'Textures/jpg/' + RES + '/rock_face/rock_face_diff_' + RES + '.jpg', true), snow = tex(PH + 'Textures/jpg/' + RES + '/snow_02/snow_02_diff_' + RES + '.jpg', true);
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.tRock = { value: rock }; sh.uniforms.tSnow = { value: snow }; sh.uniforms.uRockT = MTN.rock; sh.uniforms.uCoverC = MTN.cover; sh.uniforms.uCoverK = MTN.k; sh.uniforms.uMSat = MTN.sat;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aVis; varying float vVis; varying vec3 vWP; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvVis = aVis; vWP = (modelMatrix * vec4(position, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRock; uniform sampler2D tSnow; uniform vec3 uRockT; uniform vec3 uCoverC; uniform float uCoverK; uniform float uMSat; varying float vVis; varying vec3 vWP; varying vec3 vWN;\nvec3 tri(sampler2D t, vec3 p, vec3 n) { vec3 b = pow(abs(n), vec3(4.0)); b /= (b.x + b.y + b.z); return texture2D(t, p.zy).rgb * b.x + texture2D(t, p.xz).rgb * b.y + texture2D(t, p.xy).rgb * b.z; }')
      .replace('#include <map_fragment>', 'vec3 nn = normalize(vWN); float big = tri(tRock, vWP * 0.0016, nn).g * 6.0; float mid = tri(tRock, vWP * 0.006, nn).g * 6.0; vec3 rk = tri(tRock, vWP * 0.03, nn) * 1.5 * uRockT * (0.35 + 0.75 * big) * (0.5 + 0.6 * mid); rk = mix(vec3(dot(rk, vec3(0.333))), rk, uMSat); float st = sin(vWP.y * 0.027 + big * 3.2 + mid * 2.2 + vWP.x * 0.004 + vWP.z * 0.003) * 0.5 + 0.5; rk *= 0.8 + 0.32 * smoothstep(0.2, 0.8, st); vec3 sw = tri(tSnow, vWP * 0.045, nn) * uCoverC; float sl = smoothstep(0.47, 0.63, nn.y + (big - 0.8) * 0.62 + (mid - 0.8) * 0.5 + uCoverK); diffuseColor.rgb = mix(rk, sw, sl) * mix(vec3(0.3, 0.38, 0.55), vec3(1.0), vVis);');
  };
  return m;
}
/** 远山：一圈圈向外放大的网格。sd 是太阳方向，用来把山体互相遮挡的阴影预先算进每个顶点。 */
function buildMountains(world, sd) {
  const NR = LOW ? 150 : 190, NS = LOW ? 360 : 560, GR = Math.pow(5300 / 30, 1 / NR), LG = Math.log(GR), pos = new Float32Array((NR + 1) * NS * 3), hgt = new Float32Array((NR + 1) * NS), vis = new Float32Array((NR + 1) * NS), idx = [];
  const Hh = (x, z) => { const r = Math.hypot(x, z), crag = mix(-9, -150, ss(36, 190, r)) + (fbm(x * 0.03, z * 0.03, 4) - 0.5) * 26 * ss(34, 80, r), e1 = eroded(x * 0.0026 + 3.1, z * 0.0026 + 7.7, 9), e2 = eroded(x * 0.00062 + 13.1, z * 0.00062 + 2.7, 10), far = ss(2300, 5200, r), rg = 1 - Math.abs(2 * fbm(x * 0.011 + 5.3, z * 0.011 + 9.1, 4) - 1); return crag - ss(150, 600, r) * 210 + ss(170, 620, r) * (1 - far) * e1 * (230 + (rg * rg - 0.3) * 80) + far * (Math.pow(Math.max(0, e2), 2) * 900 - 60); };
  for (let i = 0; i <= NR; i++) { const r = 30 * Math.pow(GR, i); for (let j = 0; j < NS; j++) { const a = j / NS * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, k = (i * NS + j) * 3; pos[k] = x; pos[k + 1] = hgt[i * NS + j] = Hh(x, z); pos[k + 2] = z; } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, c = a + NS, d = b + NS; idx.push(a, b, c, b, d, c); }
  const hAt = (x, z) => { const r = Math.hypot(x, z); if (r <= 30) return 0; const fi = Math.log(r / 30) / LG; if (fi >= NR) return -1e9; const i0 = Math.floor(fi), ti = fi - i0; let fj = Math.atan2(z, x) / TAU * NS; if (fj < 0) fj += NS; const jf = Math.floor(fj), j0 = jf % NS, j1 = (j0 + 1) % NS, tj = fj - jf, a = hgt[i0 * NS + j0], b = hgt[i0 * NS + j1], c = hgt[(i0 + 1) * NS + j0], d = hgt[(i0 + 1) * NS + j1]; return (a + (b - a) * tj) * (1 - ti) + (c + (d - c) * tj) * ti; };
  const sh = Math.hypot(sd.x, sd.z) || 1, ux = sd.x / sh, uz = sd.z / sh, tn = sd.y / sh;
  for (let k = 0; k < vis.length; k++) { const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2]; let s = 0; for (let t = 14, n = 0; n < 34 && s < 1; n++, t *= 1.19) { const h = hAt(x + ux * t, z + uz * t) - (y + tn * t); if (h > 0) s = Math.max(s, Math.min(1, h / (t * 0.07 + 2))); } vis[k] = 1 - s; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aVis', new THREE.BufferAttribute(vis, 1)); g.setIndex(idx); g.computeVertexNormals();
  const m = mesh(g, mountainMat(), { cast: false, receive: false }); m.frustumCulled = false; world.add(m); return Hh;
}
/** 海面：浪是一组能首尾相接的正弦波算出来的法线贴图，倒映天空。只在海上的宗门出现。 */
function buildSea() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), W = [];
  for (let i = 0; i < 46; i++) { const a = Math.round((ih(i, 41) - 0.5) * 44), b = Math.round((ih(i, 42) - 0.5) * 44), kk = Math.hypot(a, b); if (kk < 5) continue; W.push([a, b, ih(i, 43) * TAU, 0.42 / kk]); }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let du = 0, dv = 0; for (const [a, b, ph, k] of W) { const cs = Math.cos((i / S * a + j / S * b) * TAU + ph) * k; du += cs * a; dv += cs * b; } const nx = -du * 0.55, ny = -dv * 0.55, l = Math.hypot(nx, ny, 1), q = (j * S + i) * 4; im.data[q] = (nx / l * 0.5 + 0.5) * 255; im.data[q + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[q + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[q + 3] = 255; }
  x.putImageData(im, 0, 0); const nt = new THREE.CanvasTexture(c); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(230, 230); nt.anisotropy = MAXA;
  const g = new THREE.PlaneGeometry(16000, 16000); g.rotateX(-Math.PI / 2); const sm = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.012, 0.055, 0.075), roughness: 0.14, metalness: 0, normalMap: nt, normalScale: new THREE.Vector2(0.6, 0.6) }), m = mesh(g, sm, { cast: false, receive: false });
  // 同一张浪纹再叠一层：转个角度、放大三倍半，两层相加就看不出重复；远处把浪压平，免得出现规则的点阵
  sm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec2 uvB = mat2(0.8, -0.6, 0.6, 0.8) * vNormalMapUv * 0.283 + 0.37; vec3 mapN = (texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0) * vec3(0.8, 0.8, 1.0) + (texture2D(normalMap, uvB).xyz * 2.0 - 1.0) * vec3(1.3, 1.3, 1.0); mapN = normalize(mapN); mapN.xy *= mix(1.0, 0.22, smoothstep(250.0, 1800.0, length(vViewPosition)));'); };
  m.frustumCulled = false; m.rotation.y = 0.37; api.far.add(m); state.updates.push(dt => { if (m.visible) { nt.offset.x += dt * state.flow * 0.0005; nt.offset.y += dt * state.flow * 0.0003; } }); return m;
}
async function buildNature(world, sky) {
  const near = world; world = api.far; buildMountains(world, sky.dir);
  const fogC = scene.fog.color.clone().multiplyScalar(1.5), mt = grayTex(512, (u, v) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2; return ss(0.36, 0.62, fbm(u * 7 + 2, v * 7 + 9, 5)) * ss(0.02, 0.07, d) * ss(1, 0.7, d); });
  for (const [y, op, rot] of [[-118, 0.95, 0], [-92, 0.6, 1.1], [-64, 0.32, 2.3]]) { const p = new THREE.PlaneGeometry(9000, 9000); p.rotateX(-Math.PI / 2); const m = mesh(p, new THREE.MeshBasicMaterial({ color: fogC, alphaMap: mt, transparent: true, opacity: op, depthWrite: false }), { cast: false, receive: false }); m.position.y = y; m.rotation.y = rot; world.add(m); CLOUDS.push({ m, y, op, c0: fogC.clone() }); state.updates.push((dt, t) => { m.rotation.y = rot + t * 0.002 * (1 + rot); }); }
  // 飘雪
  const N = LOW ? 1200 : 2600, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { sp[i * 3] = (ih(i, 1) - 0.5) * 90; sp[i * 3 + 1] = ih(i, 2) * 30; sp[i * 3 + 2] = (ih(i, 3) - 0.5) * 90; }
  const sc = document.createElement('canvas'); sc.width = sc.height = 32; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 32, 32);
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const flakes = new THREE.Points(sgeo, new THREE.PointsMaterial({ size: 0.075, map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0.85, depthWrite: false })); flakes.frustumCulled = false; near.add(flakes); api.flakes = flakes;
  state.updates.push((dt, t) => { if (!flakes.visible) return; dt *= state.flow; const cx = camera.position.x; for (let i = 0; i < N; i++) { sp[i * 3 + 1] -= dt * (0.45 + ih(i, 4) * 0.5) * PART.vy; sp[i * 3] += dt * (0.25 + Math.sin(t * 0.6 + i) * 0.2) * PART.vx; const y = sp[i * 3 + 1]; if (y < 0 || y > 30) { sp[i * 3 + 1] = y < 0 ? 30 : 0; sp[i * 3] = (ih(i, 1) - 0.5) * 90 + cx; sp[i * 3 + 2] = (ih(i, 3) - 0.5) * 90 + camera.position.z; } else if (sp[i * 3] - cx > 45) sp[i * 3] -= 90; } sgeo.attributes.position.needsUpdate = true; });
  if (typeof buildPine === 'function') await buildPine(near);
}

// ======================================================================
// 分段：trial
// 试炼碑：坪上东西两列各四座，殿前一座；碑面刻关名，通关后刻字亮起剑光，殿里的灯火也跟着亮起来
const STELE_AT = [[-20.5, 16, 1], [-20.5, 8, 1], [-20.5, 0, 1], [-20.5, -8, 1], [20.5, 16, -1], [20.5, 8, -1], [20.5, 0, -1], [20.5, -8, -1], [0, -25.3, 0]];
function steleTex(num, name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 640; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 256, 640); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(14, 14, 228, 612); x.lineWidth = 2; x.strokeRect(26, 26, 204, 588);
  const F = '"Kaiti SC","STKaiti","KaiTi","Songti SC","STSong","Noto Serif SC","SimSun",serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '700 60px ' + F; x.fillText('第' + num + '关', 128, 92); x.fillRect(64, 140, 128, 4);
  const cs = [...(name || '试炼')], sz = Math.min(170, 430 / cs.length); x.font = '900 ' + sz + 'px ' + F; cs.forEach((ch, i) => x.fillText(ch, 128, 160 + sz * 0.56 + i * (440 / cs.length)));
  const t = new THREE.CanvasTexture(c); t.anisotropy = MAXA; return t;
}
function buildSteles(world) {
  const NUMS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const baseG = boxUV(box(1.5, 0.42, 0.8).translate(0, 0.21, 0)), bodyG = boxUV(merge([P(box(0.96, 1.9, 0.24), 0, 1.37, 0), P(new THREE.CylinderGeometry(0.48, 0.48, 0.24, 24, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0, 2.32, 0)])), textG = new THREE.PlaneGeometry(0.8, 2.0);
  api.steles = STELE_AT.map(([x, z, face], i) => {
    const boss = i === 8, ry = face * Math.PI / 2, g = new THREE.Group(); g.position.set(x, boss ? 1.5 : 0, z); g.rotation.y = ry; g.scale.setScalar(boss ? 1.25 : 1);
    const tm = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.7, alphaMap: steleTex(NUMS[i]), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, emissive: new THREE.Color(0.28, 0.7, 1.0), emissiveIntensity: 0 });
    const tx = mesh(textG, tm, { cast: false, receive: false }); tx.position.set(0, 1.5, 0.1215); tx.renderOrder = 4;
    g.add(mesh(baseG, M.block), mesh(bodyG, M.stone), tx); world.add(g); OBST.push([x, z, boss ? 1.15 : 1.0]);
    return { i, x, z, ry, boss, mat: tm, cur: 0, target: 0, light(v, instant) { this.target = v ? 1 : 0; if (instant) this.cur = this.target; } };
  });
  api.setSteleLabels = names => api.steles.forEach((s, i) => { s.mat.alphaMap.dispose(); s.mat.alphaMap = steleTex(NUMS[i], names && names[i]); s.mat.needsUpdate = true; });
  api.nearStele = (r = 3.1) => { let best = -1, bd = r; for (const s of api.steles) { const d = Math.hypot(walk.x - s.x, walk.z - s.z); if (d < bd) { bd = d; best = s.i; } } return best; };
  /** 走到一座碑的正面站定（开试炼面板时用）；传 null 取消。 */
  api.faceStele = i => { if (i == null) { walk.goal = null; return; } const s = api.steles[i], d = s.boss ? 2.9 : 3.4; walk.goal = { x: s.x + Math.sin(s.ry) * d, z: s.z + Math.cos(s.ry) * d, yaw: s.ry, pitch: 0.0 }; };
  /** 右侧开面板时把画面往左让一让；传 0 复位。 */
  api.viewShift = px => { if (px > 0 && innerWidth > 900) camera.setViewOffset(innerWidth, innerHeight, px / 2, 0, innerWidth, innerHeight); else camera.clearViewOffset(); };
  /** 殿里的灯火：k 从 0 到 1。 */
  api.setHallGlow = k => { M.paper.emissive.setRGB(0.23 + 0.55 * k, 0.17 + 0.33 * k, 0.08 + 0.1 * k); M.paper.emissiveIntensity = 0.5 + 2.4 * k; api.glow = k; for (const f of GLOWS) f(k); };
  state.updates.push((dt, t) => {
    for (const s of api.steles) { s.cur += (s.target - s.cur) * Math.min(1, dt * 2.2); s.mat.emissiveIntensity = s.cur * (2.8 + Math.sin(t * 2.1 + s.i) * 0.5); }
    const g = walk.goal; if (g && walk.on && !api.tour) { const a = Math.min(1, dt * 4.5); walk.x += (g.x - walk.x) * a; walk.z += (g.z - walk.z) * a; const dy = Math.atan2(Math.sin(g.yaw - walk.yaw), Math.cos(g.yaw - walk.yaw)); walk.yaw += dy * a; walk.pitch += (g.pitch - walk.pitch) * a; }
  });
}

// ======================================================================
// 分段：theme
// 宗门主题：同一座坪和殿，匾额、坪中陈设、漆色随宗门更换
const PROPS = {}, EXTRA = {}, _c = new THREE.Color();
/** 各宗门的天地。snow 落在朝上石面上的东西有多少、snowC 它的颜色（雪、沙尘、青苔）；drift 坪上成片的堆积；part 空中飘的；rock、msat、cover、coverK 远山的岩色和覆盖；
 *  cloud 云海的颜色、浓淡、高低；tree 坪上种什么树；sea 海面高度；fog、sun 的前三个数是颜色倍数，第四个是浓度或强度的倍数；bg、env 天空和环境光的亮度；tint 整体色调；extras 这片天地自带的东西。 */
const REALMS = {
  peak:   { snow: 1, snowC: [0.9, 0.925, 0.96], drift: [2.0, 2.06, 2.16], driftOp: 1, roofSnow: true, part: 'snow', rock: [0.9, 0.86, 0.82], msat: 0.6, cover: [2.1, 2.1, 2.1], coverK: 0, cloud: [1, 1, 1, 1, 0], sea: null, fog: [1, 1, 1, 1], sun: [1, 1, 1, 1], bg: 1, env: 0.85, tint: [1, 1, 1], tree: 'pine', extras: [] },
  desert: { snow: 0.8, snowC: [0.56, 0.42, 0.26], drift: [1.6, 1.18, 0.7], driftOp: 1, roofSnow: false, part: 'sand', rock: [1.3, 0.76, 0.5], msat: 1, cover: [1.6, 1.2, 0.72], coverK: -0.08, cloud: [1.2, 0.98, 0.72, 0.5, -34], sea: null, fog: [1.15, 0.98, 0.78, 1.5], sun: [1, 0.93, 0.8, 1.08], bg: 1, env: 0.9, tint: [1.05, 0.99, 0.9], tree: 'dead', extras: ['masts'] },
  isle:   { snow: 0.3, snowC: [0.1, 0.16, 0.06], drift: null, driftOp: 1, roofSnow: false, part: 'none', rock: [0.95, 0.88, 0.8], msat: 0.7, cover: [0.3, 0.5, 0.2], coverK: 0.2, cloud: null, sea: -96, fog: [0.95, 1.02, 1.08, 1.05], sun: [1, 0.97, 0.9, 1], bg: 1, env: 0.9, tint: [1.02, 1, 0.97], tree: 'pine', extras: [] },
  valley: { snow: 0.65, snowC: [0.1, 0.17, 0.06], drift: [0.3, 0.46, 0.17], driftOp: 0.8, roofSnow: false, part: 'fluff', rock: [0.86, 0.84, 0.76], msat: 0.7, cover: [0.24, 0.42, 0.16], coverK: 0.26, cloud: [1, 1, 1, 0.8, 14], sea: null, fog: [0.96, 1.04, 0.98, 1.15], sun: [1, 0.98, 0.9, 1], bg: 1, env: 0.9, tint: [0.98, 1.02, 0.96], tree: 'blossom', extras: ['racks'] },
  city:   { snow: 0, snowC: [0.3, 0.3, 0.3], drift: null, driftOp: 1, roofSnow: false, part: 'none', rock: [0.55, 0.58, 0.66], msat: 0.3, cover: [0.5, 0.54, 0.6], coverK: -1, cloud: [0.6, 0.64, 0.72, 0.9, 8], sea: null, fog: [0.5, 0.55, 0.68, 6.5], sun: [0.82, 0.88, 1, 0.62], bg: 0.5, env: 0.55, tint: [0.9, 0.96, 1.08], tree: 'none', extras: ['city'] },
}, PARTS = { snow: [1, 1, 0.075, [1, 1, 1], 0.85], fluff: [0.22, 1.3, 0.1, [1, 0.98, 0.9], 0.8], sand: [0.2, 9, 0.05, [0.8, 0.62, 0.4], 0.55], ember: [-0.4, 0.35, 0.07, [3.2, 1.5, 0.5], 0.9], petal: [0.3, 1.5, 0.095, [1.0, 0.74, 0.82], 0.92], leaf: [0.34, 1.4, 0.1, [0.95, 0.56, 0.2], 0.9], rain: [6.5, 2.4, 0.045, [0.72, 0.8, 0.95], 0.5] };
function initTheme(world) {
  const plinth = () => mesh(boxUV(merge([P(box(2.2, 0.3, 2.2), 0, 0.15, 0), P(box(1.8, 0.3, 1.8), 0, 0.45, 0)])), M.block);
  const steel = new THREE.MeshStandardMaterial({ color: 0xc4cad3, metalness: 1, roughness: 0.34 }), glow = (r, g, b, k) => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: new THREE.Color(r, g, b), emissiveIntensity: k, roughness: 0.6 }), spin = [];
  const BUILD = {
    sundial() {   // 日晷：晷面朝南仰起，铜针穿心
      const g = new THREE.Group(), d = new THREE.Group(); d.position.set(0, 1.5, 0); d.rotation.x = 0.87;
      d.add(mesh(cyl(0.95, 0.95, 0.09, 48), M.stoneR), mesh(cyl(0.022, 0.022, 1.5, 8), M.bronze), mesh(new THREE.TorusGeometry(0.86, 0.02, 6, 48).rotateX(Math.PI / 2).translate(0, 0.05, 0), M.bronze));
      g.add(plinth(), mesh(boxUV(box(0.46, 0.75, 0.46).translate(0, 0.97, 0)), M.block), d); return g; },
    sword() {     // 剑台：一柄剑立在石台上
      const g = new THREE.Group(), s = new THREE.Group(); s.position.set(0, 1.25, 0); s.rotation.z = 0.09;
      s.add(mesh(box(0.09, 1.5, 0.022).translate(0, 0.75, 0), steel), mesh(merge([P(box(0.42, 0.055, 0.09), 0, 1.53, 0), P(cyl(0.024, 0.028, 0.3, 10), 0, 1.71, 0), P(new THREE.SphereGeometry(0.05, 12, 8), 0, 1.89, 0)]), M.bronze));
      g.add(plinth(), mesh(boxUV(box(0.8, 0.75, 0.8).translate(0, 0.97, 0)), M.block), s); return g; },
    armillary() { // 浑天仪：几道铜环套在一起，内环缓缓转动
      const g = new THREE.Group(), R = (r, t = 0.035) => new THREE.TorusGeometry(r, t, 10, 72), inner = new THREE.Group(); inner.position.y = 2.05; inner.rotation.z = 0.41;
      inner.add(mesh(merge([R(0.62), P(R(0.62), 0, 0, 0, Math.PI / 2, 0, 0), P(cyl(0.016, 0.016, 1.9, 6), 0, 0, 0)]), M.bronze), mesh(new THREE.SphereGeometry(0.13, 20, 14), M.bronze));
      g.add(plinth(), mesh(merge([P(R(0.88), 0, 2.05, 0), P(R(0.88), 0, 2.05, 0, 0, Math.PI / 2, 0), P(R(0.9, 0.045), 0, 2.05, 0, Math.PI / 2, 0, 0), P(cyl(0.07, 0.12, 0.62, 12), 0, 0.9, 0)]), M.bronze), inner); spin.push([inner, 'y', 0.25]); return g; },
    coil() {      // 引雷柱：石柱缠铜线，柱顶一颗蓄电的铜珠
      const g = new THREE.Group(), pts = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU * 7; pts.push(new THREE.Vector3(Math.cos(a) * 0.29, 0.8 + i / 160 * 1.7, Math.sin(a) * 0.29)); }
      const orb = mesh(new THREE.SphereGeometry(0.26, 24, 16), glow(0.3, 0.62, 1.0, 2.6)); orb.position.y = 2.95;
      g.add(plinth(), mesh(cyl(0.2, 0.25, 2.1, 24).translate(0, 1.65, 0), M.stoneR), mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, 0.028, 6, false), M.bronze), mesh(merge([P(new THREE.TorusGeometry(0.36, 0.03, 8, 40), 0, 2.74, 0, Math.PI / 2, 0, 0), P(cyl(0.05, 0.2, 0.12, 16), 0, 2.72, 0)]), M.bronze), orb);
      state.updates.push((dt, t) => { orb.material.emissiveIntensity = 2.4 + Math.sin(t * 3.1) * 0.5 + Math.sin(t * 17) * 0.25; }); return g; },
    furnace() {   // 丹炉：比香炉大一圈，炉腹三只火眼
      const g = buildCenser(), fire = glow(1.0, 0.42, 0.08, 3.2); g.scale.setScalar(1.28);
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 1.55, e = mesh(new THREE.SphereGeometry(0.075, 12, 8), fire, { cast: false }); e.position.set(Math.cos(a) * 0.63, 1.58, Math.sin(a) * 0.63); g.add(e); }
      state.updates.push((dt, t) => { const q = MECH.p, f = MECH.fin; fire.emissive.setRGB(1 - 0.2 * f, 0.25 + 0.4 * q + 0.25 * f, 0.05 + 0.25 * q + 0.7 * f); fire.emissiveIntensity = (0.3 + 3.4 * q + 3 * f) * (1 + Math.sin(t * 5.3) * 0.16 + Math.sin(t * 13.1) * 0.1); }); return g; },   // 火候随进度：暗红、橙、白
    gears() {     // 机括：两只咬合的铜齿轮，慢慢转
      const g = new THREE.Group(), gear = (r, n) => { const L = [cyl(r, r, 0.14, 40).rotateX(Math.PI / 2), cyl(r * 0.28, r * 0.28, 0.24, 16).rotateX(Math.PI / 2)]; for (let i = 0; i < n; i++) { const a = i / n * TAU; L.push(P(box(0.13, 0.11, 0.14), Math.cos(a) * (r + 0.04), Math.sin(a) * (r + 0.04), 0, 0, 0, a)); } return mesh(merge(L), M.bronze); };
      const a = gear(0.62, 20), b = gear(0.37, 12); a.position.set(-0.36, 1.75, 0); b.position.set(0.63, 2.12, 0); b.rotation.z = 0.26;
      g.add(plinth(), mesh(boxUV(merge([P(box(0.3, 1.3, 0.22), -0.36, 1.25, -0.2), P(box(0.3, 1.66, 0.22), 0.63, 1.43, -0.2)])), M.block), a, b); spin.push([a, 'z', 0.3], [b, 'z', -0.5]); return g; },
    gourd() {     // 药葫芦：系着红绳，立在石台上
      const g = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0xa8742a, roughness: 0.38, map: M.lacquer.map }), b = mesh(lathe([[0.001, 0], [0.34, 0.05], [0.56, 0.3], [0.6, 0.55], [0.5, 0.82], [0.27, 1.02], [0.2, 1.12], [0.3, 1.26], [0.36, 1.42], [0.3, 1.6], [0.14, 1.73], [0.07, 1.8], [0.08, 1.92], [0.001, 1.95]], 32), gm); b.position.y = 1.35;
      g.add(plinth(), mesh(boxUV(box(0.9, 0.75, 0.9).translate(0, 0.97, 0)), M.block), b, mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 28).rotateX(Math.PI / 2).translate(0, 2.45, 0), new THREE.MeshStandardMaterial({ color: 0xa01a12, roughness: 0.7 }))); return g; },
    scales() {    // 天平：铜梁两端各悬一只盘，慢慢起落
      const g = new THREE.Group(), beam = new THREE.Group(), rod = P(cyl(0.008, 0.008, 0.985, 4), 0.2, -0.45, 0, 0, 0, 0.418), pan = () => mesh(merge([P(lathe([[0.001, 0], [0.34, 0.02], [0.42, 0.1], [0.44, 0.12]], 28), 0, -0.93, 0), rod, P(rod, 0, 0, 0, 0, TAU / 3, 0), P(rod, 0, 0, 0, 0, TAU * 2 / 3, 0)]), M.bronze), pl = pan(), pr = pan(); pl.position.x = -1.05; pr.position.x = 1.05;
      beam.add(mesh(merge([box(2.2, 0.06, 0.08), P(cyl(0.05, 0.05, 0.14, 12), 0, 0, 0, Math.PI / 2, 0, 0)]), M.bronze), pl, pr); beam.position.y = 2.75;
      g.add(plinth(), mesh(merge([P(cyl(0.05, 0.09, 2.15, 16), 0, 1.68, 0), P(cyl(0.3, 0.36, 0.14, 20), 0, 0.67, 0), P(new THREE.SphereGeometry(0.08, 12, 8), 0, 2.86, 0)]), M.bronze), beam);
      state.updates.push(() => { const a = 0.3 * (1 - MECH.p) + Math.sin(state.tw * 0.8) * 0.07 * (0.25 + 0.75 * MECH.p); beam.rotation.z = a; pl.rotation.z = pr.rotation.z = -a; }); return g; },
    axes() {      // 三剑定向：三柄剑互相垂直，交于一点
      const g = new THREE.Group(), sw = () => { const k = new THREE.Group(); k.add(mesh(box(0.08, 1.7, 0.02).translate(0, 0.25, 0), steel), mesh(merge([P(box(0.36, 0.05, 0.08), 0, -0.62, 0), P(cyl(0.022, 0.026, 0.26, 10), 0, -0.77, 0), P(new THREE.SphereGeometry(0.045, 12, 8), 0, -0.92, 0)]), M.bronze)); return k; }, c = new THREE.Group(), tilt = new THREE.Group(), a = sw(), b = sw(), d = sw();
      b.rotation.z = Math.PI / 2; d.rotation.x = Math.PI / 2; tilt.add(a, b, d, mesh(new THREE.SphereGeometry(0.11, 16, 12), M.bronze)); tilt.rotation.set(0.5, 0, 0.3); c.add(tilt); c.position.y = 2.75;
      g.add(plinth(), mesh(boxUV(box(0.5, 0.9, 0.5).translate(0, 1.05, 0)), M.block), mesh(cyl(0.035, 0.05, 1.2, 10).translate(0, 2.1, 0), M.bronze), c); spin.push([c, 'y', 0.12]); return g; },
    pendulum() {  // 摆架：铜摆照着它自己的周期来回
      const g = new THREE.Group(), arm = new THREE.Group(), F = [P(cyl(0.045, 0.045, 1.9, 10), 0, 3.62, 0, 0, 0, Math.PI / 2)]; arm.position.set(0, 3.6, 0);
      arm.add(mesh(merge([P(cyl(0.014, 0.014, 2.0, 6), 0, -1.0, 0), P(new THREE.SphereGeometry(0.2, 20, 14), 0, -2.1, 0)]), M.bronze)); for (const k of [-1, 1]) F.push(P(cyl(0.05, 0.07, 3.12, 10), k * 0.8, 2.1, 0.21, -0.14, 0, 0), P(cyl(0.05, 0.07, 3.12, 10), k * 0.8, 2.1, -0.21, 0.14, 0, 0));
      g.add(plinth(), mesh(merge(F), M.bronze), arm); state.updates.push(() => { arm.rotation.x = Math.sin(state.tw * 2.16) * 0.4; }); return g; },
    cube() {      // 万象仪：铜框立方斜立在一角上，里面一只钢框慢慢翻转
      const g = new THREE.Group(), fr = k => { const L = [], h = k / 2; for (const a of [-h, h]) for (const b of [-h, h]) L.push(P(box(k + 0.05, 0.05, 0.05), 0, a, b), P(box(0.05, k + 0.05, 0.05), a, 0, b), P(box(0.05, 0.05, k + 0.05), a, b, 0)); return merge(L); }, sp = new THREE.Group(), o = new THREE.Group(), inn = mesh(fr(0.62), steel);
      o.rotation.set(0.615, 0, 0.785); o.add(mesh(fr(1.25), M.bronze), inn); sp.add(o); sp.position.y = 2.9;
      g.add(plinth(), mesh(boxUV(box(0.5, 0.75, 0.5).translate(0, 0.97, 0)), M.block), mesh(cyl(0.04, 0.06, 0.5, 10).translate(0, 1.58, 0), M.bronze), sp); spin.push([sp, 'y', 0.18], [inn, 'x', 0.5]); return g; },
  };
  // —— 机关与首领 ——
  // 剑阁：九柄剑绕着坪心插在地上。碑亮一座，对应的一柄升起悬住；九座全亮，九剑升空成环
  const swords = new THREE.Group(), SW = []; MECH.swords = swords; world.add(swords);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.35, sm = steel.clone(), k = new THREE.Group(); sm.emissive = new THREE.Color(0.35, 0.6, 1); sm.emissiveIntensity = 0; k.add(mesh(box(0.075, 1.5, 0.018).translate(0, -0.75, 0), sm), mesh(merge([P(box(0.34, 0.05, 0.07), 0, 0.02, 0), P(cyl(0.02, 0.024, 0.24, 10), 0, 0.17, 0), P(new THREE.SphereGeometry(0.042, 12, 8), 0, 0.31, 0)]), M.bronze)); k.userData = { a, sm, k: 0, ph: i * 1.7 }; swords.add(k); SW.push(k); }
  // 首领：殿前廊下站着的灰袍人。斗篷是旋出来的，下摆压了褶；兜帽里是空的
  const boss = new THREE.Group(), cloak = lathe([[0.001, 0], [0.66, 0], [0.62, 0.12], [0.5, 0.7], [0.4, 1.2], [0.37, 1.5], [0.43, 1.66], [0.36, 1.8], [0.2, 1.9], [0.16, 1.97]], 40), cp = cloak.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x), w = 1 + Math.sin(a * 9 + y * 2.3) * 0.075 * Math.max(0, 1 - y / 1.6) + Math.sin(a * 4 + 1) * 0.04; cp.setXYZ(i, x * w, y, z * w); } cloak.computeVertexNormals();
  const robe = new THREE.MeshStandardMaterial({ color: 0x55585e, roughness: 1, map: M.lacquer.map, transparent: true }), orb = glow(0.6, 0.75, 1.0, 1.2), wood = M.lacquer.clone(); wood.color.setRGB(0.2, 0.15, 0.11, THREE.SRGBColorSpace);
  boss.add(mesh(cloak, robe), mesh(new THREE.SphereGeometry(0.27, 24, 16).scale(1, 1.12, 1.08).translate(0, 2.12, 0), robe), mesh(new THREE.SphereGeometry(0.2, 16, 12).translate(0, 2.1, 0.13), new THREE.MeshBasicMaterial({ color: 0x030304 }), { cast: false }), mesh(cyl(0.022, 0.028, 2.9, 8).translate(0.62, 1.45, 0.12), wood), mesh(new THREE.SphereGeometry(0.07, 12, 8).translate(0.62, 2.98, 0.12), orb, { cast: false }));
  boss.position.set(-3.3, 1.5, -22.5); boss.rotation.y = 0.3; boss.scale.setScalar(1.12); boss.visible = false; world.add(boss);   // 站在台基前沿、踏跺顶上的日光里
  const BOSS = { mode: 'gone', f: 0, k: 0, flash: 0 };
  /** 首领的状态：idle 站着，confront 对峙（天色压暗），gone 不在。对峙中变成 gone 就是被破：斗篷塌下去，天光一闪。 */
  api.setBoss = (mode, instant) => { if (mode === 'gone' && BOSS.mode === 'confront') { BOSS.flash = 1; } BOSS.mode = mode; if (instant) { BOSS.f = mode === 'gone' ? 0 : 1; BOSS.k = mode === 'confront' ? 1 : 0; BOSS.flash = 0; } };
  /** 九座碑各自亮没亮。机关照着它走。 */
  api.setMech = (done, instant) => { MECH.done = done.slice(0, 9); MECH.p = MECH.done.filter(Boolean).length / 9; if (instant) MECH.snap = 3; };
  state.updates.push((dt, t) => {
    const snap = MECH.snap > 0, R = r => snap ? 1 : Math.min(1, dt * r), d = MECH.done, p = MECH.p, sect = MECH.sect; if (snap) MECH.snap--;
    MECH.fin += ((p >= 1 ? 1 : 0) - MECH.fin) * R(0.45); const fin = MECH.fin;
    // 首领与天色
    BOSS.f += ((BOSS.mode === 'gone' ? 0 : 1) - BOSS.f) * R(BOSS.mode === 'gone' ? 0.9 : 3); BOSS.k += ((BOSS.mode === 'confront' ? 1 : 0) - BOSS.k) * R(1.1); BOSS.flash = Math.max(0, BOSS.flash - dt * 1.4);
    boss.visible = BOSS.f > 0.02; if (boss.visible) { const f = BOSS.f; boss.scale.set(1.12 * (1 + (1 - f) * 0.3), 1.12 * Math.max(0.03, f), 1.12 * (1 + (1 - f) * 0.3)); robe.opacity = Math.min(1, f * 1.6); orb.emissiveIntensity = (1.2 + 2.6 * BOSS.k) * f; }
    renderer.toneMappingExposure = MECH.expo * (1 - 0.2 * BOSS.k) * (1 + 0.55 * BOSS.flash); farScene.backgroundIntensity = MECH.bg * (1 - 0.4 * BOSS.k);
    let fog = 1 + 0.7 * BOSS.k;
    // 剑阁
    if (swords.visible) for (const s of SW) { const u = s.userData; u.k += ((d[SW.indexOf(s)] ? 1 : 0) - u.k) * R(1.2); const e = u.k * u.k * (3 - 2 * u.k), a = u.a + fin * state.tw * 0.35, rr = 5.2 - fin; s.position.set(Math.cos(a) * rr, 0.62 + e * (1.5 + Math.sin(state.tw * 1.3 + u.ph) * 0.08) + fin * 5.6, 1 + Math.sin(a) * rr); s.rotation.set(0, e * state.tw * 0.5 + u.ph, (1 - e) * 0.13 * Math.sin(u.ph * 3)); u.sm.emissiveIntensity = e * 0.5 + fin * 0.9; }
    const step = sect === 'jiange' ? (d[2] ? 1 : 0) + (d[5] ? 1 : 0) + fin : 0; for (const c of CLOUDS) if (c.y0 != null) c.m.position.y += (c.y0 - 11 * step - c.m.position.y) * R(0.3);   // 第叁、陆关和收尾：云海各落一层
    // 雷音堡
    if (sect === 'leiyin') { const lit = [d[1], d[3], d[5], d[7]]; MECH.tips.forEach((m, i) => { m.emissiveIntensity += ((lit[i] ? 2.2 + Math.sin(t * 9 + i * 2) * 0.5 : 0.12) - m.emissiveIntensity) * R(3); });
      for (const b of MECH.bolts) { if (b.m.visible) { b.life -= dt; if (b.life <= 0) b.m.visible = false; } else if ((b.j < 0 ? fin > 0.5 : lit[b.i] && lit[b.j]) && Math.random() < dt * (b.j < 0 ? 1.8 : 0.3)) { b.m.visible = true; b.life = 0.08 + Math.random() * 0.1; } }
      fog *= 1 - 0.3 * (d[4] ? 1 : 0); }   // 第伍关：风沙落定
    // 丹鼎门：第叁、陆关各退一次潮
    if (EXTRA.sea && EXTRA.sea.visible) EXTRA.sea.position.y += (MECH.seaBase - (sect === 'danding' ? 8 * ((d[2] ? 1 : 0) + (d[5] ? 1 : 0)) : 0) - EXTRA.sea.position.y) * R(0.25);
    // 天机楼
    if (sect === 'tianji') MECH.lamps.forEach((m, i) => { m.emissiveIntensity += ((d[i] ? 1.1 : 0.04) * (1 + fin * 0.5 * Math.sin(t * 2.4 + i * 0.8)) - m.emissiveIntensity) * R(2); });
    // 药王谷：花一成成开，青苔一成成长，药匾一架架晒满
    if (sect === 'yaowang') { for (const m of MECH.leaf) m.alphaTest = 0.93 - 0.43 * p; SNOW.k.value = MECH.snow0 * (0.3 + 0.7 * p); for (const m of DRIFT) if (m.material.transparent) m.material.opacity = MECH.driftOp0 * (0.3 + 0.7 * p); MECH.herbs.forEach((hs, j) => { for (const h of hs) h.visible = !!d[[1, 4, 7][j]]; }); }
    // 机巧城：巨轮一只只转起来，塔上的灯一成成亮；收尾时雾散开些
    if (sect === 'jiqiao') { MECH.gears.forEach((g, i) => { g.on += ((d[[1, 3, 5, 7][i]] ? 1 : 0) - g.on) * R(0.6); g.m.rotation.z += dt * state.flow * g.k * g.on; }); if (MECH.cityWin) MECH.cityWin.emissiveIntensity = 0.1 + 0.8 * p; fog *= 1 - 0.4 * fin; }
    MECH.fog = fog;
  });
  // —— 各片天地自带的东西：用到时才建 ——
  const XB = {
    masts() {     // 雷音堡：四根引雷的铜柱。第贰、肆、陆、捌关各点亮一根；亮着的两根之间不时打闪；收尾时四根一起劈向坪心
      const g = new THREE.Group(), L = [], at = [[-25.6, 12], [25.6, 12], [-25.6, -4], [25.6, -4]], bm = glow(0.55, 0.75, 1.0, 9);
      const bolt = (a, b, sd) => { const pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9, j = i && i < 9 ? 1.5 : 0; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u + (ih(i, sd) - 0.5) * j, a[1] + (b[1] - a[1]) * u + (ih(i, sd + 1) - 0.5) * j, a[2] + (b[2] - a[2]) * u + (ih(i, sd + 2) - 0.5) * j)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 40, 0.035, 5, false); };
      at.forEach(([x, z], i) => { L.push(P(cyl(0.16, 0.26, 9.5, 16), x, 4.75, z), P(cyl(0.5, 0.6, 0.5, 16), x, 0.25, z)); for (let k = 0; k < 5; k++) L.push(P(new THREE.TorusGeometry(0.42 - k * 0.045, 0.035, 8, 32), x, 6.4 + k * 0.62, z, Math.PI / 2, 0, 0)); const tm = glow(0.35, 0.65, 1.0, 0.12), tp = mesh(new THREE.SphereGeometry(0.2, 16, 12), tm, { cast: false }); tp.position.set(x, 9.7, z); g.add(tp); MECH.tips.push(tm); OBST.push([x, z, 0.8, 'masts']); });
      const top = i => [at[i][0], 9.7, at[i][1]]; for (const [i, j] of [[0, 1], [2, 3], [0, 2], [1, 3], [0, -1], [1, -1], [2, -1], [3, -1]]) for (let v = 0; v < 2; v++) { const m = mesh(bolt(top(i), j < 0 ? [0, 3.3, 1] : top(j), i * 17 + j * 5 + v * 31 + 3), bm, { cast: false, receive: false }); m.visible = false; g.add(m); MECH.bolts.push({ m, i, j, life: 0 }); }
      g.add(mesh(merge(L), M.bronze)); world.add(g); return g; },
    lanterns() {  // 天机楼：两行红灯笼，八对。前八关每过一关点亮一对；收尾时一起明灭
      const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xd9b24a, metalness: 1, roughness: 0.35 }), Lr = [[], [], [], [], [], [], [], []], Lg = [], Lp = [];
      for (const x of [-15.5, 15.5]) { const pts = []; for (const z of [-15, 21]) { Lp.push(P(cyl(0.11, 0.14, 5.6, 12), x, 2.8, z), P(cyl(0.3, 0.36, 0.4, 12), x, 0.2, z)); OBST.push([x, z, 0.65, 'lanterns']); }
        for (let i = 0; i <= 9; i++) { const u = i / 9, z = -15 + 36 * u, y = 5.5 - Math.sin(u * Math.PI) * 1.1; pts.push(new THREE.Vector3(x, y, z)); if (i > 0 && i < 9) { Lr[8 - i].push(P(new THREE.SphereGeometry(0.3, 16, 12).scale(1, 0.86, 1), x, y - 0.55, z)); Lg.push(P(cyl(0.13, 0.13, 0.07, 12), x, y - 0.27, z), P(cyl(0.13, 0.13, 0.07, 12), x, y - 0.83, z), P(cyl(0.012, 0.012, 0.28, 4), x, y - 0.13, z), P(cyl(0.035, 0.02, 0.3, 6), x, y - 1.0, z)); } }
        Lp.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.018, 5, false)); }
      for (const a of Lr) { const red = new THREE.MeshStandardMaterial({ color: 0xb8170f, emissive: new THREE.Color(1, 0.16, 0.05), emissiveIntensity: 0.04, roughness: 0.55 }); g.add(mesh(merge(a), red)); MECH.lamps.push(red); }
      g.add(mesh(merge(Lg), gold), mesh(merge(Lp), M.lacquer)); world.add(g); return g; },
    steam() {     // 丹鼎门：炉口升起的白汽（用点来画，不参与环境遮蔽）
      const g = new THREE.Group(), sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 64, 64);
      const tx = new THREE.CanvasTexture(sc), layer = (n, size, y0, y1, spread, op) => { const pos = new Float32Array(n * 3), col = new Float32Array(n * 4).fill(1), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
        const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tx, size, transparent: true, depthWrite: false, vertexColors: true, color: 0xe6eaee })); pts.frustumCulled = false; g.add(pts);
        state.updates.push((dt, t) => { if (!g.visible) return; for (let i = 0; i < n; i++) { const ph = i / n, u = (state.tw * 0.09 + ph) % 1; pos[i * 3] = Math.sin(u * 9 + ph * 40) * spread * u + u * spread * 2.2; pos[i * 3 + 1] = y0 + (y1 - y0) * u; pos[i * 3 + 2] = 1 + Math.cos(u * 7 + ph * 23) * spread * u; col[i * 4 + 3] = op * (0.3 + 0.7 * MECH.p + MECH.fin) * Math.pow(Math.sin(u * Math.PI), 0.8); } geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; }); };
      layer(14, 0.9, 2.55, 4.6, 0.22, 0.3); layer(18, 2.4, 4.0, 10.5, 0.8, 0.16); world.add(g); return g; },
    racks() {     // 药王谷：晒药的竹匾架
      const g = new THREE.Group(), wood = M.lacquer.clone(); wood.color.setRGB(0.36, 0.25, 0.16, THREE.SRGBColorSpace); const bam = new THREE.MeshStandardMaterial({ color: 0xc9b383, roughness: 0.8 }), ht = grayTex(128, (u, v) => 0.5 + 0.5 * fbm(u * 46, v * 46, 3)), herb = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1, map: ht });
      const dish = lathe([[0.001, 0], [0.4, 0], [0.43, 0.06], [0.41, 0.06], [0.39, 0.022], [0.001, 0.022]], 28), fill = cyl(0.385, 0.385, 0.02, 28).translate(0, 0.03, 0), X = [-0.9, 0, 0.9];
      const fg = merge([P(box(2.9, 0.06, 0.06), 0, 0.22, 0), P(box(2.9, 0.06, 0.06), 0, 1.08, 0), P(box(0.07, 1.95, 0.07), -1.4, 0.36, 0), P(box(0.07, 1.95, 0.07), 1.4, 0.36, 0)]), tg = merge(X.map(x => P(dish, x, 0.65, 0.05, Math.PI / 2, 0, 0))), hg = X.map(x => P(fill, x, 0.65, 0.05, Math.PI / 2, 0, 0)), bl = merge([P(box(0.07, 1.66, 0.07), -1.4, 0.8, -0.84, 0.16, 0, 0), P(box(0.07, 1.66, 0.07), 1.4, 0.8, -0.84, 0.16, 0, 0)]), hm = [herb(0x6f8a3a), herb(0xa8782c), herb(0x8a2a1c)];
      for (const [x, z, ry] of [[-26.2, 12.2, Math.PI / 2], [26.2, 4.2, -Math.PI / 2], [-26.2, -3.8, Math.PI / 2]]) { const r = new THREE.Group(), tilt = new THREE.Group(); tilt.position.y = 0.55; tilt.rotation.x = -0.6; tilt.add(mesh(fg, wood), mesh(tg, bam)); const hs = hg.map((h, i) => mesh(h, hm[i], { cast: false })); hs.forEach(h => tilt.add(h)); MECH.herbs.push(hs); r.add(tilt, mesh(bl, wood)); r.position.set(x, 0, z); r.rotation.y = ry; g.add(r); OBST.push([x, z, 1.7, 'racks']); }
      world.add(g); return g; },
    city() {      // 机巧城：雾里一圈亮着窗的高塔，几只缓缓转动的巨轮
      const g = new THREE.Group(), body = [], trim = [], win = canvasTex(64, 128, (x, w, h) => { x.fillStyle = '#2a2d33'; x.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { x.fillStyle = ih(i * 7 + 3, j * 13 + 5) < 0.2 ? '#d9a25a' : '#101216'; x.fillRect(4 + i * 12, 3 + j * 10.6, 5, 6); } });
      for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + ih(i, 5) * 0.16, r = 250 + ih(i, 6) * 640, x = Math.cos(a) * r, z = Math.sin(a) * r, n = 4 + Math.floor(ih(i, 7) * 5), w0 = 15 + ih(i, 8) * 17, hs = w0 * (0.9 + ih(i, 9) * 0.45), ry = ih(i, 10) * 1.5; let y = -100 + ih(i, 11) * 40, w = w0;
        body.push(P(box(w0 * 1.3, 260, w0 * 1.3), x, y - 130, z, 0, ry, 0)); trim.push(P(box(w0 * 1.5, hs * 0.08, w0 * 1.5), x, y, z, 0, ry, 0));
        for (let k = 0; k < n; k++) { body.push(P(box(w, hs, w), x, y + hs / 2, z, 0, ry, 0)); y += hs; trim.push(P(box(w * 1.5, hs * 0.09, w * 1.5), x, y, z, 0, ry, 0)); w *= 0.89; }
        trim.push(P(new THREE.ConeGeometry(w * 0.86, hs * 0.75, 4), x, y + hs * 0.37, z, 0, ry + Math.PI / 4, 0)); }
      g.add(mesh(merge(body), MECH.cityWin = new THREE.MeshStandardMaterial({ map: win, emissive: new THREE.Color(1, 0.6, 0.28), emissiveMap: win, emissiveIntensity: 0.9, roughness: 0.9 }), { cast: false, receive: false }), mesh(merge(trim), new THREE.MeshStandardMaterial({ color: 0x262a31, roughness: 0.7 }), { cast: false, receive: false }));
      const gear = (r, n, th) => { const L = [new THREE.TorusGeometry(r, r * 0.09, 8, 64), cyl(r * 0.16, r * 0.16, th * 1.4, 20).rotateX(Math.PI / 2)]; for (let i = 0; i < n; i++) { const a = i / n * TAU; L.push(P(box(r * 0.2, r * 0.13, th), Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0, 0, 0, a)); } for (let i = 0; i < 3; i++) L.push(P(box(r * 2, r * 0.07, th * 0.5), 0, 0, 0, 0, 0, i / 3 * Math.PI)); return merge(L); };
      for (const [x, y, z, r, k] of [[-300, -25, -250, 92, 0.05], [370, -55, -110, 70, -0.07], [130, -40, 390, 80, 0.06], [-410, -60, 150, 64, -0.08]]) { const h = new THREE.Group(), m = mesh(gear(r, 24, r * 0.12), M.bronze, { cast: false, receive: false }); h.position.set(x, y, z); h.lookAt(0, y, 0); h.add(m); g.add(h); MECH.gears.push({ m, k, on: 0 }); }
      api.far.add(g); return g; },
  };
  /** 熵蚀的程度：1 是整片天地被按住（空中的东西几乎悬停、陈设不动、雾重、颜色略淡），0 是完全恢复。亮起的碑越多，数越小。 */
  const ENT = { k: 0, target: 0, fogD: 0.00028, sat: grade.uniforms.uSat.value }; api.ent = ENT;
  api.setEntropy = (k, instant) => { ENT.target = clampN(+k || 0, 0, 1); if (instant) ENT.k = ENT.target; };
  state.updates.push(dt => { ENT.k += (ENT.target - ENT.k) * Math.min(1, dt * 0.6); const k = ENT.k; state.flow = 1 - 0.85 * k; scene.fog.density = ENT.fogD * (1 + 0.6 * k) * MECH.fog; grade.uniforms.uSat.value = ENT.sat * (1 - 0.1 * k); });
  /** 换建筑：name 是 arch.js 里的名字（gothic、tenshu……），不给就是中式殿堂。用到时才建；建不出来就退回中式殿堂。 */
  const ARCH = makeArch({ THREE, M, mesh, box, cyl, lathe, merge, P, boxUV, uvMul, canvasTex, ph, retone, grayTex, snowTop, ih, fbm, state, MECH, OBST, GLOWS, TAU,
    fence: (g, fn) => { let sd = 5; for (const [x, y, z, ry, len] of [[-30.15, 0, 30.15, 0, 26.15], [4, 0, 30.15, 0, 26.15], [30.15, 0, 30.15, Math.PI / 2, 60.3], [-30.15, 0, -30.15, -Math.PI / 2, 60.3], [-23.3, 1.5, -22.25, 0, 17.9], [5.4, 1.5, -22.25, 0, 17.9]]) { const r = fn(len, sd += 7); r.position.set(x, y, z); r.rotation.y = ry; g.add(r); } } });
  const dropArch = k => { const a = ARCHS[k]; if (!a) return; delete ARCHS[k]; delete TAGV[k]; world.remove(a.g);
    for (const [arr, mine] of [[GLOWS, a.glows], [state.updates, a.upd], [OBST, a.obst]]) for (const f of mine) { const i = arr.indexOf(f); if (i >= 0) arr.splice(i, 1); }
    const core = new Set(Object.values(M)), shared = new Set(TCACHE.values()), seen = new Set();
    a.g.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (core.has(m) || seen.has(m)) continue; seen.add(m); for (const key of ['map', 'emissiveMap', 'normalMap', 'aoMap', 'roughnessMap', 'alphaMap']) { const t = m[key]; if (t && !shared.has(t)) t.dispose(); } m.dispose(); } }); };
  api.setArch = name => {
    for (const k of Object.keys(ARCHS)) if (k !== name) dropArch(k);   // 同一时间只留一座，内存不随走过的地方越积越多
    if (name && !ARCHS[name] && ARCH[name]) { const g0 = GLOWS.length, u0 = state.updates.length, o0 = OBST.length;
      try { const g = ARCH[name](); world.add(g); ARCHS[name] = { g, glows: GLOWS.slice(g0), upd: state.updates.slice(u0), obst: OBST.slice(o0) }; TAGV[name] = g; if (api.glow != null) for (const f of ARCHS[name].glows) f(api.glow); }
      catch (e) { GLOWS.length = g0; state.updates.length = u0; OBST.length = o0; api.info.archErr = name + ': ' + String(e && e.stack || e).slice(0, 500); console.warn('建筑没建成，退回中式殿堂', e); } }
    api.arch = ARCHS[name] ? name : null; CN.visible = !api.arch; if (!api.arch && !HALLS[api.tiers || 1]) hallTiers(world, api.tiers || 1); for (const k in HALLS) HALLS[k].visible = !api.arch && +k === (api.tiers || 1);
  };
  api.setTiers = n => { n = clampN(n | 0 || 1, 1, 3); if (!HALLS[n]) hallTiers(world, n); for (const k in HALLS) HALLS[k].visible = +k === n; api.tiers = n; };
  /** 换天地：name 是 REALMS 里的名字，ov 是这门课自己要改的几项。 */
  api.setRealm = (name, ov) => {
    const r = { ...(REALMS[name] || REALMS.peak), ...(ov || {}) }, v3 = a => _c.setRGB(a[0], a[1], a[2]); api.realm = name; api.realmOv = ov;
    SNOW.k.value = r.snow; SNOW.c.value.setRGB(r.snowC[0], r.snowC[1], r.snowC[2]);
    for (const m of DRIFT) { m.visible = !!r.drift; if (r.drift) { m.material.color.setRGB(r.drift[0], r.drift[1], r.drift[2]); if (m.material.transparent) m.material.opacity = r.driftOp; } }
    for (const m of ROOFSNOW) m.visible = r.roofSnow;
    MTN.rock.value.fromArray(r.rock); MTN.cover.value.fromArray(r.cover); MTN.k.value = r.coverK; MTN.sat.value = r.msat;
    for (const c of CLOUDS) { c.m.visible = !!r.cloud; if (r.cloud) { c.m.material.color.copy(c.c0).multiply(v3(r.cloud)); c.m.material.opacity = c.op * r.cloud[3]; c.m.position.y = c.y + r.cloud[4]; } }
    if (r.sea != null && api.far) { if (!EXTRA.sea) EXTRA.sea = buildSea(); EXTRA.sea.position.y = r.sea; }
    if (api.fog0) { scene.fog.color.copy(api.fog0).multiply(v3(r.fog)); ENT.fogD = 0.00028 * r.fog[3]; scene.fog.density = ENT.fogD * (1 + 0.6 * ENT.k); for (const l of [api.sun, api.sun2]) { l.color.copy(api.sunC).multiply(v3(r.sun)); l.intensity = api.SUN * r.sun[3]; } }
    MECH.bg = r.bg; MECH.snow0 = r.snow; MECH.driftOp0 = r.driftOp; MECH.seaBase = r.sea == null ? -96 : r.sea; MECH.sect = name === 'desert' ? 'leiyin' : name === 'valley' ? 'yaowang' : name === 'city' ? 'jiqiao' : name === 'isle' ? (r.extras.includes('lanterns') ? 'tianji' : 'danding') : 'jiange'; MECH.snap = 3; if (MECH.swords) MECH.swords.visible = MECH.sect === 'jiange';
    for (const c of CLOUDS) c.y0 = c.m.position.y; scene.environmentIntensity = r.env; farScene.environmentIntensity = r.env / 0.85; grade.uniforms.uTint.value.fromArray(r.tint);
    const p = PARTS[r.part]; if (api.flakes) { api.flakes.visible = !!p; if (p) { PART.vy = p[0]; PART.vx = p[1]; api.flakes.material.size = p[2]; api.flakes.material.color.setRGB(p[3][0], p[3][1], p[3][2]); api.flakes.material.opacity = p[4]; } }
    api.treeKind = r.tree; if (api.setTrees) api.setTrees(r.tree);
    const want = api.far ? r.extras.concat(r.sea != null ? ['sea'] : []) : []; for (const k of want) if (!EXTRA[k] && XB[k]) { try { EXTRA[k] = XB[k](); } catch (e) { api.info.extraErr = k + ': ' + String(e && e.stack || e).slice(0, 300); } } for (const k in EXTRA) EXTRA[k].visible = want.includes(k);
    { const lc = r.lamp || [0xb8170f, 1, 0.16, 0.05]; for (const m of MECH.lamps || []) { m.color.setHex(lc[0]); m.emissive.setRGB(lc[1], lc[2], lc[3]); } }   // 灯串的颜色随地方换：中式是红灯笼，别处可以是铜灯
  };
  api.setProp = name => { if (!PROPS[name] && BUILD[name]) { const g = BUILD[name](); g.position.set(0, 0, 1); world.add(g); PROPS[name] = g; } for (const k in PROPS) PROPS[k].visible = k === name; };
  api.setHallName = name => { M.plaque.map.dispose(); M.plaque.map = plaqueTex(name); M.plaque.needsUpdate = true; };
  /** 换宗门：t = { hall 殿名, prop 陈设, wall 墙色, lacquer 柱色, door 隔扇色, accent 斗拱色, roof 瓦色的倍数, exposure 曝光, realm 天地, tiers 几重檐, env 对这片天地的改动 }，颜色是 0 到 1 的三个数。 */
  api.setTheme = t => {
    if (t.hall) api.setHallName(t.hall); if (t.prop) api.setProp(t.prop); if (t.arch) api.tiers = clampN(t.tiers | 0 || 1, 1, 3); else api.setTiers(t.tiers || 1); api.setArch(t.arch || null); api.setRealm(t.realm || 'peak', t.env);
    if (t.wall) M.redWall.color.setRGB(t.wall[0], t.wall[1], t.wall[2], THREE.SRGBColorSpace); if (t.lacquer) M.lacquer.color.setRGB(t.lacquer[0], t.lacquer[1], t.lacquer[2], THREE.SRGBColorSpace); if (t.accent) M.green.color.setRGB(t.accent[0], t.accent[1], t.accent[2], THREE.SRGBColorSpace); if (t.door) M.lattice.color.setRGB(t.door[0], t.door[1], t.door[2], THREE.SRGBColorSpace);
    if (t.roof) { M.roof.color.setRGB(t.roof[0], t.roof[1], t.roof[2]); M.roofBase.color.setHex(0x8f949b).multiply(M.roof.color); }
    MECH.expo = t.exposure || 1;
  };
  state.updates.push(dt => { for (const [o, ax, k] of spin) if (o.parent && o.parent.visible) o.rotation[ax] += dt * state.flow * k; });
}

// ======================================================================
// 分段：main
// 样板场景·装配：巡游镜头、键盘走动、画质分档
const world = new THREE.Group(); scene.add(world);
const api = { scene, camera, renderer, state, info: {}, autoQ: !QS.has('q') && !window.__bench, locked: false, onFrame: null, noTourKey: false }, ac = new AbortController(), on = (t, n, f) => t.addEventListener(n, f, { signal: ac.signal });
const TOUR = [[[-9, 1.7, 2], [-3, 1.7, 6], [14, 4.4, 16], [14, 4.8, 16], 46, 10], [[19, 1.5, 22.5], [23.5, 1.35, 25], [29.6, 0.75, 28.6], [29.6, 0.7, 28.6], 38, 8], [[13, 1.7, 19], [4, 1.7, 9], [-1, 6, -26], [-1, 6.6, -26], 50, 11], [[-25, 6.5, 27], [-17, 3.6, 21], [6, 4, -8], [8, 4.5, -10], 55, 9]];
api.tour = true; let tourT = 0;
state.updates.push((dt) => { if (!api.tour) return; tourT += dt; let t = tourT % TOUR.reduce((a, s) => a + s[5], 0), s = TOUR[0]; for (const k of TOUR) { if (t < k[5]) { s = k; break; } t -= k[5]; } const e = t / s[5], f = e * e * (3 - 2 * e), L = (a, b) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; camera.position.set(...L(s[0], s[1])); camera.lookAt(...L(s[2], s[3])); if (camera.fov !== s[4]) { camera.fov = s[4]; camera.updateProjectionMatrix(); } });
api.still = (i, e = 0.5) => { api.tour = false; walk.on = false; const s = TOUR[i], L = (a, b) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; camera.position.set(...L(s[0], s[1])); camera.lookAt(...L(s[2], s[3])); camera.fov = s[4]; camera.updateProjectionMatrix(); };
/** 立刻渲染一帧（不等浏览器的下一帧）。巡检和截图用。 */
api.renderOnce = (dt = 0.016) => { state.t += dt; state.tw += dt * state.flow; grade.uniforms.uTime.value = state.t; for (const f of state.updates) f(dt, state.t); if (state.post) composer.render(); else renderer.render(scene, camera); };
api.look = (p, l, fov) => { api.tour = false; walk.on = false; camera.position.set(...p); camera.lookAt(...l); if (fov) { camera.fov = fov; camera.updateProjectionMatrix(); } };
// 走动：W A S D 或方向键移动，按住拖动转视角，Shift 快走，T 回到巡游。坪上、踏跺、殿前台基都能走，栏杆、柱子、香炉、松石会挡人
const walk = { on: false, x: -2, z: 14, yaw: 0, pitch: -0.03, y: 1.65, bob: 0, keys: {}, drag: null }, clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const OBST = [[0, 1, 1.7], [13, 15, 0.95], [10.6, 13.4, 1.1], [15.8, 13.9, 1.1], [14.6, 17.4, 1.0], [11.4, 16.9, 0.95], [27.6, 27.2, 1.6], [-26.8, 26.4, 1.7], [-22.5, -9.5, 0.8], [-24.6, -11.6, 1.0]]; for (let i = 0; i < 8; i++) for (const z of [-24.5, -28.2]) OBST.push([-17.5 + i * 5, z, 0.62, 'hall']);
const groundY = (x, z) => z < -22 ? 1.5 : (z < -18.58 && Math.abs(x) < 4.7) ? clamp01((-18.58 - z) / 3.42) * 1.5 : 0;
function stepTo(px, pz, x, z) {
  x = clampN(x, -29.3, 29.3); z = Math.min(29.3, z);
  if (pz < -22) { x = clampN(x, -22.6, 22.6); z = Math.max(-27.5, z); if (z >= -22 && Math.abs(x) >= 4.7) z = -22.02; }
  else if (z < -18.58) { if (Math.abs(px) < 4.7) x = clampN(x, -4.65, 4.65); else { if (Math.abs(x) < 5.8) x = Math.sign(px) * 5.8; z = Math.max(-21.6, z); } }
  for (const o of OBST) { const tg = o[3] && (EXTRA[o[3]] || TAGV[o[3]]); if (o[3] && !(tg && tg.visible)) continue; const dx = x - o[0], dz = z - o[1], d = Math.hypot(dx, dz); if (d < o[2] && d > 1e-4) { x = o[0] + dx / d * o[2]; z = o[1] + dz / d * o[2]; } }
  return [x, z];
}
const hud = document.createElement('div'); hud.style.cssText = 'position:fixed;left:14px;bottom:12px;color:#fff;font:13px/1.6 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.85);opacity:.9;pointer-events:none;white-space:pre'; document.body.appendChild(hud); if (window.__bench || window.__embed) hud.style.display = 'none';
const hudText = () => { hud.textContent = (api.tour ? '自动巡游中 · 按 W A S D 或点一下画面，自己走' : 'W A S D 走动 · 按住拖动转视角 · Shift 快走 · T 回到巡游') + '\n画质：' + ['低', '中', '高'][state.q] + '（按 1 2 3 切换）'; };
api.hud = v => { hud.style.display = v ? '' : 'none'; }; api.setQuality = q => { setQuality(q, api.sun); hudText(); }; api.walk = walk; api.stepTo = stepTo; api.groundY = groundY;
const startWalk = () => { if (walk.on && !api.tour) return; api.tour = false; walk.on = true; camera.fov = 55; camera.updateProjectionMatrix(); hudText(); };
api.startWalk = startWalk;
state.updates.push(dt => { if (api.tour || !walk.on) return; const k = api.locked ? {} : walk.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), r = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), sp = (k.shift ? 6.5 : 3.2) * dt, sn = Math.sin(walk.yaw), cs = Math.cos(walk.yaw); if (f || r) { const n = Math.hypot(f, r), p = stepTo(walk.x, walk.z, walk.x + (-sn * f + cs * r) / n * sp, walk.z + (-cs * f - sn * r) / n * sp); walk.x = p[0]; walk.z = p[1]; walk.bob += sp; } const gy = groundY(walk.x, walk.z) + 1.65 + Math.sin(walk.bob * 2.1) * 0.022; walk.y += (gy - walk.y) * Math.min(1, dt * 10); camera.position.set(walk.x, walk.y, walk.z); camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ'); });
const MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'];
on(window, 'keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || api.locked) return; const k = e.key.toLowerCase(); if (k === 't' && !api.noTourKey) { api.tour = !api.tour; walk.on = false; if (!api.tour) startWalk(); hudText(); return; } if (k === '1' || k === '2' || k === '3') { api.autoQ = false; api.setQuality(+k - 1); return; } if (MOVE.includes(k)) { walk.keys[k] = true; if (k !== 'shift') startWalk(); e.preventDefault(); } });
on(window, 'keyup', e => { walk.keys[e.key.toLowerCase()] = false; }); on(window, 'blur', () => { walk.keys = {}; walk.drag = null; });
on(canvas, 'pointerdown', e => { if (api.locked) return; walk.drag = [e.clientX, e.clientY]; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} startWalk(); });
on(canvas, 'pointermove', e => { if (!walk.drag) return; walk.yaw -= (e.clientX - walk.drag[0]) * 0.0042; walk.pitch = clampN(walk.pitch - (e.clientY - walk.drag[1]) * 0.0042, -1.2, 1.2); walk.drag = [e.clientX, e.clientY]; });
on(canvas, 'pointerup', () => { walk.drag = null; }); on(canvas, 'pointercancel', () => { walk.drag = null; });
export const ready = (async () => {
  const sky = await loadSky(QS.get('sky') || window.__sky || 'kloofendal_48d_partly_cloudy_puresky'); api.info.sky = { el: sky.elevation, peak: sky.peak, dir: sky.dir.toArray(), info: sky.info };
  const want = Math.atan2(0.42, -0.72), rotY = Math.atan2(sky.dir.z, sky.dir.x) - want; sky.dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY); farScene.backgroundRotation.y = rotY; farScene.environmentRotation.y = rotY; scene.environmentRotation.y = rotY; api.info.sunDir = sky.dir.toArray();
  const SUN = +QS.get('sun') || window.__sun || 5.2, sun = new THREE.DirectionalLight(sky.color, SUN); sun.position.copy(sky.dir).multiplyScalar(150); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 420 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target); api.sun = sun; setQuality(state.q, sun);
  scene.environmentIntensity = 0.85; scene.fog = new THREE.FogExp2(sky.horizon.clone().multiplyScalar(1.12), 0.00028); api.info.fog = sky.horizon.toArray(); farScene.fog = scene.fog; api.far = new THREE.Group(); const sun2 = new THREE.DirectionalLight(sky.color, SUN); sun2.position.copy(sky.dir); farScene.add(api.far, sun2); Object.assign(api, { sun2, sunC: sky.color.clone(), SUN, fog0: scene.fog.color.clone() });
  buildCourt(world); HALLS[1] = new THREE.Group(); world.add(HALLS[1]); buildHall(world, HALLS[1]); buildSteles(world); initTheme(world); await buildNature(world, sky); api.setRealm(api.realm || 'peak', api.realmOv);
  await Promise.all(pending); hudText();
  let last = performance.now(), slow = 0;
  const loop = now => { if (!state.running) return; const raw = (now - last) / 1000, dt = Math.min(0.1, raw); last = now; state.t += dt; state.tw += dt * state.flow; if (raw < 0.1) { state.ms = (state.ms || 16) * 0.95 + (dt * 1000) * 0.05; if (api.autoQ && state.t > 5 && state.q > 0) { slow = state.ms > 40 ? slow + dt : 0; if (slow > 3) { slow = 0; state.ms = 20; api.setQuality(state.q - 1); } } } grade.uniforms.uTime.value = state.t; for (const f of state.updates) f(dt, state.t); if (api.onFrame) api.onFrame(dt, state.t); if (state.post) composer.render(); else renderer.render(scene, camera); state.raf = requestAnimationFrame(loop); };
  state.raf = requestAnimationFrame(loop); api.info.tris = renderer.info.render.triangles; return api;
})();
export function dispose() { state.running = false; cancelAnimationFrame(state.raf); ac.abort(); renderer.dispose(); if (ownCanvas) canvas.remove(); hud.remove(); }
export { api };
on(window, 'resize', () => { renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
