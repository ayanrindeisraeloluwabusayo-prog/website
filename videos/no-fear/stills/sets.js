// No-fear moving stills: shared cast, sets and hand-built props. Every picture is one engine shot, 2 s long, at a fixed
// slot (still number k starts at 1 + 2k and is photographed at 2 + 2k). make_video.py reads each still's timing spec
// (a voice line number from audio/lines.json, optionally "+seconds") straight from the scene files, in order.
import { shot, THREE, toonMat, outlineAll } from './engine.js';
import { YOU, ZARA } from './models.js';
export { THREE, YOU, ZARA };

let K = 0;
/** one picture: spec = '12' (voice line 12 starts) or '12+2.5'; build(S) makes the set, the people and the camera */
export function still(spec, build, o = {}) {
  const k = K++;
  shot({ t0: 1 + 2 * k, name: `still ${k} @${spec}`, captions: false, ...o, build });
}

// ---------------------------------------------------------------- cast (our own people, all Nigerian, all invented)
export const ROBBER = { name: 'Robber', role: 'robber', body: 'slim', skin: 'deep', hair: { type: 'buzz', color: '#141010' },
  top: { type: 'hoodie', color: '#2b2b30' }, bottom: { type: 'pants', color: '#1d1e22' }, shoes: '#2a2a2a', hat: 'beanie', hatColor: '#1a1a1d' };
export const DAD = { name: 'Dad', role: 'father', body: 'round', skin: 'deep', hair: { type: 'short', color: '#141010' },
  top: { type: 'shirt-open', color: '#6a3f8a', under: '#f2f2f2' }, bottom: { type: 'pants', color: '#2b2b33' }, shoes: '#3a2a20', acc: ['mustache'] };
export const SELLER = { name: 'Seller', role: 'snake seller', body: 'strong', skin: 'deep', hair: { type: 'bald', color: '#141010' },
  top: { type: 'tee', color: '#c9a227' }, bottom: { type: 'pants', color: '#4a3b2a' }, shoes: '#3a2a20', hat: 'cap', hatColor: '#2e6b3a' };
export const GIRL = { name: 'Adaeze', role: 'classmate', body: 'slim', skin: 'brown', hair: { type: 'bun', color: '#1a120c' },
  top: { type: 'uniform', color: '#3c7a4e' }, bottom: { type: 'skirt', color: '#2c5a3a' }, shoes: '#222222' };
export const DOCTOR = { name: 'Doctor', role: 'doctor', body: 'regular', skin: 'deep', hair: { type: 'bob', color: '#1a120c' },
  top: { type: 'labcoat', color: '#f3f3f0', under: '#4a7fb5' }, bottom: { type: 'pants', color: '#3a4a66' }, shoes: '#ececec', acc: ['glasses'] };
export const SCAMMER = { name: 'Scammer', role: 'stranger', body: 'regular', skin: 'tan', hair: { type: 'slick', color: '#1a120c' },
  top: { type: 'suit', color: '#2a2d3a', under: '#ffffff', tie: '#b03030' }, bottom: { type: 'pants', color: '#2a2d3a' }, shoes: '#1a1a1a', acc: ['sunglasses'] };
export const GUARD = { name: 'Guard', role: 'security guard', body: 'strong', skin: 'brown', hair: { type: 'short', color: '#1a120c' },
  top: { type: 'uniform', color: '#2f4f7a', badge: true }, bottom: { type: 'pants', color: '#22324d' }, shoes: '#1a1a1a', hat: 'officer', hatColor: '#22324d' };
const KID_TOPS = ['#c0392b', '#2e86c1', '#27ae60', '#8e44ad', '#d35400', '#16a085', '#7f8c8d', '#e67e22'];
const KID_HAIR = ['short', 'buzz', 'puffs', 'bun', 'curly', 'short', 'pigtails', 'buzz'];
/** a passer-by / pupil / friend: varied, invented */
export function extra(i, o = {}) {
  return { name: `Extra${i}`, role: 'extra', body: ['regular', 'slim', 'regular', 'strong'][i % 4], skin: ['brown', 'deep', 'brown', 'tan'][i % 4],
    hair: { type: KID_HAIR[i % 8], color: '#161010' }, top: { type: o.top || 'tee', color: o.color || KID_TOPS[i % 8] },
    bottom: { type: o.bottom || 'pants', color: o.pants || '#2b2f3a' }, shoes: '#2a2a2a' };
}
export const UNIFORM_YOU = { ...YOU, top: { type: 'uniform', color: '#3c7a4e' }, bottom: { type: 'pants', color: '#2c5a3a' } };
export const UNIFORM_ZARA = { ...ZARA, top: { type: 'uniform', color: '#3c7a4e' }, bottom: { type: 'skirt', color: '#2c5a3a' } };

