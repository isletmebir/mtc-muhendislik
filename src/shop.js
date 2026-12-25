// Konum sayfasındaki dükkân önü. Tek seferlik render edilir (npm run render dukkan). 1 birim = 10 cm.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MODELS, fontsReady } from './models.js';

const scene = new THREE.Scene();
const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, ...o });
const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !m.transparent && !m.isMeshBasicMaterial; o.receiveShadow = !m.isMeshBasicMaterial; scene.add(o); return o; };
const box = (x0, x1, y0, y1, z0, z1, m, r = 0) => add(r ? new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, r) : new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mid = (a = 1) => (rnd() - 0.5) * 2 * a;

// Parça parça örülen yüzey (pencere boşlukları atlanır, taşlar hafif ton farkı alır)
function blocks(xs, ys, zs, m, skip = () => false) {
  for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) for (let l = 1; l < zs.length; l++) {
    const x = (xs[i] + xs[i - 1]) / 2, y = (ys[j] + ys[j - 1]) / 2;
    if (!skip(x, y)) box(xs[i - 1], xs[i], ys[j - 1], ys[j], zs[l - 1], zs[l], Array.isArray(m) ? m[Math.floor(rnd() * m.length)] : m);
  }
}
const steps = (a, b, s) => { const n = Math.round((b - a) / s); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const speck = (base, tones, n, lo, hi) => canvasTex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.globalAlpha = 0.05 + rnd() * 0.16; x.fillStyle = tones[Math.floor(rnd() * tones.length)]; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, lo + rnd() * hi, (lo + rnd() * hi) * 0.28, mid(0.25), 0, 7); x.fill(); } });
const bar = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = add(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 20), m, 0, 0, 0); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); add(new THREE.SphereGeometry(r, 16, 12), m, ...a); add(new THREE.SphereGeometry(r, 16, 12), m, ...b); };

