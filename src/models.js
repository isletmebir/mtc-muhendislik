// DemirDöküm kombilerin gerçek ölçülerle (1 birim = 100 mm) 3D modelleri.
import * as THREE from 'three';

export const MM = 0.01;
const FONT = 'Archivo, Arial, sans-serif';

export const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f5f6, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.5 });
export const chassis = new THREE.MeshPhysicalMaterial({ color: 0xe2e4e7, roughness: 0.5 });
export const gap = new THREE.MeshStandardMaterial({ color: 0x55595f, roughness: 0.9 });
export const bezel = new THREE.MeshPhysicalMaterial({ color: 0x0b0c0e, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.5 });
// bağlantı metalleri: saten yüzey, ayna gibi parlamaz
export const metal = (color, roughness) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.7, roughness, envMapIntensity: 1.25 });
export const brass = metal(0xd9b25f, 0.46), copper = metal(0xcf8358, 0.48), chrome = metal(0xd3d7dc, 0.42);
const bore = new THREE.MeshBasicMaterial({ color: 0x1b1712 });
export const plastic = new THREE.MeshPhysicalMaterial({ color: 0xb4bac1, roughness: 0.7 });

export function poly(pts, r) {
  const s = new THREE.Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector2(...pts[i]);
    const a = new THREE.Vector2(...pts[(i + n - 1) % n]).sub(p).setLength(r).add(p);
    const b = new THREE.Vector2(...pts[(i + 1) % n]).sub(p).setLength(r).add(p);
    i ? s.lineTo(a.x, a.y) : s.moveTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  }
  s.closePath();
  return s;
}
export const rect = (w, h, r) => poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
const trap = (top, bot, h, r) => poly([[-bot / 2, -h / 2], [bot / 2, -h / 2], [top / 2, h / 2], [-top / 2, h / 2]], r);

export function mesh(g, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function slab(shape, depth, mat, bevel = 0.03, seg = 10) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: seg });
  g.translate(0, 0, bevel);
  return mesh(g, mat);
}
// mm koordinatlı, merkezi orijin olan çizim dokusu; PX: mm başına piksel
export function tex(w, h, draw, PX = 7) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * PX); c.height = Math.round(h * PX);
  const x = c.getContext('2d');
  x.scale(PX, PX); x.translate(w / 2, h / 2);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = 'round'; x.lineJoin = 'round';
  draw(x);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export function face(shape, w, h, map, extra = {}) {
  const g = new THREE.ShapeGeometry(shape, 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = mesh(g, new THREE.MeshPhysicalMaterial({ map, roughness: 0.5, specularIntensity: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.25, envMapIntensity: 0.4, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.55, ...extra }));
  m.castShadow = false;
  return m;
}

/* ---- çizim yardımcıları ---- */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export function digits(x, str, cx, cy, h, color) {
  const w = h * 0.5, t = h * 0.13, step = w + h * 0.24;
  x.save(); x.strokeStyle = color; x.lineWidth = t; x.lineCap = 'butt';
  let ox = cx - (step * (str.length - 1)) / 2 - w / 2;
  for (const ch of str) {
    const L = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] };
    for (const s of SEG[ch]) {
      const [a, b, c, d] = L[s], k = t * 0.45, hz = b === d;
      x.beginPath();
      x.moveTo(ox + a + (hz ? k : 0), cy - h / 2 + b + (hz ? 0 : k));
      x.lineTo(ox + c - (hz ? k : 0), cy - h / 2 + d - (hz ? 0 : k));
      x.stroke();
    }
    ox += step;
  }
  x.restore();
}
export const text = (x, s, px, py, size, color, w = 500) => { x.font = `${w} ${size}px ${FONT}`; x.fillStyle = color; x.fillText(s, px, py); };
export function line(x, color, lw, ...pts) {
  x.strokeStyle = color; x.lineWidth = lw; x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke();
}
export function box(x, cx, cy, w, h, r, stroke, lw, fill) {
  x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, r);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