// ---------------------------------------------------------------- helpers
const mat = (c, o) => toonMat(c, o);
function grp(S, name, kind, fn, outline = .006) {
  const g = new THREE.Group(); g.name = name; g.userData.kind = kind; fn(g);
  outlineAll(g, '#16100c', outline, 1.2); S.add(g); return g;
}
function mesh(g, geo, c, x = 0, y = 0, z = 0, o) { const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }
export const pos = obj => { obj.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(obj.matrixWorld); };

// ---------------------------------------------------------------- hand-built props
/** a kitchen knife, blade along +y from the grip (origin at the grip) */
export function knife(S, o = {}) {
  return grp(S, 'knife', 'knife', g => {
    mesh(g, new THREE.BoxGeometry(.03, .11, .028), '#2a1c14');
    const b = mesh(g, new THREE.BoxGeometry(.008, .2, .045), '#d9dde2', 0, .155, .006, { metal: .6, rough: .25 });
    const tip = mesh(g, new THREE.ConeGeometry(.026, .06, 4), '#d9dde2', 0, .285, .006, { metal: .6, rough: .25 }); tip.scale.set(.32, 1, 1);
    g.userData.grip = { at: [0, 0, 0], rot: [0, 0, 0] };
    if (o.at) g.position.set(...o.at); if (o.rot) g.rotation.set(...o.rot);
  }, .003);
}
/** a snake along a wavy path (lying, or o.lift draped up), green with a yellow belly band and a forked red tongue */
export function snake(S, o = {}) {
  const L = o.len || 1.3, pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(u * L - L / 2, (o.lift || 0) * Math.sin(u * Math.PI) + .04, Math.sin(u * Math.PI * (o.waves || 2.5)) * .12)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  return grp(S, 'snake', 'snake', g => {
    const tube = new THREE.TubeGeometry(curve, 80, .035, 10, false);
    const pos2 = tube.attributes.position; // taper the tail
    mesh(g, tube, o.color || '#3f8f3a');
    const end = pts[pts.length - 1];
    const head = mesh(g, new THREE.SphereGeometry(.05, 16, 12), o.color || '#3f8f3a', end.x + .02, end.y, end.z); head.scale.set(1.5, .75, 1);
    for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(.009, 8, 6), '#111111', end.x + .05, end.y + .025, end.z + s * .022);
    if (o.tongue !== false) {
      for (const s of [-1, 1]) { const t = mesh(g, new THREE.BoxGeometry(.06, .005, .005), '#d0302a', end.x + .11, end.y - .005, end.z + s * .008); t.rotation.y = s * .35; }
    }
    for (let i = 2; i < 22; i += 3) { const p = curve.getPoint(i / 24); mesh(g, new THREE.TorusGeometry(.036, .008, 6, 14), '#d8c34a', p.x, p.y, p.z).rotation.y = Math.PI / 2; }
    void pos2;
    if (o.at) g.position.set(...o.at); if (o.ry) g.rotation.y = o.ry; if (o.rot) g.rotation.set(...o.rot);
  }, .004);
}
/** a round woven basket (with snakes coiled in it when o.snakes) */
export function basket(S, o = {}) {
  const g = grp(S, 'basket', 'basket', g => {
    const r = o.r || .32;
    mesh(g, new THREE.CylinderGeometry(r, r * .82, .26, 20, 1, true), '#b8874a', 0, .13, 0, { side: THREE.DoubleSide });
    mesh(g, new THREE.CylinderGeometry(r * .82, r * .82, .02, 20), '#8d6434', 0, .01, 0);
    for (let i = 0; i < 4; i++) mesh(g, new THREE.TorusGeometry(r * (.86 + i * .045), .009, 6, 28), '#9a6c38', 0, .04 + i * .07, 0).rotation.x = Math.PI / 2;
    if (o.at) g.position.set(...o.at);
  });
  if (o.snakes) for (let i = 0; i < o.snakes; i++) {
    const s = snake(S, { len: .7, waves: 3, color: ['#3f8f3a', '#6b5a2a', '#2f6f55'][i % 3], tongue: i === 0, at: [g.position.x, g.position.y + .2 + i * .02, g.position.z], ry: i * 2.1 });
    s.scale.setScalar(.75);
  }
  return g;
}
/** a yellow danfo minibus (the kit's bus, shortened and painted), long side along z */
export function danfo(S, o = {}) {
  const b = S.prop('bus', { at: o.at || [0, 0], ry: o.ry ?? 0, color: '#f2b705', color2: '#161616', text: o.text || 'OSHODI - OBALENDE', lit: o.lit ?? false });
  b.scale.set(.82, .78, .5);
  b.traverse(m => { const c = m.material?.color; if (c && !m.userData.outline && c.r + c.g + c.b > 2.3) c.set('#e0a800'); });   // a yellow roof, not a white one
  return b;
}
/** a breathing mask on a short hose (the CO2 test), face side toward +z */
export function mask(S, o = {}) {
  return grp(S, 'mask', 'mask', g => {
    const cup = mesh(g, new THREE.SphereGeometry(.075, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#cfe6ef', 0, 0, 0, { side: THREE.DoubleSide, rough: .3 });
    cup.rotation.x = Math.PI / 2; cup.scale.set(1, 1, 1.1);
    mesh(g, new THREE.TorusGeometry(.072, .01, 8, 24), '#4a8fb0', 0, 0, .002);
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(Math.sin(u * 3) * .08, -.05 - u * .45, -.08 - u * .2)); }
    mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .018, 8, false), '#e8eef0');
    if (o.at) g.position.set(...o.at); if (o.rot) g.rotation.set(...o.rot);
    g.userData.grip = { at: [0, -.04, -.04], rot: [0, 0, 0] };
  }, .003);
}
/** a gas cylinder on the floor (CO2 tank), grey with a green band */
export function tank(S, o = {}) {
  return grp(S, 'gas tank', 'tank', g => {
    mesh(g, new THREE.CylinderGeometry(.13, .13, 1.1, 18), '#9aa3a8', 0, .55, 0, { metal: .3 });
    mesh(g, new THREE.SphereGeometry(.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#9aa3a8', 0, 1.1, 0);
    mesh(g, new THREE.CylinderGeometry(.132, .132, .12, 18), '#2f8a4a', 0, .9, 0);
    mesh(g, new THREE.CylinderGeometry(.03, .03, .12, 10), '#444444', 0, 1.28, 0);
    if (o.at) g.position.set(...o.at);
  });
}
/** a scary carnival mask hanging on a string: a pale face with black eye holes and a grin */
export function scaryMask(S, o = {}) {
  return grp(S, 'mask face', 'mask', g => {
    const f = mesh(g, new THREE.SphereGeometry(.2, 20, 16), o.color || '#e9e2cf'); f.scale.set(.85, 1.1, .45);
    for (const s of [-1, 1]) { const e = mesh(g, new THREE.SphereGeometry(.045, 12, 10), '#050505', s * .07, .05, .07); e.scale.set(1, 1.4, .4); }
    const m = mesh(g, new THREE.TorusGeometry(.07, .014, 8, 20, Math.PI), '#050505', 0, -.07, .075); m.rotation.z = Math.PI;
    mesh(g, new THREE.CylinderGeometry(.003, .003, 2, 4), '#333333', 0, 1.2, 0);
    if (o.at) g.position.set(...o.at); if (o.ry) g.rotation.y = o.ry;
  });
}
/** a hanging sheet ghost */
export function ghost(S, o = {}) {
  return grp(S, 'ghost', 'ghost', g => {
    mesh(g, new THREE.SphereGeometry(.22, 18, 14), '#ecebf2', 0, .25, 0);
    mesh(g, new THREE.ConeGeometry(.3, .75, 18, 1, true), '#ecebf2', 0, -.1, 0, { side: THREE.DoubleSide });
    for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(.035, 10, 8), '#0a0a0a', s * .07, .3, .19);
    if (o.at) g.position.set(...o.at);
  });
}

// ---------------------------------------------------------------- sets
/** the dark street (NEPA has taken light): road along z, blacked-out shops and flats both sides, one generator-lit shop,
 *  a parked danfo, a gate (home) at the near left. o.lit: the night after (same). Returns spots. */
export function street(S, o = {}) {
  S.sky('night', { stars: true, starCount: 900 });
  S.light('night', { ki: o.ki ?? .9, shadowSize: 12 });
  S.fog('#070b18', 14, 60);
  S.floor({ size: [60, 120], kind: 'asphalt', color: '#24262c', at: [0, -20] });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(2.4, .14, 120), mat('#3b3a3a')); w.position.set(s * 4.4, .07, -20); w.receiveShadow = true; S.scene.add(w); }
  // blacked-out buildings
  const names = ['MAMA CHIOMA PROVISIONS', 'GOD DEY STORES', 'BLESSED HANDS SALON', 'ABOKI SUYA SPOT', 'GLORY CHEMIST', 'FAITH TAILORING'];
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1, z = -6 - Math.floor(i / 2) * 9;
    const lit = o.gen !== false && i === 2;                         // the one shop with a generator
    const p = S.prop('shop', { at: [s * 8.2, z], ry: -s * Math.PI / 2, text: names[i], color: ['#7a6a5a', '#5a6a7a', '#6a5a6a'][i % 3], lit });
    if (lit) { const L = new THREE.PointLight('#ffd08a', 14, 9, 1.6); L.position.set(s * 5.6, 2.4, z); S.scene.add(L); }
    void p;
  }
  for (const [x, z] of [[-9, 14], [9, 12], [-9, -34], [9, -33]]) S.prop('apartment', { at: [x, z], ry: x < 0 ? Math.PI / 2 : -Math.PI / 2, lit: 0, floors: 4 });
  // home: a low wall and a gate at the near left
  S.prop('brick-wall', { at: [-5.7, 6.8], ry: Math.PI / 2, length: 5, height: 1.6, color: '#8a7f72' });
  const gate = S.prop('gate', { at: [-5.6, 3.2], ry: Math.PI / 2 });
  // the parked danfo on the right
  const bus = danfo(S, { at: [2.6, -1.5] });
  // a dead street lamp, a bin, the moon
  S.prop('street-lamp', { at: [3.9, 4], kind: 'curved', ry: -Math.PI / 2, lit: false });
  S.prop('street-bin', { at: [-3.6, -3] });
  S.fx('glow', { at: [-14, 16, -40], size: 4, color: '#cfd8ff', intensity: .6 });
  return { gate, bus, gateAt: [-4.9, 3.2] };
}

