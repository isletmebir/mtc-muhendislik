// Klima, VRF ve ısı pompası modelleri. 1 birim = 100 mm ölçüsüyle kurulur, sonra incelemede
// hepsi benzer büyüklükte görünsün diye finish() içinde ölçeklenir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MM, white, chassis, gap, bezel, plastic, brass, metal, poly, rect, mesh, slab, tex, face, digits, text, line, box, icon, logo, fitting, put } from './models.js';

const std = (color, roughness = 0.6, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });
const dark = std(0x0d0f12, 0.7, { envMapIntensity: 0.4 }), black = std(0x1a1c20, 0.5), hub = std(0x34383d, 0.5);
const cream = std(0xe6e2da, 0.55), silver = std(0xdde0e3, 0.36, { metalness: 0.3 }), anthracite = std(0x3a3f45, 0.6);
const zinc = std(0xb4bbc1, 0.42, { metalness: 0.6, envMapIntensity: 1.1 }), steel = metal(0xc4c9ce, 0.4), gold = std(0xb98a3c, 0.6, { metalness: 0.3 });
const shade = std(0xd5d8db, 0.6), ceil = std(0xf4f5f6, 0.55, { emissive: 0xffffff, emissiveIntensity: 0.24 }), wire = std(0xeceef0, 0.5), key = std(0xfafbfb, 0.4);
const BLUE = '#0a6fc2', INK = '#17191d', FONT = 'Archivo, Arial, sans-serif';

/* ---- ortak parçalar ---- */
const cube = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const flat = (m) => { m.castShadow = false; return m; };
function decal(w, h, draw, px = 6) { // yüzeye yapışan baskı
  return flat(mesh(new THREE.PlaneGeometry(w * MM, h * MM), new THREE.MeshStandardMaterial({ map: tex(w, h, draw, px), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })));
}
// çok parçalı ızgaraları tek geometride toplar; parts: [geometri, x, y, z, rz]
function merged(parts, m) {
  return mesh(mergeGeometries(parts.map(([g, x = 0, y = 0, z = 0, rz = 0]) => { const c = g.index ? g.toNonIndexed() : g; return c.rotateZ(rz).translate(x, y, z); })), m);
}
const bars = (n, w, h, d, step, m, vertical) => merged(Array.from({ length: n }, (_, i) => { const o = (i - (n - 1) / 2) * step; return [vertical ? new THREE.BoxGeometry(h, w, d) : new THREE.BoxGeometry(w, h, d), vertical ? o : 0, vertical ? 0 : o]; }), m);
function dd(x, cx, cy, s, color) { // DemirDöküm amblemi, s: yükseklik
  x.save(); x.translate(cx, cy); x.scale(s / 100, s / 100); x.translate(-63.5, -50); x.fillStyle = color;
  const D = (a, b, r) => { x.moveTo(b, 50 - r); x.lineTo(a, 50 - r); x.arc(a, 50, r, -Math.PI / 2, Math.PI / 2); x.lineTo(b, 50 + r); x.closePath(); };
  const p = new OffscreenCanvas(127, 100), q = p.getContext('2d'), keep = x; x = q; x.fillStyle = color;
  x.beginPath(); D(77, 45, 50); D(77, 45, 30); x.fill('evenodd');
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); D(35, -5, 54); x.fill();
  x.globalCompositeOperation = 'source-over'; x.beginPath(); D(35, 0, 50); D(35, 22, 30); x.fill('evenodd');
  keep.drawImage(p, 0, 0); keep.restore();
}
const nameRow = (x, cx, cy, h, blue = BLUE, ink = INK) => { // yatay amblem + yazı
  x.save(); x.font = `700 ${h * 0.95}px ${FONT}`; const tw = x.measureText('DemirDöküm').width, w = h * 1.27 + h * 0.2 + tw;
  dd(x, cx - w / 2 + h * 0.635, cy, h, blue); x.fillStyle = ink; x.textAlign = 'left'; x.fillText('DemirDöküm', cx - w / 2 + h * 1.47, cy + h * 0.04); x.restore();
};
const row = (h, blue, ink) => decal(h * 8, h * 1.5, (x) => nameRow(x, 0, 0, h, blue, ink), Math.min(20, 220 / h));
const stamp = (w, color) => { const m = logo(w); m.material.color.set(color); return m; };
const bigLogo = (w, ink = INK) => decal(w * 1.1, w * 1.12, (x) => { dd(x, 0, -w * 0.12, w * 0.78, BLUE); text(x, 'DemirDöküm', 0, w * 0.41, w * 0.17, ink, 700); }, 5);
const dvs = (w, sub) => decal(w * 1.3, w * 0.6, (x) => {
  x.save(); x.transform(1, 0, -0.12, 1, 0, 0); x.font = `800 ${w * 0.4}px ${FONT}`; x.textAlign = 'left';
  const a = x.measureText('D').width, b = x.measureText('VS').width; let o = -w * 0.5;
  x.fillStyle = BLUE; x.fillText('D', o, -w * 0.04); x.fillStyle = INK; x.fillText('VS', o + a, -w * 0.04); x.fillStyle = BLUE; x.fillText('5', o + a + b, -w * 0.04); x.restore();
  text(x, sub, w * 0.2, w * 0.21, w * 0.1, INK, 600);
}, 4);
const screws = (pts, z) => merged(pts.map(([x, y]) => [new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12).rotateX(Math.PI / 2), x, y, z]), plastic);

