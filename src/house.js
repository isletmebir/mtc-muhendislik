// Tesisat bölümündeki ev maketi. Tek seferlik render edilir (npm run render), sitede görsel olarak kullanılır.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MODELS, fontsReady } from './models.js';

const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, ...o });
const M = {
  cut: std(0xffffff), wallA: std(0xd9ece7), wallB: std(0xc0dfd7), attic: std(0x8fc2b6), roof: std(0x2b7f71, { roughness: 0.45 }), floor: std(0xe9d9c0, { roughness: 0.5 }),
  soil: std(0x0f3d35, { roughness: 0.95 }), lawn: std(0x3d9686, { roughness: 0.95 }), gas: std(0xf7c600, { roughness: 0.3, clearcoat: 0.6 }), fit: std(0xd29f00, { roughness: 0.35, clearcoat: 0.4 }),
  red: std(0xe8402c, { roughness: 0.35 }), blue: std(0x2f7de0, { roughness: 0.35 }), white: std(0xfafbfc, { roughness: 0.35, clearcoat: 0.4 }), front: std(0x2f8b7c, { roughness: 0.4, clearcoat: 0.3 }),
  top: std(0xf3f5f7, { roughness: 0.25, clearcoat: 0.6 }), dark: std(0x14181d, { roughness: 0.25, clearcoat: 0.8 }), steel: std(0xc3c9d0, { metalness: 0.9, roughness: 0.28 }), grey: std(0xd9dee4, { roughness: 0.4 }),
  sky: new THREE.MeshBasicMaterial({ color: 0x9fd2ff }), hillc: new THREE.MeshBasicMaterial({ color: 0x74b1ea }), flame: new THREE.MeshBasicMaterial({ color: 0x3aa0ff }), rug: std(0x2b7f71, { roughness: 1 }), leaf: std(0x3f8f5f, { roughness: 0.8 }), pot: std(0xf7c600),
};
const scene = new THREE.Scene();
const add = (g, m, x, y, z, parent = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; parent.add(o); return o; };
// köşe koordinatlarıyla kutu
const box = (x0, x1, y0, y1, z0, z1, m, r = 0) => add(r ? new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 5, r) : new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const cyl = (r, h, m, x, y, z, axis = 'y', r2 = r) => { const o = add(new THREE.CylinderGeometry(r2, r, h, 40), m, x, y, z); if (axis === 'x') o.rotation.z = Math.PI / 2; if (axis === 'z') o.rotation.x = Math.PI / 2; return o; };
const FLOWS = []; // akış animasyonunun izleyeceği borular
function pipe(pts, r, m, collar, flow) {
  const first = scene.children.length;
  const P = pts.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath(), R = r * 2.6;
  let from = P[0];
  for (let i = 1; i < P.length; i++) {
    if (i === P.length - 1) { path.add(new THREE.LineCurve3(from, P[i])); break; }
    const a = P[i].clone().add(P[i - 1].clone().sub(P[i]).setLength(R)), b = P[i].clone().add(P[i + 1].clone().sub(P[i]).setLength(R));
    path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, P[i], b)); from = b;
    if (collar) for (const [c, q] of [[a, P[i - 1]], [b, P[i + 1]]]) {
      const o = add(new THREE.CylinderGeometry(r * 1.35, r * 1.35, r * 1.3, 32), collar, c.x, c.y, c.z);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(c).normalize());
    }
  }
  for (const c of path.curves) add(new THREE.TubeGeometry(c, c.isLineCurve3 ? 1 : 14, r, 28), m, 0, 0, 0);
  if (flow) { const id = FLOWS.length; scene.children.slice(first).forEach((o) => { o.userData.flow = id; }); FLOWS.push({ kind: flow, r, pts: path.getSpacedPoints(Math.ceil(path.getLength() / 0.12)) }); }
}

