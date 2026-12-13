// The no-sleep cartoon test: our own two characters and a hand-built car interior driving down a night road.
// The car faces +z (the road runs along z); the scenery slides past toward -z. Left-hand drive: the driver sits at +x.
import { THREE, toonMat, outlineAll } from './engine.js';

export const YOU = { name: 'You', role: 'main', body: 'regular', skin: 'brown', hair: { type: 'short', color: '#1a120c' },
  top: { type: 'hoodie', color: '#2f5d8a' }, bottom: { type: 'pants', color: '#23252c' }, shoes: '#e9e9e9' };
export const ZARA = { name: 'Zara', role: 'sister', body: 'slim', skin: 'brown', hair: { type: 'puffs', color: '#1a120c' },
  top: { type: 'hoodie', color: '#e8a33a' }, bottom: { type: 'pants', color: '#3a3f5c' }, shoes: '#f2f2f2' };
export const DRIVER = [.38, .45, -.05], PASSENGER = [-.38, .45, -.05];   // seat points (x, seat top, z)
export const WHEEL = [.38, .98, .44];
export const SPEED = 16;                                                  // m/s the world slides by

const box = (g, w, h, d, c, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonMat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };

/** the car cabin: floor, doors, dashboard, wheel, seats, pillars, roof, mirror. Returns { group, wheel, mirror, dash } */
export function cabin(S) {
  const g = new THREE.Group(); g.name = 'car cabin'; g.userData.kind = 'car';
  const body = '#b3262a', trim = '#1c1d22', seat = '#3a3530';
  box(g, 1.9, .05, 2.3, trim, 0, -.025, .15);                                  // floor
  for (const s of [-1, 1]) {
    box(g, .07, .95, 2.1, body, s * .93, .48, .1);                               // door
    box(g, .09, .06, 2.1, trim, s * .93, .97, .1);                               // window sill
    const a = box(g, .06, .78, .06, body, s * .88, 1.3, .86); a.rotation.x = -.62;    // A-pillar
    box(g, .06, .7, .06, body, s * .9, 1.28, -.85);                              // B-pillar
  }
  const dash = box(g, 1.86, .36, .5, '#24252b', 0, .82, .95);                  // dashboard
  box(g, 1.86, .06, .42, '#2d2e35', 0, 1.02, .9);
  box(g, 1.86, .66, .1, '#1e1f24', 0, .32, 1.12);                               // footwell wall under the dash
  box(g, 1.9, .06, 1.6, trim, 0, 1.66, -.15);                                  // roof
  box(g, 1.9, .07, .07, body, 0, 1.62, .64);                                   // windscreen header
  // seats: cushion, back, headrest
  for (const [x] of [DRIVER, PASSENGER]) {
    box(g, .52, .14, .5, seat, x, .38, -.07);
    const b = box(g, .5, .72, .12, seat, x, .82, -.4); b.rotation.x = -.12;
    box(g, .3, .2, .1, seat, x, 1.3, -.48);
  }
  box(g, .2, .3, .55, '#2a2b31', 0, .3, .2);                                   // centre console
  // the steering wheel (column + rim + spokes), tilted toward the driver
  const wheel = new THREE.Group(); wheel.position.set(...WHEEL); wheel.rotation.x = -.42;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.18, .022, 10, 32), toonMat('#141418')); wheel.add(rim);
  for (const a of [0, 2.1, 4.2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.16, .025, .02), toonMat('#141418')); sp.rotation.z = a; sp.position.set(Math.cos(a) * .08, Math.sin(a) * .08, 0); wheel.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .04, 16), toonMat('#26262c')); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  g.add(wheel);
  const col = box(g, .06, .06, .4, '#141418', WHEEL[0], .9, .66); col.rotation.x = .5;
  // rear-view mirror on its stalk
  const mirror = box(g, .26, .08, .03, '#1a1a1e', 0, 1.5, .55); box(g, .02, .1, .02, '#1a1a1e', 0, 1.58, .58);
  outlineAll(g, '#120d0b', .006, 1.2);
  S.add(g);
  // the dashboard's cool glow on the faces
  const glow = new THREE.PointLight('#7fb2ff', 1.6, 2.6, 1.6); glow.position.set(0, 1.12, .7); S.scene.add(glow);
  return { group: g, wheel, mirror, dash };
}

/** the night road sliding past: asphalt, lane dashes, lamp posts with a travelling warm light, pines */
export function nightRoad(S) {
  S.sky('night', { stars: true }); S.fog('#0a1430', 14, 70);
  S.floor({ size: [60, 260], kind: 'asphalt', color: '#26282e', at: [0, 40] });
  const g = new THREE.Group(); g.name = 'road scenery'; S.scene.add(g);
  const line = toonMat('#e8e2c8', { emissive: '#e8e2c8', ei: .25 });
  const dashes = [], lamps = [], trees = [];
  for (let i = 0; i < 30; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.14, .01, 1.6), line); d.position.set(1.3, .006, 0); g.add(d); dashes.push(d); }
  const edge = new THREE.Mesh(new THREE.BoxGeometry(.14, .01, 260), line); edge.position.set(-1.9, .006, 40); g.add(edge);
  const pole = toonMat('#3b3e46'), head = toonMat('#ffd9a0', { emissive: '#ffc070', ei: 2.2 });
  for (let i = 0; i < 6; i++) {
    const L = new THREE.Group();
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 5, 8), pole); p.position.y = 2.5; L.add(p);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, .08, .08), pole); arm.position.set(.6, 4.95, 0); L.add(arm);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .22), head); h.position.set(1.15, 4.86, 0); L.add(h);
    L.position.x = -3.1; g.add(L); lamps.push(L);
  }
  const leaf = ['#1d3b2c', '#244633', '#18332a'];
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, t = new THREE.Group(), s = .8 + (i * 37 % 10) / 14;
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.3 - k * .32, 1.6, 8), toonMat(leaf[(i + k) % 3])); c.position.y = 1.3 + k * .95; t.add(c); }
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, 1, 6), toonMat('#3a2a1e')); tr.position.y = .5; t.add(tr);
    t.scale.setScalar(s * 1.6); t.position.x = side * (5.5 + (i * 53 % 7) * .6); t.userData.z0 = i * 7.3 + (i * 31 % 5); g.add(t); trees.push(t);
  }
  const sweep = new THREE.PointLight('#ffb36b', 0, 12, 1.4); S.scene.add(sweep);
  const wrap = (z, L) => ((z % L) + L) % L;
  S.tick(t => {
    const run = t * SPEED;
    dashes.forEach((d, i) => { d.position.z = wrap(i * 4 - run, 120) - 30; });
    let near = 1e9;
    lamps.forEach((L, i) => { L.position.z = wrap(i * 18 - run, 108) - 28; if (Math.abs(L.position.z - .2) < Math.abs(near)) near = L.position.z - .2; });
    trees.forEach(tr => { tr.position.z = wrap(tr.userData.z0 - run, 190) - 40; });
    sweep.position.set(-1.9, 4.6, near + .2); sweep.intensity = 9 * Math.exp(-near * near / 6);   // a lamp passing overhead washes the cabin
  });
  return { g };
}