/** the shared bedroom-bathroom-kitchen home (by day / night) */
export function kitchen(S, o = {}) {
  const P = S.place('kitchen', { seed: 5, mood: o.mood || 'day', wall: o.wall || '#d9c49a' });
  return P;
}

/** the market: stalls with awnings, crates of tomatoes and peppers, the snake man with his basket on a mat */
export function market(S, o = {}) {
  S.sky('day'); S.light('day', { shadowSize: 10 });
  S.floor({ size: [50, 50], kind: 'sand', color: '#b89a6e' });
  S.fog('#e9dcc0', 18, 60);
  const cols = ['#d9472b', '#2b7fd9', '#e8b21c', '#2fa05a', '#a13fd1'];
  for (let i = 0; i < 6; i++) {
    const x = -6 + (i % 3) * 6, z = i < 3 ? -6 : -12;
    const st = new THREE.Group(); st.position.set(x + (i % 2) * .6, 0, z);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3, .08, 2), mat(cols[i % 5])); top.position.y = 2.3; top.rotation.x = .12; st.add(top);
    for (const [px, pz] of [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.3, 6), mat('#5a4330')); p.position.set(px, 1.15, pz); st.add(p); }
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2.8, .1, 1.4), mat('#8a6a48')); tb.position.y = .85; st.add(tb);
    for (let j = 0; j < 9; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat(['#d8361f', '#f2a81d', '#3a9a3a'][(i + j) % 3])); b.position.set(-1.1 + (j % 5) * .55, .97, -.3 + Math.floor(j / 5) * .5); st.add(b); }
    outlineAll(st, '#16100c', .006, 1.2); S.add(st);
  }
  for (let i = 0; i < 5; i++) S.prop('crate', { at: [-7 + i * 3.4, -2.8 - (i % 2)], fill: 'apples', ry: i * .4 });
  // the snake man's mat and basket
  const matt = new THREE.Mesh(new THREE.BoxGeometry(2.2, .02, 1.5), mat('#c99a3d')); matt.position.set(0, .01, 0); matt.receiveShadow = true; S.scene.add(matt);
  const bk = basket(S, { at: [0, .02, 0], snakes: o.snakes ?? 3 });
  if (o.sign !== false) S.info('sign', { text: 'SNAKE\nCHARMER', style: 'wood', mount: 'posts', height: .6, w: .9, h: .5, at: [-1.4, -.7], ry: .3 });
  return { basket: bk };
}