function build() {
  const H = 27, D = 12, L = -22, Rr = 22, T = 0.9, part = 4;
  // zemin
  box(-60, 27, -10, -1.2, -4, D + 0.6, M.soil); box(-60, 27, -1.2, -0.7, -4, D + 0.6, M.lawn);
  box(L - T, Rr + T, -1.2, 0, -T, D, M.cut); box(L, Rr, 0, 0.12, 0, D - 0.05, M.floor);
  // duvarlar
  box(L, part, 0, H, -T, 0, M.wallA); box(part, Rr, 0, H, -T, 0, M.wallB);
  box(L - T, L, 0, H, -T, D, M.cut); box(Rr, Rr + T, 0, H, -T, D, M.cut); box(part - 0.35, part + 0.35, 0, H, 0, 4.2, M.cut);
  box(L - T, Rr + T, H, H + 1, -T, D, M.cut);
  // süpürgelik
  box(part + 0.35, Rr, 0, 1, 0, 0.25, M.white);
  // çatı
  const ridge = H + 12.5, tri = new THREE.Shape([[L - T, H + 1], [Rr + T, H + 1], [0, ridge]].map((p) => new THREE.Vector2(...p)));
  add(new THREE.ExtrudeGeometry(tri, { depth: 0.6, bevelEnabled: false }), M.attic, 0, 0, -T);
  for (const s of [-1, 1]) {
    const len = Math.hypot(25.6, 12.5) + 0.5, ang = Math.atan2(12.5, 24.2), g = new THREE.Group(); scene.add(g);
    g.position.set(0, ridge + 0.4, 0); g.rotation.z = -s * ang;
    add(new RoundedBoxGeometry(len, 1.3, D + 2.2, 4, 0.2), M.roof, (s * len) / 2, 0.3, D / 2 - 0.4, g);
    add(new THREE.BoxGeometry(len - 1.2, 0.5, D + 0.4), M.cut, (s * (len - 1.2)) / 2, -0.6, D / 2 - 0.7, g);
  }
  cyl(0.95, D + 2.3, M.roof, 0, ridge + 0.55, D / 2 - 0.4, 'z'); // mahya
  // mutfak dolapları
  box(L + 0.1, 3.4, 0.8, 8.4, 0, 5.6, M.white); box(L + 0.1, 3.4, 0, 0.8, 0, 5, M.dark); box(L, 3.6, 8.4, 9, 0, 6.1, M.top, 0.12);
  for (const [a, b] of [[-21.7, -16.9], [-16.7, -11.9], [-11.7, -6.9], [-6.7, -4]]) { box(a, b, 1, 8.2, 5.5, 5.85, M.front, 0.1); box((a + b) / 2 - 0.9, (a + b) / 2 + 0.9, 7.2, 7.4, 5.9, 6.1, M.steel, 0.08); }
  // fırın ve ocak
  box(-3.8, 3.2, 1, 8.2, 5.5, 5.9, M.steel, 0.1); box(-3.1, 2.5, 1.7, 6, 5.8, 6, M.dark, 0.1); box(-2.7, 2.1, 6.4, 6.65, 6, 6.35, M.steel, 0.1);
  for (let i = 0; i < 4; i++) cyl(0.28, 0.35, M.white, -2.4 + i * 1.4, 7.4, 6, 'z');
  box(-3.6, 3, 9, 9.18, 0.9, 5.6, M.dark, 0.08);
  for (const [x, z] of [[-2, 3.6], [1.4, 3.6]]) {
    cyl(0.75, 0.25, M.steel, x, 9.3, z);
    for (let i = 0; i < 4; i++) { const b = add(new THREE.BoxGeometry(2.9, 0.14, 0.14), M.dark, x, 10.05, z); b.rotation.y = (i * Math.PI) / 4; }
  }
  cyl(1.25, 1.7, M.white, 1.4, 11, 3.6); cyl(1.32, 0.16, M.steel, 1.4, 11.9, 3.6); cyl(0.25, 0.35, M.dark, 1.4, 12.15, 3.6); box(-0.9, 0.3, 11.3, 11.55, 3.45, 3.75, M.dark, 0.1);
  // davlumbaz
  { const h = add(new THREE.CylinderGeometry(1.4, 4.4, 2.2, 4, 1), M.steel, -0.3, 19.3, 2.2); h.rotation.y = Math.PI / 4; h.scale.z = 1; box(-1.2, 0.6, 20.3, H, 0.8, 2.6, M.steel); }
  // salon: pencere, radyatör, halı, bitki
  box(8.2, 19.4, 13, 22.6, 0, 0.5, M.white, 0.15); box(8.9, 18.7, 13.7, 21.9, 0.45, 0.55, M.sky);
  { const s = new THREE.Shape(); s.moveTo(8.9, 13.7); s.lineTo(18.7, 13.7); s.lineTo(18.7, 15.6); s.quadraticCurveTo(15.8, 18.2, 13.4, 15.9); s.quadraticCurveTo(11, 17.4, 8.9, 15.2); add(new THREE.ShapeGeometry(s), M.hillc, 0, 0, 0.57); }
  box(13.6, 14, 13.4, 22.2, 0.4, 0.8, M.white); box(7.8, 19.8, 12.5, 13, 0, 1.3, M.white, 0.12);
  const rx0 = 8.6, rx1 = 18.6, ry0 = 2.6, ry1 = 9.4;
  box(rx0, rx1, ry0, ry1, 0.7, 1.2, M.white, 0.12); box(rx0, rx1, ry0, ry1, 1.75, 2.1, M.white, 0.15);
  for (let i = 0; i < 17; i++) box(rx0 + 0.36 + i * 0.555, rx0 + 0.72 + i * 0.555, ry0 + 0.6, ry1 - 0.6, 1.9, 2.32, M.white, 0.15);
  box(rx0 - 0.02, rx1 + 0.02, ry1 - 0.1, ry1 + 0.12, 0.65, 2.15, M.white, 0.05); for (let i = 0; i < 24; i++) box(rx0 + 0.35 + i * 0.395, rx0 + 0.52 + i * 0.395, ry1 + 0.1, ry1 + 0.14, 0.9, 1.95, M.grey);
  box(7.5, 20, 0.12, 0.3, 4.2, 10.6, M.rug, 0.08); box(8.1, 19.4, 0.3, 0.32, 4.8, 10, M.lawn);

  // gaz: sokak → servis kutusu → sayaç → kombi ve ocak
  const g = 0.42;
  pipe([[-60, -5.6, D + 0.6], [-27.2, -5.6, D + 0.6], [-27.2, -0.9, D + 0.6]], 0.62, M.gas, M.fit, 'gaz');
  box(-31.6, -26.6, -0.7, 5.6, 2, 5, M.grey, 0.25); box(-31, -27.2, 0.1, 5, 4.9, 5.12, M.white, 0.1); cyl(0.2, 0.25, M.dark, -27.8, 2.6, 5.15, 'z');
  { const t = new THREE.Shape([[-30.1, 1.4], [-28.1, 1.4], [-29.1, 3.2]].map((p) => new THREE.Vector2(...p))); add(new THREE.ShapeGeometry(t), M.gas, 0, 0, 5.16); }
  pipe([[-28, 5.4, 3], [-28, 20.6, 3], [-24.5, 20.6, 3], [-24.5, 20.6, 1.3], [-18.7, 20.6, 1.3], [-18.7, 18.2, 1.3]], g, M.gas, M.fit, 'gaz');
  box(-20.3, -14.1, 12.6, 18.2, 0.3, 3.2, M.grey, 0.7); box(-19.4, -15, 15.2, 17.1, 3.1, 3.35, M.dark, 0.12);
  cyl(0.55, 0.5, M.steel, -18.7, 18.35, 1.3); cyl(0.55, 0.5, M.steel, -15.7, 18.35, 1.3);
  { const c = document.createElement('canvas'); c.width = 440; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#14181d'; x.fillRect(0, 0, 440, 190); x.fillStyle = '#fff'; x.font = '600 92px Archivo'; x.textAlign = 'center'; x.fillText('00211', 186, 126); x.fillStyle = '#e8402c'; x.fillRect(330, 42, 92, 106); x.fillStyle = '#fff'; x.fillText('4', 376, 126); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; add(new THREE.PlaneGeometry(4.2, 1.75), new THREE.MeshBasicMaterial({ map: t }), -17.2, 16.15, 3.37); }
  cyl(0.6, 0.2, M.white, -17.2, 13.9, 3.2, 'z');
  pipe([[-15.7, 18.2, 1.3], [-15.7, 20.6, 1.3], [-12.7, 20.6, 1.3], [-12.7, 10.4, 1.3], [-0.3, 10.4, 1.3], [-0.3, 9.1, 1.3]], g, M.gas, M.fit, 'gaz');
  const K = 1.35, kx = -7.6, ky = 14, kz = 2.2;
  pipe([[kx, 10.4, 1.3], [kx, ky - 0.4, 1.3]], g, M.gas, null, 'gaz'); cyl(0.62, 0.8, M.fit, kx, 10.4, 1.3, 'x'); 
  for (const [x, y, ax] of [[kx, 12.1, 0], [-3.4, 10.4, 1]]) { cyl(0.62, 0.9, M.steel, x, y, 1.3, ax ? 'x' : 'y'); ax ? box(x - 0.2, x + 1.7, y + 0.6, y + 0.85, 1.05, 1.55, M.red, 0.1) : box(x + 0.6, x + 0.85, y - 0.2, y + 1.5, 1.05, 1.55, M.red, 0.1); }
  // kombi (sitedeki gerçek ademiX modeli)
  const k = MODELS.find((m) => m.id === 'ademix').make(); k.scale.setScalar(K); k.position.set(kx, ky, kz); scene.add(k);
  // hermetik baca: sol duvardan dışarı
  pipe([[kx, ky + 6.26 * K - 0.1, 1.9], [kx, 24.4, 1.9], [-27, 24.4, 1.9]], 0.72, M.white, M.white); cyl(0.95, 0.9, M.white, -27, 24.4, 1.9, 'x'); cyl(0.6, 0.95, M.dark, -27.05, 24.4, 1.9, 'x'); cyl(1.25, 0.25, M.grey, L - T - 0.1, 24.4, 1.9, 'x');
  // ısıtma gidiş/dönüş
  pipe([[kx + 1.75, ky - 0.4, 2.2], [kx + 1.75, 12.9, 2.2], [kx + 1.75, 12.9, 0.6], [6.9, 12.9 - 0.9 + 0.9, 0.6], [6.9, 8.5, 0.6], [6.9, 8.5, 1.4], [8.7, 8.5, 1.4]], 0.27, M.red, null, 'sicak');
  pipe([[kx + 0.88, ky - 0.4, 2.2], [kx + 0.88, 11.9, 2.2], [kx + 0.88, 11.9, 0.6], [5.6, 11.9, 0.6], [5.6, 3.5, 0.6], [5.6, 3.5, 1.4], [8.7, 3.5, 1.4]], 0.27, M.blue, null, 'soguk');
}

// etiketlerin bağlandığı noktalar
const TAGS = { sokak: [-36, -8, 12.6], sayac: [-17.2, 11.4, 3], kombi: [-7.6, 18.6, 4], baca: [-17, 24.4, 2.6], ocak: [-0.4, 13.5, 4], radyator: [13.6, 6, 2.3] };

// Boruların kameradan görünen parçalarını ve alev/buhar noktalarını SVG'ye çevirir.
function flowSvg(cam, W, H) {
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), px = (p) => { const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
  const unit = H / (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.length());
  let out = '';
  FLOWS.forEach((f, id) => {
    const others = scene.children.filter((o) => o.userData.flow !== id && !o.isLight && (o.isMesh || o.isGroup));
    const pts = f.kind === 'soguk' ? [...f.pts].reverse() : f.pts; // dönüş suyu radyatörden kombiye
    let seg = [], start = 0, len = 0, prev = null;
    const flush = () => { if (start > 0) { seg = seg.slice(3); start += 8; } seg = seg.slice(0, -3); if (seg.length > 6) out += `<path class="${f.kind}" stroke-width="${(f.r * unit * 0.72).toFixed(1)}" style="--o:${start.toFixed(0)}" d="M${seg.filter((_, i) => i % 3 === 0 || i === seg.length - 1).map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}"/>\n`; seg = []; };
    for (const p of pts) {
      const q = px(p); if (prev) len += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q;
      ray.set(p, cam.position.clone().sub(p).normalize());
      if (q[0] < -40 || ray.intersectObjects(others, true).length) flush();
      else { if (!seg.length) start = len; seg.push(q); }
    }
    flush();
  });
  const flame = (x, y, h, i) => `<path class="alev" style="--t:${(0.34 + ((i * 7) % 5) * 0.06).toFixed(2)}s;--d:${(-i * 0.13).toFixed(2)}s" d="M${x.toFixed(1)} ${(y - h).toFixed(1)}q${(h * 0.34).toFixed(1)} ${(h * 0.6).toFixed(1)} 0 ${h.toFixed(1)}q${(-h * 0.34).toFixed(1)} ${(-h * 0.4).toFixed(1)} 0 ${(-h).toFixed(1)}z"/>`;
  [[-2, 1.25], [1.4, 0.8]].forEach(([x, hh], b) => {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), q = px(new THREE.Vector3(x + Math.cos(a) * 0.95, 9.4, 3.6 + Math.sin(a) * 0.95)); out += flame(q[0], q[1], hh * unit * (0.8 + 0.2 * Math.sin(a)), i + b * 4) + '\n'; }
  });
  const s = px(new THREE.Vector3(1.4, 12.6, 3.6));
  for (let i = 0; i < 3; i++) out += `<path class="buhar" style="--d:${-i * 1.1}s" d="M${(s[0] - 14 + i * 14).toFixed(1)} ${s[1].toFixed(1)}q-9 -14 0 -28t0 -28"/>\n`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fd8ff" stop-opacity=".75"/><stop offset=".45" stop-color="#2f97ff"/><stop offset="1" stop-color="#0b4fd0"/></linearGradient></defs>