// Pervane: açıklığın içinde görünen kanatlar
function blades(r, n, m) {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(0.18 * r, -0.12 * r); s.quadraticCurveTo(0.6 * r, -0.5 * r, 0.93 * r, -0.3 * r); s.quadraticCurveTo(1.02 * r, 0.15 * r, 0.75 * r, 0.52 * r); s.quadraticCurveTo(0.55 * r, 0.12 * r, 0.18 * r, 0.14 * r);
  for (let i = 0; i < n; i++) { const b = new THREE.Group(), o = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 12 }), m); o.rotation.x = 0.3; b.add(o); b.rotation.z = (i * 2 * Math.PI) / n; g.add(b); }
  const c = mesh(new THREE.CylinderGeometry(r * 0.24, r * 0.24, 0.3, 32), m); c.rotation.x = Math.PI / 2; g.add(c);
  return g;
}
const ring = (r, t = 0.022) => new THREE.TorusGeometry(r, t, 5, 72);
function grille(r, kind) {
  const g = new THREE.Group(), p = [];
  if (kind === 'black') {
    for (let k = 0.24; k < 1; k += 0.052) p.push([ring(r * k, 0.02)]);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.push([new THREE.BoxGeometry(r * 0.8, 0.045, 0.05), Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, 0, a]); }
    g.add(merged(p, black));
    const c = mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.08, 40), hub); c.rotation.x = Math.PI / 2; g.add(c);
  } else if (kind === 'bars') {
    const n = Math.round((2 * r) / 0.17);
    for (let i = 1; i < n; i++) { const y = -r + (i * 2 * r) / n; p.push([new THREE.BoxGeometry(2 * Math.sqrt(r * r - y * y), 0.03, 0.03), 0, y]); }
    for (let i = -3; i <= 3; i++) { const x = i * r * 0.27; p.push([new THREE.BoxGeometry(0.04, 2 * Math.sqrt(r * r - x * x), 0.04), x, 0, -0.02]); }
    p.push([ring(r, 0.04)]); g.add(merged(p, wire));
  } else {
    for (let k = 0.3; k <= 1; k += 0.1) p.push([ring(r * k, 0.02)]);
    for (let i = 0; i < 30; i++) {
      const a = (i * Math.PI) / 15, at = (k, b) => new THREE.Vector3(Math.cos(a + b) * r * k, Math.sin(a + b) * r * k, 0);
      p.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([at(0.2, 0), at(0.5, 0.18), at(0.78, 0.42), at(1, 0.68)]), 14, 0.022, 5)]);
    }
    g.add(merged(p, wire));
    const c = mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.09, 40), wire); c.rotation.x = Math.PI / 2; g.add(c);
  }
  return g;
}
// Fanlı dış ünite. fans: [x, y, r] ön yüzde; split: servis kapağı çizgisi
function outdoor(w, h, d, { fans, kind = 'black', split, mat = white, frame, seams = [] }) {
  const g = new THREE.Group(), z = d / 2, s = rect(w, h, 0.12);
  for (const [x, y, r] of fans) { const c = new THREE.Path(); c.absarc(x, y - h / 2, r, 0, 2 * Math.PI, true); s.holes.push(c); }
  put(g, slab(s, 0.92, mat, 0.04, 40), 0, h / 2, z - 0.92);
  put(g, slab(rect(w, h, 0.12), d - 0.9, mat, 0.03), 0, h / 2, -z);
  g.add(cube(w - 0.06, h - 0.06, 0.5, black, 0, h / 2, z - 0.76)); // fan yuvasının dibi
  g.add(cube(w + 0.08, 0.16, d + 0.08, mat, 0, h + 0.02, 0));
  for (const [x, y, r] of fans) {
    put(g, grille(r - 0.01, kind), x, y, z - 0.04);
    if (kind !== 'black') put(g, blades(r * 0.94, 3, std(0x8b9197, 0.6)), x, y, z - 0.36);
    if (frame) { const q = r + frame, o = rect(2 * q, 2 * q, 0.35), i = new THREE.Path(rect(2 * q - 0.05, 2 * q - 0.05, 0.33).getPoints(8)); o.holes.push(i); put(g, flat(mesh(new THREE.ShapeGeometry(o, 8), gap)), x, y, z + 0.004); }
  }
  if (split) g.add(flat(cube(0.025, h - 0.1, 0.02, gap, split, h / 2, z)));
  for (const y of seams) g.add(flat(cube(w - 0.1, 0.025, 0.02, gap, 0, y, z)));
  // arka yüzdeki eşanjör
  g.add(flat(cube(w * 0.82, h * 0.86, 0.05, anthracite, -w * 0.05, h / 2, -z)));
  put(g, bars(Math.round(h * 2.4), w * 0.82, 0.03, 0.05, 0.86 / 2.4, mat), -w * 0.05, h / 2, -z - 0.04);
  for (const x of [-w * 0.32, w * 0.32]) for (const k of [-1, 1]) g.add(cube(0.85, 0.09, 0.5, steel, x, -0.14, k * (z - 0.1)), cube(0.6, 0.14, 0.3, steel, x, -0.05, k * (z - 0.25)));
  g.add(screws([[-w * 0.42, h - 0.2], [0, h - 0.2], [w * 0.42, h - 0.2], [-w * 0.42, 0.18], [w * 0.42, 0.18]], z + 0.005));
  return g;
}
const valve = (g, w, h) => { put(g, slab(rect(1.5, h * 0.34, 0.2), 0.28, white, 0.06), w / 2, h * 0.24, -0.3).rotation.y = Math.PI / 2; g.add(cube(0.16, 0.7, 0.9, white, w / 2 + 0.05, h * 0.72, -0.2)); };