/** the haunted house at the fun fair: a dark corridor, red and green light, hanging masks and sheet ghosts */
export function haunted(S, o = {}) {
  S.room({ w: 4, d: 10, h: 3, front: 3, wall: '#1d1424', floorKind: 'wood', floor: '#2a1f1a', ceiling: true, ceilingColor: '#120c14' });
  S.light('studio', { ki: .25, fi: .08, key: '#ff4a4a', shadows: true });
  const red = new THREE.PointLight('#ff2a2a', 10, 8, 1.6); red.position.set(-1.3, 2.4, -2); S.scene.add(red);
  const grn = new THREE.PointLight('#43ff8a', 6, 7, 1.6); grn.position.set(1.4, .6, -5); S.scene.add(grn);
  for (let i = 0; i < 5; i++) scaryMask(S, { at: [(i % 2 ? 1.2 : -1.2) + (i * .13 % .3), 1.7 + (i % 3) * .15, -1 - i * 1.4], ry: (i % 2 ? -1 : 1) * .5, color: ['#e9e2cf', '#d9c3a0', '#c9d9c9'][i % 3] });
  ghost(S, { at: [.4, 2.2, -4.2] });
  S.fx('fog', { at: [0, 0, -3], size: 8, height: .5, color: '#6a5a7a', opacity: .45 });
  return {};
}

