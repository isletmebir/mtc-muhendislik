import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function makeRenderer(canvas, opts = {}) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, ...opts });
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}
export function makeScene(renderer, span) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  s.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  s.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(-9, 15, 20);
  key.castShadow = true;
  key.shadow.mapSize.set(span > 20 ? 4096 : 2048, 2048);
  Object.assign(key.shadow.camera, { left: -span, right: span, top: 13, bottom: -13, near: 1, far: 60 });
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 9;
  const fill = new THREE.DirectionalLight(0xfff4d6, 0.75); fill.position.set(16, 5, 9);
  const glow = new THREE.PointLight(0xffffff, 95, 0, 2); glow.position.set(-3, 11, 7); // yüzeye hafif geçiş verir
  s.add(key, fill, glow);
  return s;
}