export const icon = {
  power(x, cx, cy, s, c) { x.strokeStyle = c; x.lineWidth = s * 0.16; x.beginPath(); x.arc(cx, cy, s * 0.45, -1, Math.PI + 1); x.stroke(); line(x, c, s * 0.16, [cx, cy - s * 0.6], [cx, cy - s * 0.1]); },
  rad(x, cx, cy, s, c) { for (let i = -2; i <= 2; i++) line(x, c, s * 0.13, [cx + i * s * 0.2, cy - s * 0.4], [cx + i * s * 0.2, cy + s * 0.4]); line(x, c, s * 0.08, [cx - s * 0.5, cy - s * 0.2], [cx + s * 0.5, cy - s * 0.2]); line(x, c, s * 0.08, [cx - s * 0.5, cy + s * 0.2], [cx + s * 0.5, cy + s * 0.2]); },
  tap(x, cx, cy, s, c) { x.strokeStyle = c; x.lineWidth = s * 0.2; x.lineCap = 'butt'; x.beginPath(); x.moveTo(cx - s * 0.5, cy + s * 0.45); x.lineTo(cx - s * 0.5, cy); x.arc(cx - s * 0.1, cy, s * 0.4, Math.PI, 0); x.lineTo(cx + s * 0.3, cy + s * 0.2); x.stroke(); x.lineCap = 'round'; },
  back(x, cx, cy, s, c) { line(x, c, s * 0.15, [cx + s * 0.45, cy], [cx - s * 0.45, cy]); line(x, c, s * 0.15, [cx - s * 0.1, cy - s * 0.35], [cx - s * 0.45, cy], [cx - s * 0.1, cy + s * 0.35]); },
  menu(x, cx, cy, s, c) { for (const d of [-0.3, 0, 0.3]) line(x, c, s * 0.15, [cx - s * 0.4, cy + d * s], [cx + s * 0.4, cy + d * s]); },
  ok(x, cx, cy, s, c) { line(x, c, s * 0.16, [cx - s * 0.4, cy], [cx - s * 0.1, cy + s * 0.32], [cx + s * 0.42, cy - s * 0.35]); },
  minus(x, cx, cy, s, c) { line(x, c, s * 0.15, [cx - s * 0.35, cy], [cx + s * 0.35, cy]); },
  plus(x, cx, cy, s, c) { icon.minus(x, cx, cy, s, c); line(x, c, s * 0.15, [cx, cy - s * 0.35], [cx, cy + s * 0.35]); },
  clock(x, cx, cy, s, c) { x.strokeStyle = c; x.lineWidth = s * 0.13; x.beginPath(); x.arc(cx, cy, s * 0.42, 0, 7); x.stroke(); line(x, c, s * 0.12, [cx, cy - s * 0.22], [cx, cy], [cx + s * 0.18, cy]); },
  flame(x, cx, cy, s, c) { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - s * 0.55); x.quadraticCurveTo(cx + s * 0.5, cy + s * 0.1, cx, cy + s * 0.5); x.quadraticCurveTo(cx - s * 0.5, cy + s * 0.1, cx, cy - s * 0.55); x.fill(); },
};
const W = '#f2f5f8', BLUE = '#2a5bff';
const sheen = (x, w, h) => { // parlak panelin çapraz yansıması
  x.fillStyle = '#0a0b0d'; x.fillRect(-w / 2, -h / 2, w, h);
  x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath();
  x.moveTo(w * 0.12, -h / 2); x.lineTo(w / 2, -h / 2); x.lineTo(w / 2, h / 2); x.lineTo(-w * 0.08, h / 2); x.fill();
};