/** the roof of the block of flats: a concrete roof with a low parapet (o.edge: the edge toward +z), water tank, the city below */
export function roof(S, o = {}) {
  S.sky(o.sky || 'dusk', { sun: [-30, 8, -60] }); S.light(o.light || 'sunset', { shadowSize: 10 });
  S.fog('#e9b98a', 30, 140);
  S.floor({ size: [200, 200], kind: 'concrete', color: '#6a6660', y: -15, at: [0, 0] });
  const top = new THREE.Mesh(new THREE.BoxGeometry(10, 15, 10), mat('#a89c8c')); top.position.set(0, -7.5, -3); top.receiveShadow = true; S.scene.add(top);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(10, .05, 10), mat('#8c867c')); fl.position.set(0, .0, -3); fl.receiveShadow = true; S.scene.add(fl);
  // the parapet on three sides; the front edge (z = 2) is open on purpose: a low lip only
  for (const [w, d, x, z] of [[10, .2, 0, -8], [.2, 10, -5, -3], [.2, 10, 5, -3]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, .9, d), mat('#b0a494')); p.position.set(x, .45, z); S.scene.add(p); }
  const lip = new THREE.Mesh(new THREE.BoxGeometry(10, .12, .2), mat('#b0a494')); lip.position.set(0, .06, 2); S.scene.add(lip);
  // tank and the city around, far below
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 1.6, 18), mat('#2c4f8a')); tk.position.set(-3.4, 1.6, -6.4); S.scene.add(tk);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.8, .8, 1.8), mat('#5a5550')); stand.position.set(-3.4, .4, -6.4); S.scene.add(stand);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39, r = 14 + (i * 7 % 23), h = 4 + (i * 13 % 9);
    S.prop('apartment', { at: [Math.cos(a) * r, Math.sin(a) * r + 2], y: -15, floors: 3 + (i % 4), ry: -a, color: ['#c9b79c', '#9fb3c2', '#d1a28a', '#b9c2a0'][i % 4], lit: 0 });
    void h;
  }
  // a road and tiny cars straight below the front edge
  const road = new THREE.Mesh(new THREE.BoxGeometry(60, .02, 5), mat('#2a2b30')); road.position.set(0, -14.98, 6); S.scene.add(road);
  for (let i = 0; i < 5; i++) { const c = S.prop(i % 2 ? 'car' : 'taxi', { at: [-10 + i * 5, 5 + (i % 2) * 2], y: -15, ry: Math.PI / 2, color: ['#c0392b', '#2e86c1', '#f2b705'][i % 3] }); void c; }
  return { edgeZ: 2 };
}