// Kesiti x ekseni boyunca uzatır; pts: [z, y]
function along(pts, w, m, bevel = 0.05) {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bevel, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 4 });
  g.translate(0, 0, -(w - 2 * bevel) / 2); g.rotateY(Math.PI / 2);
  return mesh(g, m);
}
const curve = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = 1 - t; return [k * k * a[0] + 2 * k * t * c[0] + t * t * b[0], k * k * a[1] + 2 * k * t * c[1] + t * t * b[1]]; });
// Duvar tipi iç ünite: ön yüz düz, alt kısım kanatçığa doğru kıvrılır
function wall(w, h, d, { mat = white, low = 0.3, trim } = {}) {
  const g = new THREE.Group(), a = [d * 0.42, 0], c = [d * 0.94, h * 0.02], b = [d, h * low], arc = curve(a, c, b);
  g.add(along([[0, 0.08], ...arc, [d, h * 0.86], ...curve([d, h * 0.86], [d * 0.99, h * 0.99], [d * 0.8, h], 8), [0, h]], w, mat, 0.09));
  const band = (i, j, off, t) => { // yaya paralel ince plaka
    const n = arc.slice(i, j).map(([z, y], k, l) => { const p = l[Math.max(0, k - 1)], q = l[Math.min(l.length - 1, k + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [z, y, (q[1] - p[1]) / L, -(q[0] - p[0]) / L]; });
    return [...n.map(([z, y, u, v]) => [z + u * off, y + v * off]), ...n.reverse().map(([z, y, u, v]) => [z + u * (off + t), y + v * (off + t)])];
  };
  g.add(flat(along(band(1, 14, -0.02, 0.035), w * 0.9, gap, 0.005)), along(band(2, 13, 0.0, 0.05), w * 0.885, mat, 0.015));
  g.add(flat(cube(w - 0.12, trim ? 0.09 : 0.022, 0.03, trim || gap, 0, h * low + 0.06, d - 0.008)));
  put(g, bars(8, d * 0.6, 0.05, 0.03, w * 0.105, gap, true), 0, h + 0.002, d * 0.45).rotation.x = -Math.PI / 2; // üst emiş ızgarası
  return g;
}
function salon(w, h, d, mat, top) { // salon tipi gövde
  const g = new THREE.Group();
  put(g, slab(rect(w - 0.12, h - 0.3, 0.12), d * 0.72, white, 0.05), 0, h / 2 + 0.1, -d / 2);
  put(g, slab(rect(w, h - 0.4, 0.14), d * 0.28 - 0.02, mat, 0.06), 0, h / 2 + 0.18, d * 0.22);
  g.add(slabY(rect(w + 0.1, d + 0.1, 0.25), 0.36, mat));
  g.add(flat(cube(w * 0.8, 0.05, 0.03, gap, 0, 0.52, d / 2 - 0.02)), flat(cube(w * 0.8, 0.02, 0.02, gap, 0, h * 0.57, d / 2 - 0.018)));
  g.add(flat(cube(0.02, h * 0.95 - 0.6, 0.02, gap, -w * 0.41, h * 0.5 + 0.1, d / 2 - 0.018)), flat(cube(0.02, h * 0.95 - 0.6, 0.02, gap, w * 0.41, h * 0.5 + 0.1, d / 2 - 0.018)));
  g.add(cube(w * 0.8, top, 0.03, dark, 0, h - 0.35 - top / 2, d / 2 - 0.022));
  for (const s of [-1, 1]) put(g, bars(26, d * 0.3, 0.07, 0.03, 0.19, gap), s * (w / 2 - 0.055), h * 0.3, -d * 0.1).rotation.y = Math.PI / 2;
  return g;
}
function slabY(shape, t, m) { const g = new THREE.Group(), o = slab(shape, t, m); o.rotation.x = -Math.PI / 2; g.add(o); return g; }

// Tavan tipi: panel çizimi +z yüzünde kurulur, sonra aşağı bakacak şekilde çevrilir
const down = (g, p) => { const o = new THREE.Group(); o.add(p); o.rotation.x = Math.PI / 2; g.add(o); return p; };
const slot = (p, x, y, w, h, z, rz = 0) => { const s = new THREE.Group(); s.add(flat(mesh(new THREE.ShapeGeometry(rect(w, h, Math.min(w, h) * 0.3)), dark)), cube(w * 0.96, h * 0.42, 0.05, ceil, 0, -h * 0.12, 0.02)); s.position.set(x, y, z); s.rotation.z = rz; p.add(s); };
function hangers(g, w, y, d) { for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cube(0.35, 0.06, 0.3, steel, x * (w / 2 + 0.15), y, z * d * 0.3), cube(0.05, 0.4, 0.3, steel, x * (w / 2 + 0.01), y - 0.1, z * d * 0.3)); }
function stubs(g, x, y, z) { // bakır boru ağızları
  for (const [dy, r] of [[0, 0.13], [0.38, 0.08]]) { const a = mesh(new THREE.CylinderGeometry(r, r, 0.55, 24), brass, x, y + dy, z), b = mesh(new THREE.CylinderGeometry(r * 1.5, r * 1.5, 0.2, 6), brass, x + Math.sign(x) * 0.12, y + dy, z); a.rotation.z = b.rotation.z = Math.PI / 2; g.add(a, b); }
}
function cassette4(bw, bh, pw, t, bodyMat, grid, notch) {
  const g = new THREE.Group(), c = notch ? bw * 0.18 : 0.5, H = bw / 2;
  const oct = poly([[-H + c, -H], [H - c, -H], [H, -H + c], [H, H - c], [H - c, H], [-H + c, H], [-H, H - c], [-H, -H + c]], 0.04);
  const b = slabY(oct, bh, bodyMat); b.position.y = t; g.add(b);
  g.add(cube(bw * 0.3, bh * 0.5, 0.05, bodyMat, 0, t + bh * 0.5, H + 0.02)); hangers(g, bw, t + bh * 0.55, bw); stubs(g, H * 0.98 , t + bh * 0.35, -bw * 0.2);
  const p = new THREE.Group(), z = 0; p.add(slab(rect(pw, pw, pw * 0.07), t, ceil, 0.12)); p.children[0].position.z = -t;
  const L = pw * 0.56, o = pw * 0.39, th = pw * 0.052;
  slot(p, 0, o, L, th, z + 0.004); slot(p, 0, -o, L, th, z + 0.004, Math.PI); slot(p, o, 0, L, th, z + 0.004, -Math.PI / 2); slot(p, -o, 0, L, th, z + 0.004, Math.PI / 2);
  const q = pw * 0.64; put(p, slab(rect(q, q, pw * 0.05), 0.1, ceil, 0.03), 0, 0, z - 0.04);
  p.add(flat(mesh(new THREE.ShapeGeometry(rect(q * 0.86, q * 0.86, 0.35)), grid ? dark : shade, 0, 0, z + 0.063)));
  put(p, bars(Math.round(q * 6.5), q * 0.84, 0.045, 0.04, 0.84 / 6.5 * 0.99, ceil, true), 0, 0, z + 0.08);
  put(p, bars(grid ? 4 : 2, q * 0.84, 0.06, 0.05, q * 0.22, ceil), 0, 0, z + 0.085);
  put(p, row(pw * 3), 0, -q * 0.465, z + 0.066);
  down(g, p);
  return g;
}
function cassetteLong(bw, bh, bd, pw, pd, t, two) {
  const g = new THREE.Group();
  const b = slabY(rect(bw, bd, 0.05), bh, anthracite); b.position.y = t; g.add(b); hangers(g, bw, t + bh * 0.6, bd); stubs(g, bw / 2 + 0.1, t + bh * 0.3, -bd * 0.2);
  const p = new THREE.Group(); p.add(slab(rect(pw, pd, 0.14), t, ceil, Math.min(0.1, t * 0.3))); p.children[0].position.z = -t;
  if (two) {
    slot(p, 0, pd * 0.4, bw * 0.97, pd * 0.075, 0.004); slot(p, 0, -pd * 0.4, bw * 0.97, pd * 0.075, 0.004, Math.PI);
    p.add(flat(mesh(new THREE.ShapeGeometry(rect(bw * 0.97, pd * 0.58, 0.08)), shade, 0, 0, 0.004)));
    put(p, bars(Math.round(pd * 0.56 / 0.12), bw * 0.96, 0.05, 0.04, 0.12, ceil), 0, 0, 0.02); put(p, bars(8, pd * 0.58, 0.05, 0.05, bw * 0.135, ceil, true), 0, 0, 0.025);
    put(p, row(26), bw * 0.5 + 0.02, -pd * 0.2, 0.006).rotation.z = Math.PI / 2;
  } else {
    slot(p, 0, pd * 0.27, bw * 0.86, pd * 0.14, 0.004);
    p.add(flat(mesh(new THREE.ShapeGeometry(rect(bw * 0.95, pd * 0.4, 0.06)), shade, 0, -pd * 0.23, 0.004)));
    put(p, bars(Math.round(pd * 0.38 / 0.13), bw * 0.94, 0.07, 0.03, 0.13, ceil), 0, -pd * 0.23, 0.014);
    put(p, row(34), 0, pd * 0.07, 0.008);
  }
  down(g, p);
  return g;
}
// Kanal tipi galvaniz gövde; open: ön yüzdeki ağızlar [x, y, w, h], drum: salyangoz fan görünür
function duct(w, h, d, { open, drum, mat = zinc, eBox }) {
  const g = new THREE.Group(), z = d / 2, s = rect(w, h, 0.02);
  for (const [x, y, a, b] of open) s.holes.push(new THREE.Path([[-a / 2, -b / 2], [-a / 2, b / 2], [a / 2, b / 2], [a / 2, -b / 2]].map(([i, j]) => new THREE.Vector2(x + i, y + j))));
  put(g, slab(s, 0.98, mat, 0.012), 0, h / 2, z - 0.98); put(g, slab(rect(w, h, 0.02), d - 0.97, mat, 0.012), 0, h / 2, -z);
  g.add(cube(w - 0.04, h - 0.04, 0.32, dark, 0, h / 2, z - 0.86));
  for (const [x, y, a, b] of open) {
    for (const k of [-1, 1]) g.add(cube(a + 0.24, 0.12, 0.14, mat, x, h / 2 + y + k * (b / 2 + 0.06), z + 0.05), cube(0.12, b, 0.14, mat, x + k * (a / 2 + 0.06), h / 2 + y, z + 0.05));
    if (drum) { const r = b * 0.46, n = 26, o = merged([...Array.from({ length: n }, (_, i) => { const t = (i * 2 * Math.PI) / n; return [new THREE.BoxGeometry(a * 0.94, 0.03, 0.1).rotateX(-t).translate(0, Math.sin(t) * r, Math.cos(t) * r)]; }), ...[-0.47, 0, 0.47].map((k) => [new THREE.TorusGeometry(r, 0.035, 6, 40).rotateY(Math.PI / 2).translate(k * a, 0, 0)])], steel); put(g, o, x, h / 2 + y, z - 0.45 - r * 0.2); }
    else put(g, bars(Math.max(4, Math.round(b / 0.24)), a * 0.98, 0.025, 0.4, 0.24, steel), x, h / 2 + y, z - 0.35);
  }
  for (const y of [0.02, h - 0.02]) g.add(cube(w + 0.16, 0.05, d + 0.1, mat, 0, y, 0));
  put(g, bars(3, w * 0.9, 0.05, 0.03, d * 0.28, mat), 0, h + 0.04, 0).rotation.x = -Math.PI / 2;
  hangers(g, w + 0.1, h * 0.92, d);
  const n = Math.round(w / 1.6); g.add(screws(Array.from({ length: n + 1 }, (_, i) => [-w / 2 + 0.2 + (i * (w - 0.4)) / n, h - 0.13]), z + 0.01));
  stubs(g, w / 2 + 0.15, h * 0.3, -d * 0.1);
  if (eBox) eBox(g, z);
  return g;
}

/* ---- ürünler ---- */
const cable = (pts, m = std(0xf0f1f2, 0.7)) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.2), 60, 0.13, 14), m);
function pair(inG, outG, iw, ow, oh, gapY, od) { // iç ünite üstte, dış ünite altta; bakır hat ikisini bağlar
  const g = new THREE.Group(); put(g, outG, 0, 0, 0); put(g, inG, 0, oh + gapY, -od / 2);
  g.add(cable([[iw / 2 - 0.5, oh + gapY + 0.35, -od / 2 + 0.25], [ow / 2 + 0.75, oh + gapY - 0.1, -od / 2 + 0.2], [ow / 2 + 0.85, oh * 0.6, -od / 2 + 0.3], [ow / 2 + 0.7, oh * 0.24, -0.3], [ow / 2 + 0.2, oh * 0.24, -0.3]]));
  return g;
}
const a7 = () => {
  const i = wall(8.35, 2.75, 2, { low: 0.2 }); put(i, stamp(36, 0x5a5d61), 0, 0.98, 2.004);
  const o = outdoor(7.32, 5.55, 3.3, { fans: [[-1.1, 2.75, 2.15]], split: 1.6, frame: 0.16 }); put(o, stamp(62, 0x3a3c40), 2.6, 2.9, 1.656); valve(o, 7.32, 5.55);
  return pair(i, o, 8.35, 7.32, 5.55, 1.3, 3.3);
};
const kion = () => {
  const i = wall(8.37, 3.08, 1.89, { low: 0.3, trim: silver }); put(i, stamp(38, 0x4a5a70), 0, 1.42, 1.894);
  put(i, decal(800, 130, (x) => { x.strokeStyle = 'rgba(120,125,140,.13)'; x.lineWidth = 2; for (let k = -480; k < 480; k += 9) { x.beginPath(); x.moveTo(k, 65); x.lineTo(k + 90, -65); x.stroke(); } }, 2.4), 0, 1.98, 1.892);
  const o = outdoor(7.17, 4.83, 2.3, { fans: [[-1, 2.42, 2.08]], kind: 'swirl', split: 1.45 }); put(o, bigLogo(135), 2.5, 3.6, 1.156); valve(o, 7.17, 4.83);
  return pair(i, o, 8.37, 7.17, 4.83, 1.3, 2.3);
};
const a420 = () => {
  const g = new THREE.Group(), i = salon(5.87, 18.82, 3.94, white, 3.05), z = 1.97;
  put(i, bars(6, 4.62, 0.34, 0.09, 0.5, white), 0, 16.95, z + 0.02); i.add(cube(0.05, 2.9, 0.06, shade, 0, 16.95, z + 0.05)); put(i, stamp(44, 0x5a5d61), 0, 14.9, z);
  put(i, decal(120, 70, (x) => { digits(x, '24', 0, 8, 28, '#c4cace'); }, 6), 0, 13.4, z);
  const o = outdoor(9.44, 8.2, 5.3, { fans: [[-1.25, 4.1, 3]], kind: 'bars', split: 2.5, frame: 0.25 }); put(o, stamp(110, 0x33363a), 3.6, 6.5, 2.656); valve(o, 9.44, 8.2);
  put(g, i, -5, 0.19, 0); put(g, o, 4, 0.19, -0.4);
  g.add(cable([[-2.3, 1, -1.2], [-1.4, 0.35, -1.9], [0, 0.3, -3.6], [6, 0.35, -3.6], [9.2, 0.9, -2.6], [9.3, 1.9, -0.9], [8.8, 2, -0.7]]));
  return g;
};
const plusMono = () => {
  const g = outdoor(11, 15.65, 4.5, { fans: [[-2, 11.75, 2.55], [-2, 3.95, 2.55]], split: 1.35, seams: [7.8] }), z = 2.256;
  for (const y of [11.75, 3.95]) { const c = mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.1, 48), hub, -2, y, z - 0.02); c.rotation.x = Math.PI / 2; g.add(c); }
  for (const s of [-1, 1]) g.add(flat(cube(0.02, 15.4, 0.02, gap, s * 5.15, 7.8, 2.25)));
  put(g, row(32), 3.3, 11.75, z); put(g, decal(200, 26, (x) => text(x, 'MaxiAir+ Mono', 0, 0, 19, '#3b3f45', 500), 5), 3.4, 0.75, z);
  return g;
};
const r32 = (w, h, d, big) => {
  const g = outdoor(w, h, d, { fans: [[-w * 0.13, h * 0.5, h * 0.37]], split: w * 0.235, frame: h * 0.045 }), z = d / 2 + 0.006;
  if (big) { put(g, bigLogo(170), w * 0.365, h * 0.72, z); put(g, decal(200, 34, (x) => text(x, 'MaxiAir R32', 0, 0, 27, INK, 500), 5), w * 0.365, h * 0.575, z); } else put(g, stamp(90, 0x3a3c40), w * 0.365, h * 0.5, z);
  valve(g, w, h);
  return g;
};
const mono = () => { const g = r32(10.4, 8.65, 4.1); put(g, bars(5, 9.6, 0.4, 0.07, 0.72, white), 0, 8.75, 0).rotation.x = -Math.PI / 2; return g; };
const split = () => {
  const g = new THREE.Group(), i = new THREE.Group(); put(g, r32(11.18, 8.65, 5.23, true), 2.6, 0.19, 0);
  put(i, slab(rect(4.2, 7.9, 0.05), 2.7, white, 0.04), 0, 0, 0); put(i, stamp(52, 0xa4a8ae), 0, 2.35, 2.704);
  put(i, slab(rect(1.2, 1.2, 0.08), 0.05, white, 0.015), 0, -2.4, 2.69);
  put(i, decal(112, 112, (x) => { box(x, 0, -20, 74, 46, 1, '#777c80', 1, '#a9aeac'); digits(x, '35', -20, -20, 16, '#24282b'); digits(x, '38', 20, -20, 16, '#24282b'); line(x, '#4a4f52', 0.8, [-5, -40], [-5, 0]); ['menu', 'plus', 'power', 'back', 'minus', 'ok'].forEach((k, n) => icon[k](x, -26 + (n % 3) * 26, 18 + Math.floor(n / 3) * 20, 9, '#33373b')); }, 7), 0, -2.4, 2.745);
  for (const [x, r] of [[-1.3, 0.13], [-0.45, 0.13], [0.45, 0.12], [1.3, 0.1]]) { const f = fitting(x, r, brass, brass, 0.6); f.position.set(0, -3.95, 1.3); i.add(f); }
  put(g, i, -6, 8.6, -2.4);
  return g;
};
const heatVrf = () => {
  const w = 9.3, h = 16.05, d = 7.65, g = new THREE.Group(), z = d / 2;
  g.add(cube(w - 0.5, h - 1.4, d - 0.5, dark, 0, h / 2 + 0.3, 0));
  for (const x of [-1, 1]) for (const k of [-1, 1]) g.add(cube(0.5, h - 0.1, 0.5, cream, x * (w / 2 - 0.25), h / 2, k * (z - 0.25)));
  const plate = (y, hh, t = 0.16) => put(g, slab(rect(w - 0.62, hh, 0.05), t, cream, 0.03), 0, y, z - 0.18);
  plate(h - 1.35, 2.35); plate(9.8, 7.36); plate(3.55, 5.0);
  const base = (rot, len, off) => { const s = rect(len, 1, 0.04), q = new THREE.Group(); for (const x of [-1, 1]) s.holes.push(new THREE.Path(rect(len * 0.2, 0.42, 0.12).getPoints(6).map((p) => p.clone().add(new THREE.Vector2(x * len * 0.25, -0.05))))); put(q, slab(s, 0.14, cream, 0.02), 0, 0.5, off); q.rotation.y = rot; g.add(q); };
  for (const [r, l, o] of [[0, w, z - 0.14], [Math.PI, w, z - 0.14], [Math.PI / 2, d, w / 2 - 0.14], [-Math.PI / 2, d, w / 2 - 0.14]]) base(r, l, o);
  // yan ve arka yüzde altın kaplama kanatçıklar ve koruyucu kafes
  const coil = (rot, len, off) => { const q = new THREE.Group(), H = h - 4; q.add(flat(cube(len - 1, H, 0.06, gold, 0, H / 2 + 1.2, off - 0.25))); put(q, bars(Math.round((len - 1) / 0.16), H, 0.03, 0.05, 0.16, std(0x7d5a22, 0.7), true), 0, H / 2 + 1.2, off - 0.2); put(q, bars(10, len - 0.6, 0.16, 0.12, H / 9, cream), 0, H / 2 + 1.2, off - 0.06); put(q, bars(4, H, 0.14, 0.12, (len - 0.8) / 3, cream, true), 0, H / 2 + 1.2, off - 0.06); put(q, slab(rect(len - 0.5, 2.4, 0.05), 0.12, cream, 0.03), 0, h - 1.4, off - 0.12); q.rotation.y = rot; g.add(q); };
  coil(-Math.PI / 2, d, w / 2); coil(Math.PI / 2, d, w / 2); coil(Math.PI, w, z);
  g.add(cube(w + 0.06, 0.2, d + 0.06, cream, 0, h - 0.1, 0));
  const top = new THREE.Group(), R = 3.1; put(top, mesh(new THREE.TorusGeometry(R, 0.22, 14, 80), cream), 0, 0, 0.2); top.add(flat(mesh(new THREE.CircleGeometry(R, 64), dark, 0, 0, 0.03))); put(top, blades(R * 0.94, 4, std(0x5b6167, 0.6)), 0, 0, 0.12).scale.z = 0.14; put(top, grille(R, 'swirl'), 0, 0, 0.34); top.rotation.x = -Math.PI / 2; top.position.y = h; g.add(top);
  put(g, dvs(290, 'heat pump'), 0.2, h - 1.35, z + 0.006);
  put(g, slab(rect(0.95, 0.95, 0.08), 0.05, cream, 0.015), 2.6, h * 0.73, z - 0.02);
  for (const x of [-2.9, 2.6]) put(g, slab(rect(0.8, 0.3, 0.05), 0.03, gap, 0.01), x, h * 0.46, z - 0.015);
  for (const x of [-2.7, 2.7]) { put(g, slab(rect(1.7, 1, 0.12), 0.05, cream, 0.015), x, 1.75, z - 0.01); g.add(screws([[x - 0.4, 1.8], [x, 1.8], [x + 0.4, 1.8]], z + 0.045)); }
  return g;
};
const sideFans = (w, h, d, kind, r, sub) => {
  const x = -w / 2 + r + 0.35, g = outdoor(w, h, d, { fans: [[x, h * 0.75, r], [x, h * 0.265, r]], kind, split: x + r + 0.3, frame: 0.2, mat: kind === 'bars' ? white : cream }), z = d / 2, px = (x + r + 0.3 + w / 2) / 2;
  put(g, slab(rect(w / 2 - x - r - 0.8, h - 0.9, 0.12), 0.06, cream, 0.02), px, h / 2, z - 0.02);
  put(g, dvs(170, sub), px, h - 1.35, z + 0.045); put(g, slab(rect(0.95, 0.26, 0.04), 0.03, gap, 0.01), px, h * 0.5, z + 0.035);
  g.add(cube(0.08, h * 0.12, 1, shade, w / 2 + 0.01, h * 0.5, 0.2));
  return g;
};
const wallVrf = () => {
  const g = wall(8.43, 2.75, 1.8, { low: 0.27 }), z = 1.804; put(g, row(23), 0, 1.45, z);
  put(g, slab(rect(1.85, 0.3, 0.05), 0.04, bezel, 0.015), 0, 0.95, z - 0.02);
  put(g, decal(180, 28, (x) => { digits(x, '26', 0, 0, 13, '#ff7a1a'); icon.power(x, 28, 0, 9, '#dfe5ea'); icon.clock(x, -28, 0, 10, '#dfe5ea'); icon.menu(x, -50, 0, 9, '#dfe5ea'); icon.ok(x, 50, 0, 9, '#dfe5ea'); }, 8), 0, 0.95, z + 0.024);
  return g;
};
const consoleUnit = () => {
  const w = 7, h = 6, d = 2.15, g = new THREE.Group(), z = d / 2;
  put(g, slab(rect(w, h, 0.25), d - 0.2, white, 0.1), 0, h / 2, -z); put(g, slab(rect(w - 0.7, h - 1.35, 0.1), 0.22, white, 0.06), -0.1, h / 2 - 0.22, z - 0.22);
  const f = z + 0.004;
  for (const [y, n, l] of [[h - 1.4, 4, w - 1.4], [0.95, 4, w - 1.5]]) { g.add(flat(cube(l, n * 0.13, 0.02, dark, -0.1, y, f))); put(g, bars(n + 1, l, 0.05, 0.05, 0.13, white), -0.1, y, f + 0.01); put(g, bars(7, n * 0.13, 0.05, 0.05, l / 6, white, true), -0.1, y, f + 0.01); }
  put(g, row(20), -2.35, h - 1.02, f); g.add(flat(cube(w - 0.75, 0.025, 0.02, gap, -0.1, 1.45, f)));
  const flap = put(g, slab(rect(w - 2, 0.75, 0.05), 0.08, white, 0.025), -0.45, h - 0.32, z - 0.15); flap.rotation.x = -0.75;
  const under = flat(cube(w - 1.9, 0.72, 0.05, gap, -0.45, h - 0.3, z - 0.2)); under.rotation.x = -0.75; g.add(under);
  put(g, slab(rect(0.42, 0.24, 0.03), 0.05, bezel, 0.015), 2.75, h - 0.42, z - 0.09);
  return g;
};
const floorCeil = () => {
  const w = 12.2, h = 7, d = 2.25, g = new THREE.Group();
  g.add(along([[0, 0], [d * 0.98, 0], [d, 0.3], [d, h * 0.72], ...curve([d, h * 0.72], [d * 0.98, h * 0.96], [d * 0.55, h]), [0, h]], w - 0.5, white, 0.05));
  for (const s of [-1, 1]) { const c = along([[0, -0.03], [d * 0.98, -0.03], [d + 0.05, 0.3], [d + 0.05, h * 0.72], ...curve([d + 0.05, h * 0.72], [d, h * 0.98], [d * 0.55, h + 0.05]), [0, h + 0.05]], 0.3, white, 0.08); c.position.x = s * (w / 2 - 0.15); g.add(c); }
  g.add(flat(cube(w - 0.7, h * 0.36, 0.02, dark, 0, h * 0.19 + 0.05, d)));
  put(g, bars(17, w - 0.75, 0.07, 0.07, 0.15, white), 0, h * 0.19 + 0.05, d + 0.03); put(g, bars(5, h * 0.37, 0.12, 0.09, (w - 0.85) / 4, white, true), 0, h * 0.19 + 0.05, d + 0.04);
  const v = new THREE.Group(); v.add(flat(cube(w - 1.9, 1.0, 0.04, gap)), cube(w - 2, 0.44, 0.09, white, 0, 0.24, 0.02), cube(w - 2, 0.44, 0.09, white, 0, -0.24, 0.02)); put(g, v, 0.35, h * 0.905, d * 0.9 + 0.06).rotation.x = -0.5;
  put(g, slab(rect(0.4, 0.75, 0.05), 0.05, bezel, 0.015), -w / 2 + 0.72, h * 0.905, d * 0.9 + 0.03).rotation.x = -0.5;
  put(g, row(36), -w / 2 + 2.1, h * 0.6, d + 0.004);
  return g;
};
const salonVrf = () => {
  const g = salon(5.8, 18.7, 4, silver, 2.9), z = 2; put(g, bars(5, 4.62, 0.54, 0.1, 0.57, silver), 0, 16.9, z + 0.02); put(g, row(28), 0, 14.65, z);
  put(g, slab(rect(2.1, 0.55, 0.05), 0.05, bezel, 0.015), 0, 14, z - 0.03); put(g, decal(200, 46, (x) => { digits(x, '26', -10, 0, 24, '#ffb02e'); for (const [k, a] of [['power', -78], ['clock', -50], ['menu', 34], ['ok', 66]]) icon[k](x, a, 0, 12, '#ffcf80'); }, 6), 0, 14, z + 0.026);
  return g;
};
const mediumDuct = () => { const g = duct(9, 2, 6.15, { open: [[-0.2, 0.17, 6.6, 0.95]] }); put(g, row(24), -3.4, 0.34, 3.09); const c = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 28), black, 4.6, 0.9, 1.6); c.rotation.z = Math.PI / 2; g.add(c); return g; };
const highDuct = () => { const g = duct(12.29, 2.9, 7.75, { open: [[-2.1, 0.1, 2.3, 1.7], [3, 0.1, 2.3, 1.7]], drum: true }); put(g, row(32), -4.7, 0.3, 3.89); g.add(cube(1.1, 2.3, 3.6, zinc, -6.7, 1.45, 1.4)); return g; };
const freshDuct = () => {
  const g = duct(14.63, 3, 7.56, { open: [[-4, 0, 2.7, 1.8], [0.2, 0, 2.7, 1.8]], drum: true, mat: std(0xe4e6e8, 0.5) }), z = 3.78;
  put(g, slab(rect(3, 2.5, 0.06), 0.7, white, 0.04), 5, 1.55, z - 0.02); const r = row(46); put(g, r, 7.33, 1.7, 2.1); r.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) g.add(cube(14.9, 0.14, 0.45, steel, 0, -0.05, s * (z + 0.05)));
  return g;
};
/* kumandalar */
function tablet(draw) {
  const g = new THREE.Group(); g.add(slab(rect(1.88, 1.3, 0.12), 0.1, silver, 0.03)); put(g, slab(rect(1.84, 1.26, 0.11), 0.08, key, 0.02), 0, 0, 0.05);
  const f = face(rect(1.55, 0.94, 0.005), 1.55, 0.94, tex(155, 94, (x) => {
    x.fillStyle = '#e3e4e5'; x.fillRect(-78, -47, 156, 94); x.fillStyle = '#ee8a13'; x.fillRect(57, -47, 21, 94); x.fillStyle = '#d2750a'; x.fillRect(57, -28, 21, 19);
    text(x, '08:30', 67.5, -37, 5.5, '#fff', 600); icon.power(x, 67.5, -20, 8, '#fff'); icon.menu(x, 67.5, -1, 8, '#fff'); icon.clock(x, 67.5, 17, 9, '#fff'); icon.ok(x, 67.5, 35, 9, '#fff'); draw(x);
  }, 9)); put(g, f, 0, -0.06, 0.133); put(g, row(5), 0, 0.525, 0.134);
  return g;
}
const house = (x, cx, cy, s) => { x.fillStyle = '#ee8a13'; x.beginPath(); x.moveTo(cx - s * 0.6, cy); x.lineTo(cx, cy - s * 0.55); x.lineTo(cx + s * 0.6, cy); x.lineTo(cx + s * 0.4, cy); x.lineTo(cx + s * 0.4, cy + s * 0.5); x.lineTo(cx - s * 0.4, cy + s * 0.5); x.lineTo(cx - s * 0.4, cy); x.fill(); x.fillStyle = '#fff'; x.fillRect(cx - s * 0.12, cy + s * 0.12, s * 0.24, s * 0.38); };
const tile = (x, cx, cy, s, t) => { box(x, cx, cy, s, s, s * 0.08, '#c5c8ca', 0.4, '#fbfbfb'); x.fillStyle = '#ee8a13'; x.fillRect(cx - s / 2, cy + s * 0.26, s, s * 0.24); text(x, t, cx, cy + s * 0.39, s * 0.19, '#fff', 600); house(x, cx, cy - s * 0.12, s * 0.42); };
const pill = (x, cy) => { box(x, -10, cy, 26, 8, 4, '#a9adb0', 0.5, '#f4f5f5'); box(x, -16.5, cy, 13, 8, 4, null, 0, '#cfd3d5'); icon.power(x, -16.5, cy, 4.5, '#ee8a13'); };
const zone = () => tablet((x) => { ['24°', '25°', '23°', '24°', '22°', '27°'].forEach((t, i) => tile(x, -43 + (i % 3) * 33, -20 + Math.floor(i / 3) * 31, 22, t)); pill(x, 37); });
const central = () => tablet((x) => { for (let i = 0; i < 18; i++) tile(x, -66 + (i % 6) * 22.4, -28 + Math.floor(i / 6) * 22, 15, '25°'); pill(x, 37); });
const remote = () => {
  const g = new THREE.Group(), s = poly([[-0.22, -0.72], [0.22, -0.72], [0.25, 0.72], [-0.25, 0.72]], 0.07); g.add(slab(s, 0.2, white, 0.05));
  const f = decal(46, 140, (x) => {
    nameRow(x, 0, -61, 3.4); box(x, 0, -36, 31, 38, 1.5, '#6d7468', 0.5, '#b9c1a9'); digits(x, '26', 1, -36, 13, '#20251f'); text(x, '°C', 12, -38, 4, '#20251f', 600); text(x, 'FAN AUTO', 2, -51, 3, '#20251f', 600);
    for (let i = 0; i < 5; i++) line(x, '#20251f', 1.4, [-5 + i * 2.4, -46], [-5 + i * 2.4, -47 - i * 0.5]); icon.clock(x, -11.5, -48, 4, '#20251f'); icon.flame(x, -11.5, -40, 4, '#20251f'); icon.menu(x, -11.5, -32, 4, '#20251f'); text(x, '08:30', 0, -21, 4.4, '#20251f', 600);
  }, 16); put(g, f, 0, 0, 0.203);
  const b = (x, y, w, h, t, m = key, sz = 3.2) => { put(g, slab(rect(w * MM, h * MM, Math.min(w, h) * MM * 0.42), 0.035, m, 0.01), x * MM, y * MM, 0.19); put(g, decal(w, h, (c) => text(c, t, 0, 0, sz, '#25282c', 600), 16), x * MM, y * MM, 0.2275); };
  b(0, 7, 29, 7, 'ON/OFF', key, 4); b(0, -13.5, 12, 12, 'MODE'); b(0, -3.3, 14, 5, '▲'); b(0, -23.7, 14, 5, '▼'); b(-12, -13.5, 7, 14, 'T', key, 4); b(12, -13.5, 7, 14, 'F', key, 4);
  b(-9, -33, 14, 5.5, 'SWING', std(0xf0cf72, 0.4), 2.8); b(9, -33, 14, 5.5, 'SWING', std(0xef7a58, 0.4), 2.8); b(-9, -41.5, 13, 5, 'I FEEL', key, 2.7); b(9, -41.5, 13, 5, 'TIMER', key, 2.7);
  ['AIR', 'TEMP', 'CLOCK', 'LIGHT', 'X-FAN', 'SLEEP'].forEach((t, i) => b(-12 + (i % 3) * 12, -50 - Math.floor(i / 3) * 8, 10, 5, t, i === 3 ? std(0xc3dc6c, 0.4) : key, 2.3));
  return g;
};
const lcd = (x, w, h, y, bg, fg) => { // kablolu kumandaların ekranı
  box(x, 0, y, w, h, 2, '#222', 0.6, bg); digits(x, '26', -4, y, h * 0.3, fg); text(x, '°C', 8, y - h * 0.1, 4.6, fg, 600); text(x, '08:30', 27, y, 6.5, fg, 600); text(x, 'AUTO', -28, y - h * 0.09, 3.6, fg, 600);
  for (let i = 0; i < 6; i++) line(x, fg, 1.2, [-34 + i * 2.4, y + h * 0.1], [-34 + i * 2.4, y + h * 0.08 - i * 0.5]);
  const k = ['power', 'flame', 'clock', 'menu', 'ok', 'rad', 'back']; for (const s of [-1, 1]) k.forEach((n, i) => { const cx = (i - 3) * (w / 7.6), cy = y + s * h * 0.35; box(x, cx, cy, 8, 8, 1.2, fg, 0.4); icon[n](x, cx, cy, 5, fg); });
};
const wired = () => {
  const g = new THREE.Group(); g.add(slab(rect(1.2, 1.2, 0.07), 0.14, white, 0.03));
  put(g, decal(118, 118, (x) => {
    nameRow(x, 0, -52, 5); lcd(x, 94, 43, -24, '#0a0d14', '#bcd6ff'); x.fillStyle = '#33373b'; for (let i = 0; i < 25; i++) { x.beginPath(); x.arc(27 + (i % 5) * 1.4, 3 + Math.floor(i / 5) * 1.4, 0.45, 0, 7); x.fill(); }
    [['ENTER', -41, 21], ['SLEEP', -16, 21], ['FAN', 16, 21], ['MODE', 41, 21], ['FUNCTION', -41, 47], ['TIMER', -16, 47], ['SWING', 16, 47], ['ON/OFF', 41, 47]].forEach(([t, a, b]) => text(x, t, a, b, 4.4, '#33373b'));
    for (const [a, k] of [[-28.5, 1], [28.5, -1]]) { line(x, '#33373b', 0.4, [a, 18], [a, 24]); line(x, '#33373b', 0.4, [a, 44], [a, 50]); line(x, '#33373b', 0.4, [a - 20, 34], [a - 7, 34]); line(x, '#33373b', 0.4, [a + 7, 34], [a + 20, 34]); line(x, '#33373b', 1.2, [a - 3, 34 - k * 1.6], [a, 34 + k * 1.6], [a + 3, 34 - k * 1.6]); }
  }, 10), 0, 0, 0.143);
  return g;
};
const hotel = () => {
  const g = new THREE.Group(); g.add(slab(rect(1.2, 1.2, 0.07), 0.11, silver, 0.025)); put(g, slab(poly([[-0.6, -0.24], [0.6, -0.24], [0.6, 0.6], [-0.6, 0.6]], 0.05), 0.05, bezel, 0.015), 0, 0, 0.075);
  put(g, decal(116, 82, (x) => { nameRow(x, 0, -34, 4.4, '#9aa0a6', '#b9bec3'); lcd(x, 86, 42, -5, '#c4d6f2', '#1b2c55'); ['SWING', 'FAN', '▼', '▲', 'MODE'].forEach((t, i) => text(x, t, -42 + i * 21, 32, 4.4, '#a4aab0')); }, 10), 0, 0.18, 0.128);
  for (let i = 0; i < 5; i++) put(g, slab(rect(0.205, 0.055, 0.015), 0.045, steel, 0.012), -0.42 + i * 0.21, -0.265, 0.1);
  const p = mesh(new THREE.CylinderGeometry(0.1, 0.105, 0.03, 48), silver, 0, -0.43, 0.12); p.rotation.x = Math.PI / 2; g.add(p); put(g, decal(20, 20, (x) => icon.power(x, 0, 0, 7, '#2a2d31'), 16), 0, -0.43, 0.137);
  return g;
};