export function logo(w, metal) {
  const H = 130, map = tex(140, H + 10, (x) => {
    x.translate(-63.5, -65); x.fillStyle = '#fff';
    const D = (cx, x0, r) => { x.moveTo(x0, 50 - r); x.lineTo(cx, 50 - r); x.arc(cx, 50, r, -Math.PI / 2, Math.PI / 2); x.lineTo(x0, 50 + r); x.closePath(); };
    x.beginPath(); D(77, 45, 50); D(77, 45, 30); x.fill('evenodd');
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); D(35, -5, 54); x.fill();
    x.globalCompositeOperation = 'source-over'; x.beginPath(); D(35, 0, 50); D(35, 22, 30); x.fill('evenodd');
    x.font = `700 21.5px ${FONT}`; x.fillText('DemirDöküm', 63.5, 121, 127);
  });
  const mat = metal
    ? new THREE.MeshStandardMaterial({ color: 0xa4a8ae, metalness: 0.35, roughness: 0.35, map, transparent: true })
    : new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.6, map, transparent: true });
  const m = mesh(new THREE.PlaneGeometry((w * MM * 140) / 127, (w * MM * 140) / 127), mat);
  m.castShadow = false;
  return m;
}
function knob(r, ring) {
  const g = new THREE.Group();
  const cyl = (a, b, h, m, z) => { const o = mesh(new THREE.CylinderGeometry(a, b, h, 56), m); o.rotation.x = Math.PI / 2; o.position.z = z; g.add(o); };
  const body = new THREE.MeshPhysicalMaterial({ color: ring ? 0x0d0e11 : 0x565a60, roughness: 0.4, clearcoat: 0.6 });
  cyl(r * 0.97, r, 0.13, body, 0.065);
  cyl(r * 0.9, r * 0.97, 0.03, body, 0.145);
  const mk = new THREE.MeshStandardMaterial({ color: ring ? 0x1d50ff : 0x2c2f33, emissive: ring ? 0x1237d8 : 0, roughness: 0.4 });
  if (ring) g.add(mesh(new THREE.TorusGeometry(r * 0.88, r * 0.06, 12, 64), mk, 0, 0, 0.155));
  g.add(mesh(new THREE.BoxGeometry(r * 0.09, r * 0.34, 0.02), mk, 0, r * 0.64, 0.165));
  return g;
}

// Profili döndürerek elde edilen parça; prof: [yarıçap, y] noktaları
export const lathe = (prof, m, x, seg = 40) => { const o = mesh(new THREE.LatheGeometry([...prof].reverse().map(([r, y]) => new THREE.Vector2(r, y)), seg), m, x, 0, 0); o.receiveShadow = false; return o; };
// rozet + pahlı altıgen somun + rakor + ağzı açık boru
export function fitting(x, r, pipe, nut, len) {
  const g = new THREE.Group(), R = r * 1.62;
  g.add(lathe([[0, 0.02], [r * 2, 0.02], [r * 2.05, -0.015], [r * 1.9, -0.04], [0, -0.04]], chrome, x));
  const n = new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos((i * Math.PI) / 3) * R, Math.sin((i * Math.PI) / 3) * R))), { depth: 0.1, bevelSize: 0.022, bevelThickness: 0.025, bevelOffset: -0.022, bevelSegments: 3 });
  const hex = mesh(n, nut, x, -0.075, 0); hex.rotation.x = Math.PI / 2; hex.receiveShadow = false; g.add(hex);
  g.add(lathe([[r * 1.3, -0.19], [r * 1.36, -0.21], [r * 1.36, -0.26], [r * 1.24, -0.285], [r, -0.3]], nut, x));
  g.add(lathe([[r, -0.2], [r, -len + 0.02], [r * 0.95, -len], [r * 0.72, -len], [r * 0.7, -len + 0.06]], pipe, x));
  const hole = mesh(new THREE.CircleGeometry(r * 0.72, 32), bore, x, -len + 0.03, 0); hole.rotation.x = Math.PI / 2; hole.castShadow = false; g.add(hole);
  return g;
}
function base() {
  const g = new THREE.Group();
  // gidiş, sıcak su, gaz, soğuk su, dönüş
  g.add(fitting(-1.3, 0.12, copper, brass, 0.56), fitting(-0.65, 0.095, copper, brass, 0.5), fitting(0, 0.12, brass, chrome, 0.5), fitting(0.65, 0.095, copper, brass, 0.5), fitting(1.3, 0.12, copper, brass, 0.56));
  const ribs = [[0.085, 0]]; for (let i = 0; i < 7; i++) ribs.push([0.085, -0.06 - i * 0.055], [0.1, -0.075 - i * 0.055], [0.1, -0.095 - i * 0.055], [0.085, -0.11 - i * 0.055]);
  g.add(lathe(ribs, plastic, 1.68)); // yoğuşma gideri
  return g;
}
function casing(w, h, d) {
  const g = base(w, h, d), split = d * 0.3;
  const back = slab(rect(w - 0.05, h - 0.05, 0.05), split, chassis, 0.02); back.position.set(0, h / 2, -d / 2);
  const mid = slab(rect(w - 0.1, h - 0.1, 0.05), 0.08, gap, 0.01); mid.position.set(0, h / 2, -d / 2 + split - 0.02);
  const front = slab(rect(w, h, 0.07), d - split - 0.03, white, 0.045); front.position.set(0, h / 2, -d / 2 + split + 0.03);
  g.add(back, mid, front);
  return g;
}
export function put(g, o, x, y, z) { o.position.set(x, y, z); g.add(o); return o; }
function panel(g, d, y, shapeFn, w, h, draw) {
  const p = new THREE.Group();
  p.add(slab(shapeFn(0.05), 0.09, bezel, 0.025));
  const f = face(shapeFn(-0.03), w * MM, h * MM, tex(w, h, draw)); f.position.z = 0.0915; p.add(f);
  put(g, p, 0, y, d / 2 - 0.01);
  return p;
}
const lip = (x, w, h, lipH, top, a, b, name, color) => {
  const y = h / 2 - lipH, gr = x.createLinearGradient(0, y, 0, h / 2);
  gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(-w / 2, y, w, lipH);
  text(x, name, 0, y + lipH * 0.48, top, color);
};