/** the school hall at morning assembly: a stage at -z, rows of pupils in green uniforms facing it */
export function assembly(S, o = {}) {
  S.sky('day'); S.light('day', { shadowSize: 14 });
  S.floor({ size: [80, 80], kind: 'grass', color: '#6a9a4a' });
  const stage = new THREE.Mesh(new THREE.BoxGeometry(6, .7, 3), mat('#8a6a48')); stage.position.set(0, .35, -4); stage.castShadow = stage.receiveShadow = true; S.scene.add(stage);
  if (o.house !== false) { S.prop('house', { at: [0, -11], floors: 2, color: '#e8dcc0', roof: '#a33a2a' });
  S.info('sign', { text: 'GRACEFIELD SECONDARY SCHOOL', style: 'metal', mount: 'wall', w: 4.5, h: .5, at: [0, 3.2, -7.2] }); }
  const kids = [];
  if (o.crowd !== false) for (let r = 0; r < (o.rows || 4); r++) for (let c = 0; c < 9; c++) {
    const k = r * 9 + c;
    kids.push(S.char(extra(k, { top: 'uniform', color: '#3c7a4e', pants: k % 2 ? '#2c5a3a' : '#2c5a3a', bottom: k % 2 ? 'skirt' : 'pants' }),
      { at: [-4 + c * 1 + (r % 2) * .3, 1.5 + r * 1.1], ry: Math.PI + (k * .37 % .3 - .15), scale: .9 + (k * .13 % .12) }));
  }
  return { stage, kids, stageTop: .7 };
}

/** the clinic room: the hospital room by day, a gas tank by the bed */
export function clinic(S, o = {}) {
  const P = S.place('hospital-room', { seed: 3, mood: o.mood || 'day', wall: '#cfe3df' });
  return P;
}

/** inside the head: a small pink control room where the guard sits at his alarm panel (the amygdala metaphor) */
export function controlRoom(S, o = {}) {
  S.room({ w: 6, d: 5, h: 3, front: 2.5, wall: o.wall || '#e9a7a7', floorKind: 'tiles', floor: '#c98f8f', ceiling: true });
  S.light('interior', { ki: 1 });
  const panel = S.prop('control_panel', { at: [0, -1.4] });
  if (o.alarm) { const L = new THREE.PointLight('#ff2020', 18, 9, 1.4); L.position.set(0, 2.6, -.5); S.scene.add(L); }
  // the wall screen shows the world outside (eyes): a window
  const win = S.info('screen', { device: 'wall', w: 2.6, aspect: 16 / 9, at: [0, 1.75, -2.45], ...(o.screen || { title: 'OUTSIDE', big: 'ALL CLEAR' }) });
  return { panel, win };
}

/** reuse an earlier picture (still number k) for a later line: drawn nothing, make_video.py reads it */
export function again(spec, k) { void spec; void k; }

