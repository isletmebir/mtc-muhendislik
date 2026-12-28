// Ürün görsellerini aynı 3D modellerden üretir (tools/render.mjs kullanır).
import * as THREE from 'three';
import { MODELS, fontsReady } from './models.js';
import { CLIMATE } from './climate.js';
import { makeRenderer, makeScene } from './scene.js';
window.renderAll = async () => {
  await fontsReady();
  const c = document.createElement('canvas'), r = makeRenderer(c, { preserveDrawingBuffer: true }), out = {};
  r.setSize(840, 1040, false);
  const cam = new THREE.OrthographicCamera(-4, 4, 9.45, -0.4524, 1, 80);
  cam.position.set(0, 0, 40);
  for (const m of MODELS) {
    const s = makeScene(r, 9), g = m.make();
    g.rotation.y = -0.42; s.add(g); r.render(s, cam);
    out[m.id] = c.toDataURL('image/webp', 0.9);
  }
  return out;
};
// Klima, VRF ve ısı pompası görselleri: kare kare, ürün çerçeveye sığacak şekilde
window.renderClimate = async (only) => {
  await fontsReady();
  const c = document.createElement('canvas'), r = makeRenderer(c, { preserveDrawingBuffer: true }), out = {}, v = new THREE.Vector3();
  r.setSize(800, 800, false);
  for (const m of CLIMATE) {
    if (only && !only.includes(m.id)) continue;
    const s = makeScene(r, 9), g = m.make(), spin = new THREE.Group(), cam = new THREE.OrthographicCamera();
    g.position.y = -m.h / 2; spin.add(g); spin.rotation.set(m.pitch ?? 0.08, (m.yaw ?? -0.5) * 0.85, 0); s.add(spin); s.updateMatrixWorld(true);
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
    g.traverse((o) => { const p = o.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i += 1) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
    const k = Math.max(x1 - x0, y1 - y0) * 0.54, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    Object.assign(cam, { left: cx - k, right: cx + k, top: cy + k, bottom: cy - k, near: 1, far: 80 }); cam.position.z = 40; cam.updateProjectionMatrix();
    r.render(s, cam); out[m.id] = c.toDataURL('image/webp', 0.88);
  }
  return out;
};