function ademix() {
  const g = casing(4, 6.26, 2.7), z = 1.35;
  put(g, logo(47), 0, 4.98, z + 0.004);
  const K = [[4, -9, 22], [67, -9, 22]];
  const p = panel(g, 2.7, 1.03, (e) => trap(2.3 + e, 1.94 + e, 1.06 + e, 0.14), 230, 106, (x) => {
    sheen(x, 230, 106); lip(x, 230, 106, 21, 8, '#3a3c40', '#25272a', 'ademiX', '#d5d8dc');
    box(x, -62, -15, 46, 27, 3, '#2a2d31', 0.8, '#050506');
    digits(x, '55', -61, -18, 14, W); text(x, '°C', -46, -23, 5, W);
    icon.tap(x, -74, -6, 5, W); text(x, 'eco', -62, -6, 4.6, W); icon.rad(x, -50, -6, 5, W);
    box(x, -62, 15, 18, 8, 2, BLUE, 1, '#050506'); icon.back(x, -62, 25, 5, W);
    K.forEach(([cx, cy, r], i) => {
      x.lineWidth = 4; const gr = x.createLinearGradient(cx - r, cy, cx + r, cy); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#777'); x.strokeStyle = gr;
      x.lineCap = 'butt'; x.beginPath(); x.arc(cx, cy, r + 1, -0.3, Math.PI - 0.1); x.stroke();
      x.lineWidth = 0.8; x.strokeStyle = W; x.beginPath(); x.arc(cx, cy, r + 3, -1.5, -0.6); x.stroke(); x.lineCap = 'round';
      text(x, 'min', cx + 14, cy - 30, 5, W); text(x, 'max', cx - 31.5, cy - 1, 4.4, W);
      icon[i ? 'rad' : 'tap'](x, cx - 31.5, cy - 8, 6, W);
    });
    icon.power(x, 35.5, 5, 5, W); text(x, 'reset', 35.5, 19, 4.6, W); box(x, 35.5, 12, 4, 4, 2, '#444', 0.6, '#000');
  });
  for (const [cx, cy, r] of K) put(p, knob((r - 5) * MM, true), cx * MM, -cy * MM, 0.09);
  return g;
}
function vintomix() {
  const g = casing(4, 6.26, 2.7);
  put(g, logo(48), 0, 4.98, 1.354);
  panel(g, 2.7, 0.95, (e) => trap(1.56 + e, 1.32 + e, 0.92 + e, 0.13), 156, 92, (x) => {
    sheen(x, 156, 92); lip(x, 156, 92, 21, 7.5, '#3a3c40', '#232528', 'vintomiX', '#d5d8dc');
    line(x, '#33363a', 0.5, [-70, 1], [70, 1]);
    icon.flame(x, -20, -27, 7, W); icon.rad(x, -10, -27, 6, W); icon.tap(x, 0, -27, 6, W); icon.clock(x, 10, -27, 7, W);
    digits(x, '55', 0, -12, 14, W); text(x, '°C', 15, -17, 5, W);
    ['power', 'back', 'menu', 'ok', 'minus', 'plus'].forEach((k, i) => { const cx = -40 + i * 16; box(x, cx, 12, 12, 11, 2, BLUE, 0.8); icon[k](x, cx, 12, 6.5, W); });
  });
  return g;
}
function ioni() {
  const g = casing(4.18, 7.4, 3.45);
  put(g, logo(48, true), 0, 5.3, 1.734);
  panel(g, 3.45, 1.16, (e) => trap(2.6 + e, 2.2 + e, 1.21 + e, 0.13), 260, 121, (x) => {
    sheen(x, 260, 121); lip(x, 260, 121, 30, 8.5, '#c3c6ca', '#85898e', 'nitromiX ioni', '#303236');
    const b = (k, cx, cy) => { box(x, cx, cy, 12, 11.5, 2, BLUE, 0.8); icon[k](x, cx, cy, 6.5, W); };
    b('power', -49, -40); b('rad', -49, -25.5); b('tap', -49, -11); b('clock', -49, 16.5);
    b('back', -16.5, 16.5); b('menu', -1, 16.5); b('ok', 15.5, 16.5);
    box(x, 47, -25.5, 11, 40, 2, BLUE, 0.8); icon.plus(x, 47, -40, 6, W); icon.minus(x, 47, -11, 6, W);
    for (let i = 0; i < 9; i++) line(x, W, 0.7, [45, -33 + i * 2], [49, -33 + i * 2]);
    icon.rad(x, -24, -41, 5, W); icon.tap(x, -16, -41, 5, W); icon.clock(x, -8, -41, 5.5, W); icon.flame(x, 8, -41, 6, W);
    digits(x, '13', -24.5, -21, 7, W); digits(x, '25', -13.5, -21, 7, W); digits(x, '55', 14, -22, 12, W); text(x, '°C', 26, -26, 4, W);
    for (let i = 0; i < 24; i++) line(x, i < 15 ? W : '#666', 1.1, [-28 + i * 2.4, -11], [-28 + i * 2.4, i % 6 ? -9 : -7.5]);
  });
  return g;
}
function isomix() {
  const g = casing(4.7, 8.93, 5.82);
  put(g, logo(48, true), 0, 7.48, 2.914);
  panel(g, 5.82, 1.1, (e) => rect(1.25 + e, 1.21 + e, 0.13), 125, 121, (x) => {
    sheen(x, 125, 121); text(x, 'isomiX', 0, -48, 9, W);
    box(x, 0, -3, 76, 72, 1, '#24272b', 0.6, '#050608');
    icon.power(x, -48, -22, 6, '#ff3b30');
    icon.tap(x, -9, -28, 5, W); icon.flame(x, -1, -28, 5, W); icon.rad(x, 7, -28, 5, W); text(x, '07:50', 27, -28, 5, W);
    text(x, '55 °C', 0, -5, 15, W, 600); text(x, 'Hedef gidiş sıcaklığı', 0, 9, 5, W); text(x, '32° anlık sıcaklık', 0, 16, 4.4, '#b9bec4');
    line(x, '#e02020', 1.1, [-62, 27], [62, 27]);
    icon.rad(x, -48, 35, 6, W); icon.tap(x, -33, 35, 6, W); icon.plus(x, 48, 35, 6, '#ff3b30');
    text(x, '?', -48, 49, 8, '#ff3b30', 600); icon.minus(x, 48, 49, 6, '#ff3b30');
    box(x, 0, 49, 46, 10, 5, '#54585e', 0.6); icon.back(x, -15, 49, 6, '#ff3b30'); icon.menu(x, 0, 49, 6, '#ff3b30'); icon.ok(x, 15, 49, 6, '#ff3b30');
  });
  return g;
}
function nitromix() {
  const w = 4.2, h = 7.4, d = 3.1, sy = 1.52, g = base(w, h, d);
  const prof = (i) => poly([[-w / 2 + i, d / 2 - i], [w / 2 - i, d / 2 - i], [w / 2 - i, -d / 2 + 0.3], [w / 2 - 0.2, -d / 2 + i], [-w / 2 + 0.2, -d / 2 + i], [-w / 2 + i, -d / 2 + 0.3]], 0.06);
  const part = (y, hh, i, m) => { const o = slab(prof(i), hh, m, 0.03); o.rotation.x = -Math.PI / 2; o.position.y = y; g.add(o); };
  part(0, sy - 0.02, 0, white); part(sy - 0.1, 0.2, 0.05, gap); part(sy + 0.02, h - sy - 0.02, 0, white);
  put(g, logo(47, true), 0, 5.96, d / 2 + 0.004);
  const dark = '#4d5258', D = 375;
  const map = tex(D, 140, (x) => {
    line(x, '#c3c8ce', 1, [-170, -64], [-162, 40], [-158, 46], [158, 46], [162, 40], [170, -64]);
    x.strokeStyle = '#d0d4d9'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(-89, -34); x.lineTo(91, -34); x.quadraticCurveTo(60, -7, 91, 19); x.lineTo(-89, 19); x.quadraticCurveTo(-62, -7, -89, -34); x.stroke();
    x.fillStyle = '#838a92';
    x.beginPath(); x.arc(-107, -9, 18, Math.PI, 0); x.fill(); x.beginPath(); x.arc(-107, -6, 18, 0, Math.PI); x.fill();
    icon.power(x, -134, -14, 7, dark); line(x, dark, 0.6, [-142, -8], [-127, -8]); text(x, 'mode', -134, -3, 5.4, dark);
    box(x, -56, -7.5, 19, 10, 2, '#5c6268', 0.8, '#8f979f'); text(x, 'reset', -56, 3, 4.6, dark);
    box(x, 57, -7.5, 19, 10, 2, '#5c6268', 0.8, '#8f979f'); icon.rad(x, 51, 3, 5.5, dark); icon.tap(x, 62, 3, 5.5, dark);
    box(x, 0, -8, 73, 37, 2.5, '#b7bdc6', 1, '#dfe4ee');
    digits(x, '50', -8, -17, 12, '#454b57'); digits(x, '40', -8, 1, 12, '#454b57');
    line(x, '#7b8290', 0.8, [-34, -8], [7, -8]); line(x, '#7b8290', 0.8, [7, -23], [7, 7]);
    icon.rad(x, -30, -21, 4, '#454b57'); icon.tap(x, -30, -3, 4, '#454b57'); text(x, '1.5', 19, 3, 7, '#454b57');
    for (let i = 0; i < 4; i++) line(x, '#7b8290', 2, [16 + i * 3, -7], [16 + i * 3, -9 - i * 2]);
    x.lineCap = 'butt'; x.strokeStyle = '#3e4247'; x.lineWidth = 4; x.beginPath(); x.arc(110, -7.5, 22.5, -0.2, Math.PI); x.stroke();
    x.lineWidth = 1; x.beginPath(); x.arc(110, -7.5, 23, -1.6, -0.2); x.stroke();
    text(x, 'nitromiX', 0, 28, 11, dark);
  });
  const f = mesh(new THREE.PlaneGeometry(D * MM, 1.4), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.45 }), 0, 0.77, d / 2 + 0.004);
  f.castShadow = false; g.add(f);
  put(g, knob(0.19, false), 1.1, 0.845, d / 2);
  return g;
}

export const MODELS = [
  { id: 'ademix', name: 'ademiX', kw: '24 / 28 kW', w: 4, d: 2.7, h: 6.26, make: ademix },
  { id: 'nitromix-ioni', name: 'nitromiX ioni', kw: '24 / 28 / 34 kW', w: 4.18, d: 3.45, h: 7.4, make: ioni },
  { id: 'vintomix', name: 'vintomiX', kw: '24 / 28 kW', w: 4, d: 2.7, h: 6.26, make: vintomix },
  { id: 'nitromix', name: 'nitromiX', kw: '24 / 28 / 35 kW', w: 4.2, d: 3.1, h: 7.4, make: nitromix },
  { id: 'isomix', name: 'isomiX', kw: '30 kW', w: 4.7, d: 5.82, h: 8.93, make: isomix },
];
export const fontsReady = () => document.fonts ? Promise.all(['500', '600', '700'].map((w) => document.fonts.load(`${w} 20px Archivo`, 'Döküm'))).catch(() => {}) : Promise.resolve();