/** a cockroach (brown, 7 cm, six legs, two feelers), o.at [x, y, z], o.ry */
export function roach(S, o = {}) {
  return grp(S, 'cockroach', 'bug', g => {
    const b = mesh(g, new THREE.SphereGeometry(.035, 14, 10), '#5a2e14', 0, .012, 0); b.scale.set(.7, .4, 1.2);
    mesh(g, new THREE.SphereGeometry(.014, 10, 8), '#3a1c0c', 0, .012, .045);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const l = mesh(g, new THREE.BoxGeometry(.04, .003, .003), '#2a140a', s * .03, .004, -.02 + i * .02); l.rotation.y = s * (.4 - i * .4); }
    for (const s of [-1, 1]) { const f = mesh(g, new THREE.BoxGeometry(.003, .003, .07), '#2a140a', s * .012, .02, .09); f.rotation.y = s * .35; f.rotation.x = -.3; }
    if (o.at) g.position.set(...o.at); if (o.ry) g.rotation.y = o.ry; if (o.rot) g.rotation.set(...o.rot);
    g.scale.setScalar(o.scale || 1);
  }, .002);
}
/** a cartoon brain floating on a dark stage: lumpy pink hemispheres; two almonds (the amygdala) glow orange, or turn to
 *  grey stone (o.stone); o.stem lights the old alarm deep in the brainstem blue */
export function brain(S, o = {}) {
  S.sky(['#0d1630', '#1d2b55']); S.light('studio', { ki: 1.1, fi: .5 });
  const g = grp(S, 'brain', 'brain', g => {
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399, y = 1 - (i / 45) * 1.6, r = Math.sqrt(Math.max(0, 1 - y * y));
      const m = mesh(g, new THREE.SphereGeometry(.2, 14, 10), i % 3 ? '#eaa1ab' : '#e08e9a', Math.cos(a) * r * .55, .35 + y * .32, Math.sin(a) * r * .75);
      m.scale.set(1, .8, 1.2);
    }
    const stem = mesh(g, new THREE.CylinderGeometry(.09, .06, .45, 14), o.stem ? '#4aa8ff' : '#d98490', 0, -.1, -.1, o.stem ? { emissive: '#3a8cff', ei: 1.4 } : undefined);
    stem.rotation.x = .25;
    for (const s of [-1, 1]) {
      const al = mesh(g, new THREE.SphereGeometry(.06, 16, 12), o.stone ? '#8a8a86' : '#ff9a2a', s * .17, .12, .18, o.stone ? { rough: 1 } : { emissive: '#ff7a00', ei: o.dim ? .3 : 1.6 });
      al.scale.set(.75, .7, 1.35);
    }
  });
  g.position.set(0, 1.2, 0);
  // the near half is see-through so the almonds show: fade the lumps in front of them
  g.traverse(m => { if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === .2) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .34; m.material.depthWrite = false; } });
  if (!o.stone && !o.dim) S.fx('glow', { at: [0, 1.32, .18], size: .7, color: '#ffa040', intensity: .9 });
  if (o.stem) S.fx('glow', { at: [0, 1.1, -.1], size: .6, color: '#4aa8ff', intensity: .9 });
  return g;
}
/** the deep, old alarm room under the guard's room: blue-grey basement, an old brass bell and a CO2 gauge */
export function basement(S, o = {}) {
  S.room({ w: 6, d: 5, h: 2.8, front: 2.5, wall: '#3c4a5e', floorKind: 'concrete', floor: '#3a3f48', ceiling: true });
  S.light('interior', { ki: o.alarm ? .5 : .9 });
  if (o.alarm) { const L = new THREE.PointLight('#ff2020', 22, 9, 1.4); L.position.set(0, 2.3, 0); S.scene.add(L); }
  const box = S.prop('signal_box', { at: [1.6, -2] });
  const gauge = S.info('gauge', { min: 0, max: 10, value: o.co2 ?? 2, title: 'CO2', zones: [[0, 6, '#4caf50'], [6, 8, '#f2b705'], [8, 10, '#e53935']], r: .45, at: [0, 1.5, -2.4] });
  const bell = grp(S, 'alarm bell', 'bell', g => {
    mesh(g, new THREE.SphereGeometry(.22, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#c9a227', 0, 0, 0, { metal: .6, rough: .3 }).rotation.x = Math.PI / 2;
    mesh(g, new THREE.BoxGeometry(.5, .5, .04), '#5a3e2a', 0, 0, -.06);
    mesh(g, new THREE.SphereGeometry(.04, 10, 8), '#8a6a2a', 0, -.12, .12);
    g.position.set(-1.6, 1.9, -2.4);
  });
  return { gauge, bell, box };
}