function build(logo) {
  const cream = std(0xdcc7ac), line = std(0x9b8268), sign = std(0xffffff, { roughness: 0.42, emissive: 0xfff6ea, emissiveIntensity: 0.13 }), alu = std(0xa3a7ab, { metalness: 0.75, roughness: 0.36 }), steel = std(0xd5d9dd, { metalness: 0.95, roughness: 0.22 });
  const stoneMap = speck('#76533c', ['#3f2a1d', '#a57c5c', '#8e6448', '#573a28'], 900, 6, 46), stone = [0xffffff, 0xe6dcd4, 0xd2c4ba].map((c) => std(c, { map: stoneMap, roughness: 0.5 }));
  const pave = [0x9a958d, 0x96918a, 0x9e9990].map((c) => std(c, { roughness: 0.9 })), marble = std(0xffffff, { map: speck('#cfc6b8', ['#a99c8a', '#e8e1d6', '#b8ab99'], 500, 5, 34), roughness: 0.45 }), riser = std(0xa99a86, { roughness: 0.75 });
  const white = std(0xf3f5f6), warm = std(0xe9c79a), beige = std(0xcdb9a0), dark = std(0x22262a, { roughness: 0.4 }), glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f2f2, transparent: true, opacity: 0.09, roughness: 0.04, metalness: 0, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false });
  const lamp = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) });
  const X = 31, H = 28, F = 40; // köşe, vitrin üstü, tabela üstü

  // üst kat duvarı ve pencereler
  const wins = [[-25, -13, 48, 63], [4, 19, 45, 66]], inWin = (x, y) => wins.some(([a, b, c, d]) => x > a && x < b && y > c && y < d);
  blocks([-90, -25, -13, 4, 19, X], [F, 45, 48, 63, 66, 100], [-3, 0], cream, inWin);
  box(X - 3, X, F, 100, -90, -3, cream);
  for (const [a, b, c, d] of wins) {
    box(a - 0.9, b + 0.9, c - 1.1, c, -2, 0.9, white); box(a - 0.7, b + 0.7, d, d + 0.9, -2, 0.5, white);
    for (const v of [[a, a + 0.8], [(a + b) / 2 - 0.45, (a + b) / 2 + 0.45], [b - 0.8, b]]) box(v[0], v[1], c, d, -1.6, -0.5, white);
    box(a, b, c, c + 0.8, -1.6, -0.5, white); box(a, b, d - 0.8, d, -1.6, -0.5, white);
    box(a, b, c, d, -2.4, -1.5, std(0x2b3436, { roughness: 0.12, clearcoat: 1 }));
  }
  { const [a, b] = [wins[1][0] - 1.4, wins[1][1] + 1.4]; for (const y of [47.2, 49.4, 51.6, 53.8]) bar([a, y, 2.6], [b, y, 2.6], 0.2, dark); for (const x of [a, (a + b) / 2, b]) { bar([x, 45.4, 2.6], [x, 53.8, 2.6], 0.2, dark); bar([x, 47.2, 2.6], [x, 47.2, 0], 0.16, dark); } }
  for (const [a, b, y] of [[-60, -27.5, 52], [-60, -27.5, 60], [-10.5, 1.5, 52], [-10.5, 1.5, 60], [21, X, 52], [21, X, 60]]) box(a, b, y, y + 0.45, -0.1, 0.22, line);

  // tabela: köşede dönüyor
  box(-90, X + 5, H, F, -3, 8, sign, 0.12); box(X, X + 5, H, F, -90, 8, sign, 0.12);
  const sym = logo.clone(); sym.repeat.set(0.243, 1);
  const letters = (map, w, h, x, y, z, side) => { for (let i = 0; i < 5; i++) { const top = i === 4, o = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, color: top ? 0xffffff : 0x777777, transparent: true, alphaTest: 0.5, roughness: 0.4 }), 0, 0, 0), d = 0.04 + i * 0.045; o.castShadow = true; if (side) { o.rotation.y = Math.PI / 2; o.position.set(x + d, y, z); } else o.position.set(x, y, z + d); } };
  letters(logo, 30, 8, -13, 34, 8); letters(sym, 30 * 0.243, 8, X + 5, 34, 1.6, true);
  for (let x = -30; x <= 26; x += 8) { const o = add(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 24), lamp(0xfff0d8, 1.5), x, H - 0.03, 4.4); o.castShadow = false; }

  // taş kolonlar
  const col = (a, b, z0, z1) => { const ys = [0, 5.6, 11.2, 16.8, 22.4, H]; for (let i = 1; i < ys.length; i++) { const m = stone[(i + (a > 0 ? 1 : 0)) % 3].clone(); m.map = stoneMap.clone(); m.map.offset.set(rnd(), rnd()); m.map.repeat.set(0.7, 0.5); box(a, b, ys[i - 1] + 0.07, ys[i] - 0.07, z0, z1, m, 0.06); } box(a + 0.12, b - 0.12, 0, H, z0 + 0.12, z1 - 0.12, std(0x2c1e15)); };
  col(-14, -9.6, -3, 0.9); col(20.5, X, -5, 0.9);
  box(-90, -37.4, 0, H, -3, 0.4, dark);

  // sol vitrin
  box(-37.4, -14, 0, 1, -9, 0.4, white); box(-37.4, -14, 1, H, -9.6, -9, warm); box(-37.4, -36.9, 1, H, -9, 0, warm); box(-14.5, -14, 1, H, -9, -0.2, warm); box(-37.4, -14, H - 0.6, H, -9, 0, warm);
  for (const x of [-33, -25.7, -18.5]) { const o = add(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24), lamp(0xffdca8, 2), x, H - 0.66, -5); o.castShadow = false; }
  const by = (id) => MODELS.find((m) => m.id === id);
  for (const [id, x] of [['nitromix', -32.6], ['ademix', -26.9], ['vintomix', -21.6]]) { const m = by(id), g = m.make(); g.position.set(x, 13.2, -9 + m.d / 2 + 0.05); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(g); }
  { const pot = add(new THREE.CylinderGeometry(1.3, 0.95, 2.2, 28), white, -34, 2.1, -4.4), leaf = std(0x5d8d3c, { side: THREE.DoubleSide }); pot.castShadow = true; const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.55, 2, 0, 4.6); s.quadraticCurveTo(-0.55, 2, 0, 0); const g = new THREE.ShapeGeometry(s, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (p.getY(i) / 4.6) ** 2 * 2.1); g.computeVertexNormals(); for (let i = 0; i < 17; i++) { const o = add(g, leaf, -34, 3, -4.4); o.rotation.set(0.1 + rnd() * 0.45, i * 2.4, 0, 'YXZ'); o.scale.setScalar(0.75 + rnd() * 0.4); } }

  // mağaza içi
  // içeride çevre ışığı kısık: derinliği lambalar ve gölgeler verir
  const ins = (c, o = {}) => std(c, { envMapIntensity: 0.22, ...o });
  const tile = canvasTex(256, 256, (x) => { x.fillStyle = '#6f7270'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c9c8c3'; x.fillRect(3, 3, 250, 250); });
  const slab = (x0, x1, z0, z1) => { const t = tile.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / 5, (z1 - z0) / 5); t.offset.set((x0 / 5) % 1, (-z1 / 5) % 1); const o = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), ins(0xffffff, { map: t, roughness: 0.3 }), (x0 + x1) / 2, 0.06, (z0 + z1) / 2); o.rotation.x = -Math.PI / 2; };
  const cold = ins(0xe6ecec), paintw = ins(0xe9e2d6), ceil = ins(0xf3f5f6), trim = ins(0xf6f6f4), wood = ins(0xb98d5f, { roughness: 0.5 }), leg = ins(0x2a2d30, { roughness: 0.4 });
  // oda solda vitrinin arkasına doğru genişler, arada duvar yok
  const Z = -9.7, E = -60, K = -40, A = [-3.2, 5.6]; // K: arka duvar, A: kapalı iç kapı (sağda, bir kısmı taş kolonun arkasında)
  box(E, X, -0.6, 0, -66, 0, ins(0x8d8c88)); slab(-13.9, X, Z, 0); slab(E, X, K, Z);
  box(-13.9, X, H - 0.5, H, Z, 0, ceil); box(E, X, H - 0.5, H, K, Z, ceil);
  box(E, A[0], 0, H, K - 1.4, K, paintw); box(A[1], X, 0, H, K - 1.4, K, paintw); box(A[0], A[1], 21, H, K - 1.4, K, paintw);
  box(E, A[0], 0, 1.1, K, K + 0.3, trim); box(A[1], X, 0, 1.1, K, K + 0.3, trim);
  for (const x of A) box(x - 0.5, x + 0.5, 0, 21.5, K - 1.6, K + 0.35, trim, 0.05); box(A[0] - 0.5, A[1] + 0.5, 20.8, 21.8, K - 1.6, K + 0.35, trim, 0.05);
  // kapı kanadı: iki tablalı, kapalı
  const leaf = ins(0xd9cdb9, { roughness: 0.5 }), inset = ins(0xcabda7, { roughness: 0.55 });
  box(A[0] + 0.5, A[1] - 0.5, 0.15, 20.8, K - 0.7, K - 0.2, leaf, 0.04);
  for (const [a, b] of [[2, 8.6], [10.4, 19.2]]) box(A[0] + 1.7, A[1] - 1.7, a, b, K - 0.3, K - 0.12, inset, 0.08);
  bar([A[0] + 1.15, 9.6, K + 0.35], [A[0] + 2.5, 9.6, K + 0.35], 0.15, steel); bar([A[0] + 1.15, 9.6, K + 0.35], [A[0] + 1.15, 9.6, K - 0.2], 0.17, steel);
  box(-37.4, -13.9, 0, H, Z - 0.3, Z + 0.1, cold); box(-14, -13.8, 0, H, Z - 0.3, -3, cold); // vitrinin arka yüzü
  box(-14, -9.5, 0, H, -15, -2.9, cold); box(-14.2, -9.3, 0, 1.1, -15.2, -2.9, trim); // cepheye bitişik kısa duvar
  for (const [id, x] of [['vintomix', -13.4]]) { const m = MODELS.find((q) => q.id === id), g = m.make(); g.position.set(x, 11.6, K + m.d / 2 + 0.05); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(g); }
  for (const [x, z] of [[-3, -10], [12, -10], [22, -10], [16, -26], [0, -26], [-16, -26]]) { const o = box(x - 2.4, x + 2.4, H - 0.62, H - 0.5, z - 2.4, z + 2.4, lamp(0xf2faff, 1.35)); o.castShadow = false; }
  // alüminyum doğrama, kapı, camlar
  const v = (x, y0, y1, w = 0.7) => box(x - w / 2, x + w / 2, y0, y1, -1, 0.1, alu, 0.05), hz = (a, b, y, w = 0.7) => box(a, b, y - w / 2, y + w / 2, -1, 0.1, alu, 0.05);
  v(-37, 0, H); v(-14.3, 0, H); hz(-37, -14, 1); hz(-37, -14, H - 0.35);
  v(-9.25, 0, H); v(8.8, 0, H, 0.9); v(20.1, 0, H); hz(-9.6, 20.5, 0.35); hz(-9.6, 20.5, H - 0.35); hz(8.8, 20.1, 22, 0.9);
  v(9.9, 0.4, 21.6, 1); v(19.1, 0.4, 21.6, 1); hz(9.5, 19.5, 21.1, 1); hz(9.5, 19.5, 1.2, 1.6);
  bar([11, 8.6, 0.9], [11, 12.4, 0.9], 0.2, steel); bar([11, 8.9, 0.9], [11, 8.9, 0], 0.13, steel); bar([11, 12.1, 0.9], [11, 12.1, 0], 0.13, steel);
  const pane = (a, b, c, d) => { const o = add(new THREE.PlaneGeometry(b - a, d - c), glass, (a + b) / 2, (c + d) / 2, -0.45); o.castShadow = o.receiveShadow = false; };
  pane(-37, -14.3, 1, H); pane(-9.2, 8.8, 0.4, H); pane(8.8, 20.1, 22, H); pane(9.9, 19.1, 1.6, 21);
  // yan cephe
  for (const z of [-5.3, -15.5, -26]) box(X - 1, X + 0.1, 0, H, z - 0.35, z + 0.35, alu, 0.05);
  for (const y of [0.35, H - 0.35]) box(X - 1, X + 0.1, y - 0.35, y + 0.35, -26, -5, alu, 0.05);
  { const o = add(new THREE.PlaneGeometry(21, H), glass, X - 0.4, H / 2, -15.5); o.rotation.y = Math.PI / 2; o.castShadow = o.receiveShadow = false; }
  box(X - 3, X + 0.2, 0, H, -90, -26.3, stone[1]);

  // sahanlık, basamaklar
  const G = -7.2; // sokak kotu
  box(-37.4, X, -1, 0, 0, 13, marble, 0.08); box(-37, X - 0.4, G, -1, -3, 12.6, riser);
  for (let i = 1; i < 4; i++) { const y = -i * 1.8, z = 13 + (i - 1) * 3.4; box(-29, 24.4, y - 0.55, y, z - 0.6, z + 3.4, marble, 0.07); box(-28.8, 24.2, G, y - 0.55, z - 0.4, z + 3.05, riser); }
  box(24.4, X, G, 0, 13, 17, marble, 0.08); box(24.4, X, G, -2.4, 17, 23.6, marble, 0.08);
  box(-90, -37.4, -1, 0, -3, 13, marble); box(-90, -37.4, G, -1, -3, 12.6, riser); box(X - 3, X, G, 0, -90, -3, riser);
  // korkuluklar
  for (const x of [27, -27.5]) {
    const top = (z) => (z < 12 ? 9 : 9 - (z - 12) * 0.53);
    for (let i = 0; i < 4; i++) { const y = -i * 2.1; bar([x, 9 + y, 3], [x, 9 + y, 12], i ? 0.17 : 0.3, steel); bar([x, 9 + y, 12], [x, top(23) + y, 23], i ? 0.17 : 0.3, steel); }
    for (const [z, b] of [[3, 0], [12, 0], [17.4, x > 0 ? -2.4 : -3.6], [23, x > 0 ? -2.4 : -5.4]]) bar([x, b, z], [x, top(z), z], 0.24, steel);
  }
  // kaldırım
  blocks(steps(-100, 100, 5), [G - 1.4, G], steps(-90, 90, 5), pave);
}