<style>
.gaz,.sicak,.soguk{stroke-dasharray:22 44;stroke-dashoffset:var(--o);animation:ak 1.5s linear infinite}
.gaz{stroke:#fffbe0}.sicak{stroke:#ffd9d1;animation-duration:1.9s}.soguk{stroke:#d9ecff;animation-duration:1.9s}
@keyframes ak{from{stroke-dashoffset:calc(var(--o)*1px + 66px)}to{stroke-dashoffset:calc(var(--o)*1px)}}
.alev{fill:url(#a);transform-box:fill-box;transform-origin:50% 100%;animation:yan var(--t) var(--d) ease-in-out infinite alternate}
@keyframes yan{from{transform:scale(.9,.72)}to{transform:scale(1.08,1.12)}}
.buhar{stroke:#fff;stroke-width:6;opacity:0;animation:tut 3.3s var(--d) ease-out infinite}
@keyframes tut{0%{opacity:0;transform:translateY(14px)}35%{opacity:.6}100%{opacity:0;transform:translateY(-52px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${out}</svg>`;
}

window.renderHouse = async (W, HH, N) => {
  await fontsReady();
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, HH, false); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.5;
  build();
  const light = (i) => { const l = new THREE.DirectionalLight(0xffffff, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.06; l.target.position.set(0, 12, 4); scene.add(l, l.target); return l; };
  const key = light(1.45), dome = light(2);
  const cam = new THREE.PerspectiveCamera(17, W / HH, 10, 600), yaw = 0.2, pitch = 0.1, dist = 196, look = new THREE.Vector3(-2.6, 14.6, 5);
  cam.position.set(look.x + Math.sin(yaw) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(yaw) * dist); cam.lookAt(look); cam.updateMatrixWorld();
  const flow = flowSvg(cam, W, HH);
  // yumuşak gölge: ışığı kubbe üzerinde gezdirip kareleri ortala
  const sum = new Float32Array(W * HH * 4), px = new Uint8Array(W * HH * 4), gl = r.getContext(), hal = (i, b) => { let f = 1, q = 0; for (; i; i = Math.floor(i / b)) { f /= b; q += f * (i % b); } return q; };
  for (let i = 1; i <= N; i++) {
    const a = hal(i, 2), b = hal(i, 3), e = hal(i, 5), f = hal(i, 7);
    key.position.set(-34 + (a - 0.5) * 18, 46 + (b - 0.5) * 18, 105);
    const th = (e - 0.5) * 2.9, up = 0.05 + f * 1.15; dome.position.set(Math.sin(th) * Math.cos(up) * 110, 12 + Math.sin(up) * 110, Math.cos(th) * Math.cos(up) * 110 + 4);
    cam.setViewOffset(W, HH, a - 0.5, b - 0.5, W, HH); r.render(scene, cam);
    gl.readPixels(0, 0, W, HH, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let j = 0; j < px.length; j++) sum[j] += px[j];
  }
  cam.clearViewOffset();
  const o = document.createElement('canvas'); o.width = W; o.height = HH; const x = o.getContext('2d'), im = x.createImageData(W, HH);
  for (let y = 0; y < HH; y++) for (let i = 0; i < W; i++) { const s = ((HH - 1 - y) * W + i) * 4, d = (y * W + i) * 4, al = sum[s + 3] / N; for (let k = 0; k < 3; k++) im.data[d + k] = al ? (sum[s + k] / N) * (255 / al) : 0; im.data[d + 3] = al; }
  x.putImageData(im, 0, 0);
  const tags = {}; for (const [k, p] of Object.entries(TAGS)) { const v = new THREE.Vector3(...p).project(cam); tags[k] = [+((v.x + 1) * 50).toFixed(1), +((1 - v.y) * 50).toFixed(1)]; }
  return { img: o.toDataURL('image/webp', 0.9), tags, flow };
};
