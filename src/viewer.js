// Ürün sayfasındaki 3D inceleme. Sürükleme döndürür, iki parmak yakınlaştırır,
// çift tıklama/dokunma panele yaklaşır ve geri döner.
import * as THREE from 'three';
import { MODELS, fontsReady } from './models.js';
import { CLIMATE } from './climate.js';
import { makeRenderer, makeScene } from './scene.js';

const box = document.getElementById('viewer'), canvas = box.querySelector('canvas');
const info = [...MODELS, ...CLIMATE].find((m) => m.id === document.body.dataset.model);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function start() {
  const renderer = makeRenderer(canvas);
  await fontsReady();
  const scene = makeScene(renderer, 14), cam = new THREE.PerspectiveCamera(20, 1, 1, 200);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 100), new THREE.ShadowMaterial({ color: 0x00211b, opacity: 0.32 }));
  wall.position.z = -6; wall.receiveShadow = true; scene.add(wall);

  const spin = new THREE.Group(), model = info.make(), { w: W, h: H, d: D } = info;
  model.position.y = -H / 2; spin.add(model); scene.add(spin);

  const PANEL = (info.focus ?? 1.1) - H / 2; // yakınlaşınca bakılan yükseklik (kombide kumanda paneli)
  const { yaw: YAW = -0.5, pitch: PITCH = 0.08, near: NEAR = 0.06 } = info; // tavan tipi üniteler alttan görünür
  const cur = { yaw: YAW - 1, pitch: PITCH, zoom: 0.9, y: 0 }, to = { yaw: YAW, pitch: PITCH, zoom: 1, y: 0 };
  let w = 1, h = 1, fit = 40, touched = false, t = 0, last = 0, raf = 0, visible = true;
  if (still) Object.assign(cur, to);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), v = new THREE.Vector3();

  function draw() {
    spin.rotation.set(cur.pitch, cur.yaw, 0);
    const dist = fit / cur.zoom;
    v.set(0, cur.y, D / 2 * Math.min(1, Math.max(0, cur.zoom - 1))).applyEuler(spin.rotation);
    cam.position.set(v.x, v.y, dist); cam.lookAt(v.x, v.y, 0);
    renderer.render(scene, cam);
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += dt;
    if (!touched && !still) to.yaw = YAW * Math.cos(t * 0.45); // dokunulana kadar hafif salınım
    const k = still ? 1 : 1 - Math.exp(-7 * dt);
    let moving = !touched && !still;
    for (const p in cur) { const e = to[p] - cur[p]; cur[p] += e * k; if (Math.abs(e) > 0.0005) moving = true; }
    draw();
    if (moving) run();
  }
  const run = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };
  const act = () => { if (!touched) { touched = true; to.yaw = cur.yaw; } if (!raf) last = performance.now(); run(); };
  const turn = (dx, dy) => { act(); to.yaw = clamp(to.yaw + dx, -2.2, 2.2); to.pitch = clamp(to.pitch + dy, -1.1, 0.9); };
  // yakınlaştıkça bakış noktası panele kayar
  const zoom = (z) => { act(); to.zoom = clamp(z, 0.85, 3.6); to.y = PANEL * clamp((to.zoom - 1) / 1.4, 0, 1); };
  const toggle = () => { const near = to.zoom > 1.4; zoom(near ? 1 : 2.6); to.yaw = near ? YAW : -0.12; to.pitch = near ? PITCH : NEAR; };

  const pts = new Map();
  let moved = 0, multi = false, tap = null;
  const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  // Dokunmada karar ilk temasta verilir: parmak kombinin üstündeyse kalkana kadar kombiyi çevirir
  // (dışına çıksa bile), dışındaysa sayfa kayar. İki parmak her yerde yakınlaştırır.
  const outside = new Map(), ray = new THREE.Raycaster(), hull = new THREE.Box3(new THREE.Vector3(-W / 2 - 0.2, -H / 2 - 0.6, -D / 2 - 0.2), new THREE.Vector3(W / 2 + 0.2, H / 2 + 0.2, D / 2 + 0.3));
  function onModel(e) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam);
    return ray.ray.applyMatrix4(spin.matrixWorld.clone().invert()).intersectsBox(hull);
  }
  const hold = (e) => { if (pts.size && e.cancelable) e.preventDefault(); };
  canvas.addEventListener('touchstart', hold, { passive: false });
  canvas.addEventListener('touchmove', hold, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !pts.size && !outside.size && !onModel(e)) { outside.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
    if (!pts.size) { moved = 0; multi = false; }
    for (const [id, p] of outside) pts.set(id, p);
    outside.clear();
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size > 1) multi = true;
    canvas.setPointerCapture(e.pointerId); act();
  });
  canvas.addEventListener('pointermove', (e) => {
    const o = outside.get(e.pointerId); if (o) { o.x = e.clientX; o.y = e.clientY; }
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y, before = pts.size === 2 ? gap() : 0;
    p.x = e.clientX; p.y = e.clientY; moved += Math.hypot(dx, dy);
    if (before) zoom(to.zoom * (gap() / before));
    const k = 1 / (pts.size * Math.max(1, cur.zoom * 0.8));
    turn(dx * 0.008 * k, dy * 0.006 * k);
  });
  canvas.addEventListener('pointerup', (e) => {
    if (outside.delete(e.pointerId)) { tap = null; return; }
    pts.delete(e.pointerId);
    if (pts.size || multi || moved > 8) { tap = null; return; }
    if (tap && e.timeStamp - tap.t < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30) { tap = null; toggle(); }
    else tap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointercancel', (e) => { outside.delete(e.pointerId); pts.delete(e.pointerId); tap = null; });
  // dokunmatik yüzeyde parmak açma (ctrl+tekerlek); düz tekerlek sayfayı kaydırır
  canvas.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); zoom(to.zoom * Math.exp(-e.deltaY * 0.01)); } }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    const m = { ArrowLeft: () => turn(-0.2, 0), ArrowRight: () => turn(0.2, 0), ArrowUp: () => turn(0, -0.15), ArrowDown: () => turn(0, 0.15), '+': () => zoom(to.zoom * 1.25), '-': () => zoom(to.zoom * 0.8), Enter: toggle }[e.key];
    if (m) { e.preventDefault(); m(); }
  });
  new ResizeObserver(() => {
    w = box.clientWidth; h = box.clientHeight;
    renderer.setPixelRatio(2); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const T = Math.tan(10 * Math.PI / 180);
    fit = Math.max((H + 2.5) / 2 / T, (Math.hypot(W, D) + 1.8) / 2 / T / cam.aspect) + D / 2;
    draw();
  }).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); run(); }).observe(box);
  document.addEventListener('visibilitychange', () => { last = performance.now(); run(); });
  box.classList.add('ready'); last = performance.now(); run();
}
start().catch((e) => console.warn('3D görünüm açılamadı', e)); // WebGL yoksa ürün görseli kalır
