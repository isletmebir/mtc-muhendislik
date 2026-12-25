// Ürün görsellerini aynı 3D modellerden üretir (tools/render.mjs kullanır).
import * as THREE from 'three';
import { MODELS, fontsReady } from './models.js';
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