const CORE = [0.3, 0.77, 0.4, 0.84]; // görüntünün net kalan bölümü (sol, sağ, üst, alt)
window.renderShop = async (W, HH, N, logoUrl) => {
  await fontsReady();
  const logo = await new THREE.TextureLoader().loadAsync(logoUrl); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 16;
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, HH, false); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.3;
  build(logo);
  const sun = (col, i) => { const l = new THREE.DirectionalLight(col, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 300 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.08; l.target.position.set(0, 20, 5); scene.add(l, l.target); return l; };
  const dome = sun(0xdfeaf2, 1.15), key = sun(0xffe3c0, 0.75);
  const bulb = (col, i, p, d, j) => { const l = new THREE.PointLight(col, i, d, 1.7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 0.5; l.shadow.bias = -0.004; l.shadow.normalBias = 0.05; l.userData = { p, j }; scene.add(l); return l; };
  const bulbs = [bulb(0xffc27a, 190, [-25.7, 24, -4], 60, [9, 1.5, 1.5]), bulb(0xeef6fa, 400, [6, 24.5, -8], 70, [12, 1.5, 3]), bulb(0xfff1dc, 230, [-6, 24.5, -29], 48, [10, 1.5, 4]), bulb(0xfff0d8, 210, [-2, 26.6, 4.6], 60, [28, 0.4, 1])];
  // arka duvarı yukarıdan yıkayan spotlar
  for (const x of [-26, -13.4, -7, 1]) { const l = new THREE.SpotLight(0xffe2b6, 150, 40, 0.5, 0.9, 1.6); l.position.set(x, 27, -36.2); l.target.position.set(x, 6, -40.5); scene.add(l, l.target); }
  const look = new THREE.Vector3(-2.5, 28.5, 4), yaw = 0.42, pitch = 0.075, dist = 262, cam = new THREE.PerspectiveCamera(23.4, W / HH, 10, 700);
  cam.position.set(look.x + Math.sin(yaw) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(yaw) * dist); cam.lookAt(look);
  const sum = new Float32Array(W * HH * 4), px = new Uint8Array(W * HH * 4), gl = r.getContext(), hal = (i, b) => { let f = 1, q = 0; for (; i; i = Math.floor(i / b)) { f /= b; q += f * (i % b); } return q; };
  for (let i = 1; i <= N; i++) {
    const a = hal(i, 2), b = hal(i, 3), e = hal(i, 5), f = hal(i, 7), th = (e - 0.35) * 2.8, up = 0.1 + f * 1.1;
    dome.position.set(Math.sin(th) * Math.cos(up) * 140, 20 + Math.sin(up) * 140, Math.cos(th) * Math.cos(up) * 140); key.position.set(60 + a * 24, 62 + b * 24, 118);
    for (const l of bulbs) { const { p, j } = l.userData; l.position.set(p[0] + (a - 0.5) * 2 * j[0], p[1] + (e - 0.5) * 2 * j[1], p[2] + (b - 0.5) * 2 * j[2]); }
    cam.setViewOffset(W, HH, a - 0.5, b - 0.5, W, HH); r.render(scene, cam);
    gl.readPixels(0, 0, W, HH, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let j = 0; j < px.length; j++) sum[j] += px[j];
  }
  // kenarlar: dükkândan uzaklaştıkça bulanıklaşır ve saydamlaşır
  const cv = () => { const o = document.createElement('canvas'); o.width = W; o.height = HH; return o; }, ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const o = cv(), x = o.getContext('2d'), im = x.createImageData(W, HH);
  for (let y = 0; y < HH; y++) for (let i = 0; i < W; i++) { const s = ((HH - 1 - y) * W + i) * 4, d = (y * W + i) * 4, al = sum[s + 3] / N; for (let k = 0; k < 3; k++) im.data[d + k] = al ? (sum[s + k] / N) * (255 / al) : 0; im.data[d + 3] = al; }
  x.putImageData(im, 0, 0);
  const layers = [0, 5, 14, 34].map((b) => { const l = cv(), q = l.getContext('2d'); q.filter = b ? `blur(${b}px)` : 'none'; q.drawImage(o, 0, 0); return q.getImageData(0, 0, W, HH).data; });
  const [L, R, T, B] = CORE;
  for (let y = 0; y < HH; y++) for (let i = 0; i < W; i++) {
    const u = i / W, v = y / HH, e = Math.hypot(Math.max(0, (L - u) / L, (u - R) / (1 - R)), Math.max(0, (T - v) / T, (v - B) / (1 - B))), f = ss(0.05, 0.75, e) * 3, a = Math.min(2, Math.floor(f)), m = f - a, d = (y * W + i) * 4, A = layers[a], C = layers[a + 1];
    const wa = A[d + 3] * (1 - m), wc = C[d + 3] * m, w = wa + wc;
    for (let k = 0; k < 3; k++) im.data[d + k] = w ? (A[d + k] * wa + C[d + k] * wc) / w : 0;
    im.data[d + 3] = w * (1 - ss(0, 0.95, e));
  }
  x.putImageData(im, 0, 0);
  return o.toDataURL('image/webp', 0.9);
};