// Ayak izini ortalar, tabanı y=0'a alır ve en uzun kenarı S birime getirir
function finish(build, info) {
  const S = info.size || 8;
  return () => {
    const g = new THREE.Group(), m = build(), b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = S / Math.max(s.x, s.y, s.z);
    m.position.set(-c.x, -b.min.y, -c.z); const q = new THREE.Group(); q.add(m); q.scale.setScalar(k); g.add(q);
    Object.assign(info, { w: s.x * k, h: s.y * k, d: s.z * k }); info.focus = (info.at ?? 0.6) * info.h;
    return g;
  };
}
const under = { pitch: -0.55, yaw: -0.55, near: -1.0, at: 0 };
const P = (id, build, view = {}) => { const o = { id, ...view }; o.make = finish(build, o); return o; };
export const CLIMATE = [
  P('a7', a7, { at: 0.8 }), P('kion', kion, { at: 0.8 }), P('a420fi', a420, { at: 0.75, size: 9 }),
  P('maxiair-plus-mono', plusMono, { at: 0.74 }), P('maxiair-r32-monoblok', mono), P('maxiair-r32-split', split, { at: 0.5, size: 8.5 }),
  P('heat-pump-vrf', heatVrf, { at: 0.8, yaw: 0.6, pitch: 0.16 }), P('mini-vrf', () => sideFans(9, 13.45, 3.4, 'bars', 2.55, 'mini'), { at: 0.75 }), P('slim-vrf', () => sideFans(9.4, 14.3, 3.2, 'swirl', 2.75, 'compact'), { at: 0.75 }),
  P('duvar-tipi', wallVrf, { at: 0.4 }), P('kaset-compact', () => cassette4(5.96, 2.4, 6.7, 0.5, zinc, false, true), { ...under, size: 7 }), P('kaset-slim', () => cassette4(8.4, 2.4, 9.5, 0.65, anthracite, true, false), { ...under, size: 7 }),
  P('iki-yon-kaset', () => cassetteLong(12, 3.4, 5.2, 14.43, 6.3, 0.33, true), under), P('tek-yon-kaset', () => cassetteLong(9.87, 1.78, 3.85, 12, 4.6, 0.55, false), under),
  P('konsol-tipi', consoleUnit, { size: 7 }), P('yer-tavan-tipi', floorCeil), P('salon-tipi', salonVrf, { at: 0.8 }),
  P('orta-basinc-kanal', mediumDuct, { pitch: 0.3, at: 0.5 }), P('yuksek-basinc-kanal', highDuct, { pitch: 0.3, at: 0.5 }), P('taze-hava', freshDuct, { pitch: 0.3, at: 0.5 }),
  P('standart-kumanda', wired, { size: 6.5, at: 0.6 }), P('otel-kumanda', hotel, { size: 6.5, at: 0.6 }), P('uzaktan-kumanda', remote, { at: 0.7 }), P('zon-kontroloru', zone, { size: 7, at: 0.5 }), P('merkezi-kumanda', central, { size: 7, at: 0.5 }),
];
