// Kombiler yay şeklindeki gaz borusunun üzerinde soldan sağa ilerler; yaya dik durdukları için
// solda sola yatık, tepede dik, sağda sağa yatık görünürler.
import * as THREE from 'three';
import { MODELS, fontsReady } from './models.js';
import { makeRenderer, makeScene } from './scene.js';

const stage = document.getElementById('stage');
const canvas = stage.querySelector('canvas');
const labels = stage.querySelector('.labels');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// EDGE: ekran kenarındaki yatıklık, TURN: kendi eksenindeki toplam dönüş, GAP: kombiler arası mesafe
const BADGES = { ademix: 'Çok satan', 'nitromix-ioni': 'Tavsiye edilen' }; // kombilerin üstünde duran etiketler
const RAD = Math.PI / 180, EDGE = 29 * RAD, TURN = 120 * RAD, GAP = 7.7, SPEED = 1.25;
const TOP = 9.7, UNDER = 3.9; // yayın tepesinin üstünde ve altında kalan pay

async function start() {
  const renderer = makeRenderer(canvas);
  await fontsReady();
  const scene = makeScene(renderer, 34);
  const FOV = 17, cam = new THREE.PerspectiveCamera(FOV, 1, 1, 250);

  // duvar gölgesi ve kombilerin arkasından geçen sarı gaz hattı
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(200, 40), new THREE.ShadowMaterial({ color: 0x00211b, opacity: 0.34 }));
  wall.position.z = -4.2; wall.receiveShadow = true; scene.add(wall);
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xf9bd00, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.5, specularIntensity: 0.6 });
  const joint = new THREE.MeshPhysicalMaterial({ color: 0xeaac00, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.5, specularIntensity: 0.6 });
  const pipe = new THREE.Mesh(new THREE.BufferGeometry(), paint);
  // her kombinin gaz ucunu ana hatta bağlayan T parçası
  const turned = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48);
  const sleeve = turned([[0.24, -0.46], [0.3, -0.46], [0.335, -0.43], [0.335, -0.33], [0.3, -0.3], [0.3, 0.3], [0.335, 0.33], [0.335, 0.43], [0.3, 0.46], [0.24, 0.46]]);
  const riser = turned([[0.17, 0], [0.17, 0.36], [0.215, 0.37], [0.215, 0.47], [0.16, 0.49], [0.16, 0.6]]);
  function tee() {
    const g = new THREE.Group(), a = new THREE.Mesh(sleeve, joint), b = new THREE.Mesh(riser, joint);
    a.rotation.z = Math.PI / 2; a.castShadow = b.castShadow = true; g.add(a, b); scene.add(g);
    return g;
  }
  // borunun altı beyaz: sonraki bölüme bağlanır
  const hill = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  hill.position.z = -0.02;
  scene.add(pipe, hill);

  const N = 15, LOOP = GAP * N, protos = MODELS.map((m) => m.make());
  const items = Array.from({ length: N }, (_, i) => {
    const m = MODELS[i % MODELS.length], g = i < MODELS.length ? protos[i] : protos[i % MODELS.length].clone();
    g.rotation.order = 'ZYX'; scene.add(g);
    const a = document.createElement('a');
    a.href = `kombi/${m.id}.html`; a.innerHTML = `<b>${m.name}</b><span>${m.kw}</span>`;
    if (i >= MODELS.length) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); }
    labels.append(a);
    let tag = null;
    if (BADGES[m.id]) { tag = document.createElement('span'); tag.className = 'pop'; tag.textContent = BADGES[m.id]; if (i >= MODELS.length) tag.setAttribute('aria-hidden', 'true'); labels.append(tag); }
    return { g, a, tag, m, i, joint: tee() };
  });

  let w = 0, h = 0, half = 10, R = 40, dist = 50, tagR = 38, shift = still ? 0 : -4.5, vel = 0, t = 0, drag = null, visible = true, last = 0, raf = 0;
  const v = new THREE.Vector3();
  const mod = (n, m) => ((n % m) + m) % m;

  function draw() {
    const intro = still ? 0 : Math.exp(-0.6 * t); // açılıştaki geliş hızı: sayı küçüldükçe yavaşlar
    for (const { g, a, tag, m, i, joint: j } of items) {
      const lane = mod(i * GAP + shift + LOOP / 2, LOOP) - LOOP / 2;
      const arc = lane - intro * (2 * half + 10), phi = arc / R;
      g.visible = Math.abs(arc) < half * 1.1 + 7 && Math.abs(phi) < 1.3;
      a.style.visibility = g.visible ? 'visible' : 'hidden';
      if (tag) tag.style.visibility = a.style.visibility;
      j.visible = g.visible;
      if (!g.visible) continue;
      const sin = Math.sin(phi), cos = Math.cos(phi), x = R * sin;
      const f = Math.sin((Math.PI / 2) * Math.max(-1, Math.min(1, arc / (2 * GAP))));
      g.position.set(x, R * cos - R, 0);
      j.position.set((R - 0.85) * sin, (R - 0.85) * cos - R, 0); j.rotation.z = -phi;
      g.rotation.set(0, -f * (TURN / 2) + Math.atan(x / dist) + intro * 0.5, -phi);
      v.set(tagR * sin, tagR * cos - R, 0).project(cam);
      a.style.transform = `translate(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px) translate(-50%,-50%) rotate(${phi}rad)`;
      if (tag) { // kombinin üst kenarının biraz üstünde, onunla birlikte yatar
        v.set((R + m.h + 0.3) * sin, (R + m.h + 0.3) * cos - R, 0).project(cam);
        tag.style.transform = `translate(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px) translate(-50%,-50%) rotate(${phi}rad) translateY(-26px)`;
      }
    }
    renderer.render(scene, cam);
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    t += dt;
    if (!drag) { shift += ((still ? 0 : SPEED) + vel) * dt; vel *= Math.exp(-2.5 * dt); }
    draw(); run();
  }
  const run = () => { if (!raf && visible && !document.hidden && !(still && !drag && Math.abs(vel) < 0.01)) raf = requestAnimationFrame(tick); };

  function size() {
    w = stage.clientWidth; h = stage.clientHeight;
    renderer.setPixelRatio(w > 1600 ? 1.5 : 2 /* düşük yoğunluklu ekranda da pürüzsüz kenar */);
    renderer.setSize(w, h, false);
    // yay kenarlarda EDGE kadar yatacak ve tamamı sahneye sığacak şekilde ölçek
    let view = 14;
    for (let i = 0; i < 30; i++) {
      half = (view * w) / h / 2;
      R = Math.max(17, half / Math.sin(EDGE));
      view = TOP + UNDER + 0.8 * (R - Math.sqrt(R * R - half * half));
    }
    dist = view / 2 / Math.tan((FOV / 2) * RAD);
    tagR = R - 1.22 - (28 * view) / h; // yazı borunun 28 piksel altında
    const cy = TOP - view / 2;
    cam.aspect = w / h; cam.position.set(0, cy + 0.6, dist); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    pipe.geometry.dispose(); hill.geometry.dispose();
    pipe.geometry = new THREE.TorusGeometry(R - 0.85, 0.24, 40, 420, Math.PI);
    hill.geometry = new THREE.CircleGeometry(R - 0.85, 420, 0, Math.PI);
    pipe.position.y = hill.position.y = -R;
    draw();
  }
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); run(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { last = performance.now(); run(); });

  let press = null;
  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  function hit(e) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(at.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam);
    return items.find(({ g }) => g.visible && ray.intersectObject(g, true).length);
  }
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, at: e.timeStamp }; press = { x: e.clientX, y: e.clientY }; vel = 0; canvas.setPointerCapture(e.pointerId); run(); });
  canvas.addEventListener('pointermove', (e) => {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press = null; // sürükleme, tıklama değil
    if (!drag) { if (e.pointerType === 'mouse') canvas.style.cursor = hit(e) ? 'pointer' : ''; return; }
    const dx = ((e.clientX - drag.x) / w) * 2 * half, dt = Math.max(1, e.timeStamp - drag.at) / 1000;
    shift += dx; vel = Math.max(-30, Math.min(30, dx / dt)); drag = { x: e.clientX, at: e.timeStamp };
  });
  const end = () => { drag = null; run(); };
  canvas.addEventListener('pointerup', (e) => {
    const item = press && hit(e); press = null; end();
    if (item) location.href = `kombi/${item.m.id}.html`;
  });
  canvas.addEventListener('pointercancel', () => { press = null; end(); });
  size(); stage.classList.add('ready'); last = performance.now(); run();
}
// WebGL yoksa sahnedeki hazır görseller görünür kalır.
start().catch((e) => console.warn('3D sahne açılamadı', e));
