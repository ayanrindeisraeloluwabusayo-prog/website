// 10 weird things about ancient Egyptians: shared cast, sets and hand-built props for the toon engine (9:16 stills).
// Every picture is one engine shot, 2 s long, at a fixed slot (still number k starts at 1 + 2k and is photographed at
// 2 + 2k). make_video.py reads each still's timing spec (a voice line number from audio/lines.json, optionally
// "+seconds") straight from the scene files, in order. All people, places and the cat are our own inventions.
import { shot, THREE, toonMat, outlineAll } from './engine.js';
export { THREE };

let K = 0;
/** one picture: spec = '12' (voice line 12 starts) or '12+1.5'; build(S) makes the set, the people and the camera */
export function still(spec, build, o = {}) {
  const k = K++;
  shot({ t0: 1 + 2 * k, name: `still ${k} @${spec}`, captions: false, ...o, build });
}
// reuse an earlier picture: tag it with a comment tag:x in its still() call (see plan.py)
export function again(spec, tag) { void spec; void tag; }

const PI = Math.PI;
// ---------------------------------------------------------------- cast (invented people)
const LINEN = '#f1ead6', GOLD = '#e0ac3a', KOHL = '#141014';
/** an Egyptian man: linen kilt, bare chest (a tank top in his own skin colour), short black hair */
export function egyptMan(i = 0, o = {}) {
  const skin = ['brown', 'tan', 'deep', 'brown'][i % 4], hex = { brown: '#a66d43', tan: '#d29b6c', deep: '#6e4529' }[skin];
  return { name: `Man${i}`, role: 'egyptian', body: o.body || ['regular', 'strong', 'slim', 'strong'][i % 4], skin,
    hair: { type: o.hair || ['buzz', 'short', 'bald', 'buzz'][i % 4], color: '#120d0a' },
    top: { type: 'tank', color: hex }, bottom: { type: 'shorts', color: o.kilt || LINEN }, shoes: '#b08458', acc: o.acc || [] };
}
/** an Egyptian woman: white linen dress with a gold collar, a black bob wig */
export function egyptWoman(i = 0, o = {}) {
  return { name: `Woman${i}`, role: 'egyptian', body: 'slim', skin: ['tan', 'brown', 'deep'][i % 3],
    hair: { type: o.hair || 'bob', color: '#0e0a08' }, top: { type: 'dress', color: o.dress || LINEN, collar: GOLD },
    bottom: { type: 'legs', color: null }, shoes: '#b08458' };
}
export const PHARAOH = { name: 'Pharaoh', role: 'king', body: 'regular', skin: 'tan', hair: { type: 'short', color: '#120d0a' },
  top: { type: 'robe', color: LINEN, trim: GOLD }, bottom: { type: 'robe', color: LINEN }, shoes: '#c9a27a', hat: 'nemes' };
export const TUT = { ...PHARAOH, name: 'Tut', body: 'slim', skin: 'brown' };
export const CLEO = { name: 'Cleopatra', role: 'queen', body: 'slim', skin: 'warm', hair: { type: 'bob', color: '#0e0a08' },
  top: { type: 'dress', color: '#f4efe2', collar: GOLD }, bottom: { type: 'legs', color: null }, shoes: '#c9a27a' };
export const GREEK = (i = 0) => ({ name: `Greek${i}`, role: 'greek', body: ['regular', 'round', 'elder'][i % 3], skin: 'light',
  hair: { type: ['curly', 'short', 'horseshoe'][i % 3], color: i % 3 === 2 ? '#e0e0e0' : '#3a2616' },
  top: { type: 'tunic', color: ['#3f6fb0', '#b0483f', '#6a8f4a'][i % 3], belt: GOLD }, bottom: { type: 'legs', color: null },
  shoes: '#8a5a32', acc: ['beard'] });
export const HISTORIAN = { name: 'Herodotus', role: 'greek writer', body: 'elder', skin: 'light', hair: { type: 'horseshoe', color: '#dedede' },
  top: { type: 'tunic', color: '#3f6fb0', belt: '#c9a227' }, bottom: { type: 'legs', color: null }, shoes: '#8a5a32', acc: ['beard'] };
export const SCIENTIST = { name: 'Scientist', role: 'scientist', body: 'regular', skin: 'light', hair: { type: 'slick', color: '#2a1d12' },
  top: { type: 'labcoat', color: '#f6f6f1', under: '#6d8fb8', tie: '#2a3a5a' }, bottom: { type: 'pants', color: '#3a3f48' }, shoes: '#222222', acc: ['glasses'] };
export const SCIENTIST2 = { name: 'Scientist2', role: 'scientist', body: 'slim', skin: 'deep', hair: { type: 'bun', color: '#140e0a' },
  top: { type: 'labcoat', color: '#f6f6f1', under: '#b86d6d' }, bottom: { type: 'pants', color: '#2d3340' }, shoes: '#222222', acc: ['glasses-round'] };
export const DENTIST = { name: 'Dentist', role: 'dentist', body: 'round', skin: 'pale', hair: { type: 'horseshoe', color: '#7a6a5a' },
  top: { type: 'scrubs', color: '#6fb5c9' }, bottom: { type: 'scrubs', color: '#6fb5c9' }, shoes: '#eeeeee', acc: ['mustache'] };
export const DIGGER = (i = 0) => ({ name: `Digger${i}`, role: 'archaeologist', body: i % 2 ? 'slim' : 'regular', skin: ['tan', 'deep'][i % 2],
  hair: { type: i % 2 ? 'ponytail' : 'short', color: '#2a1d12' }, top: { type: 'safari', color: '#c8b27a' },
  bottom: { type: 'shorts', color: '#8a7650' }, shoes: '#5a3a22', hat: 'pith', acc: i % 2 ? [] : ['mustache'] });
export const APOTHECARY = { name: 'Apothecary', role: 'european pharmacist', body: 'round', skin: 'pale', hair: { type: 'horseshoe', color: '#5a3c22' },
  top: { type: 'tunic', color: '#4b2f4f', belt: '#2a1a12' }, bottom: { type: 'pants', color: '#2a2a33' }, shoes: '#2a1a12', acc: ['beard'] };
export const NOBLE = { name: 'Noble', role: 'european noble', body: 'regular', skin: 'pale', hair: { type: 'wavy', color: '#c9b48a' },
  top: { type: 'suit', color: '#7a1f2b', under: '#f3ecd8', tie: '#f3ecd8' }, bottom: { type: 'pants', color: '#2a1a1e' }, shoes: '#1a1212' };

// ---------------------------------------------------------------- helpers
const mat = (c, o) => toonMat(c, o);
export const tmat = mat;
function grp(S, name, kind, fn, outline = .006) {
  const g = new THREE.Group(); g.name = name; g.userData.kind = kind; fn(g);
  outlineAll(g, '#1a120c', outline, 1.2); S.add(g); return g;
}
function mesh(g, geo, c, x = 0, y = 0, z = 0, o) { const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }
const place = (g, o) => { if (o.at) g.position.set(...o.at); if (o.ry) g.rotation.y = o.ry; if (o.rot) g.rotation.set(...o.rot); if (o.scale) g.scale.setScalar(o.scale); return g; };
export const pos = obj => { obj.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(obj.matrixWorld); };

// ---------------------------------------------------------------- hand-built props
/** a headrest: a curved cradle on a pillar on a foot (o.stone for grey stone; default wood). ~0.22 m tall, cradle along x */
export function headrest(S, o = {}) {
  const c = o.stone ? '#bdb6a6' : '#9a6334', c2 = o.stone ? '#a8a090' : '#7a4a24';
  return place(grp(S, 'headrest', 'headrest', g => {
    mesh(g, new THREE.BoxGeometry(.24, .025, .08), c2, 0, .012, 0);
    mesh(g, new THREE.CylinderGeometry(.03, .04, .12, 12), c, 0, .085, 0);
    const cr = mesh(g, new THREE.TorusGeometry(.12, .025, 10, 24, PI), c, 0, .205, 0); cr.rotation.z = PI; cr.scale.set(1, .55, 1.6);
  }, .004), o);
}
/** a sandy cat (our mascot): sitting (default) or o.lying on its side asleep; o.sign: a little papyrus sign it holds up */
export function cat(S, o = {}) {
  const c = o.color || '#d9a457', c2 = '#b27a35';
  const g = grp(S, 'cat', 'cat', g => {
    const lying = !!o.lying;
    const body = mesh(g, new THREE.SphereGeometry(.16, 18, 14), c, 0, lying ? .1 : .17, 0); body.scale.set(lying ? 1.5 : .9, lying ? .7 : 1.15, lying ? .9 : 1);
    const hx = lying ? .26 : 0, hy = lying ? .12 : .4, hz = lying ? .02 : .04;
    const head = mesh(g, new THREE.SphereGeometry(.11, 18, 14), c, hx, hy, hz); head.scale.set(1.05, .95, .95);
    for (const s of [-1, 1]) {
      const e = mesh(g, new THREE.ConeGeometry(.045, .09, 4), c, hx + s * .065, hy + .1, hz - .01); e.rotation.z = -s * .25;
      if (!lying) {
        const eye = mesh(g, new THREE.SphereGeometry(.024, 12, 10), '#f6f0d0', hx + s * .04, hy + .015, hz + .09);
        mesh(g, new THREE.SphereGeometry(.012, 10, 8), '#16120c', hx + s * .04, hy + .015, hz + .11);
        void eye;
      } else mesh(g, new THREE.BoxGeometry(.04, .006, .01), '#16120c', hx + s * .04, hy + .02, hz + .1);
    }
    mesh(g, new THREE.SphereGeometry(.014, 8, 6), '#d97a7a', hx, hy - .02, hz + .105);
    for (let i = 0; i < 3; i++) mesh(g, new THREE.TorusGeometry(.1, .012, 6, 16, PI * .5), c2, 0, lying ? .1 : .2 - i * .07, -.13).rotation.set(0, PI / 2, 0);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector3(lying ? -.22 - u * .2 : .12 + Math.sin(u * 2) * .08, lying ? .06 : .03 + u * .25, -.1 + Math.sin(u * 3) * .05)); }
    mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .022, 8, false), c);
    if (o.collar !== false) mesh(g, new THREE.TorusGeometry(.075, .012, 8, 20), '#2f7fb0', hx, hy - .08, hz).rotation.x = PI / 2 - (lying ? 0 : .2);
  }, .004);
  place(g, o);
  if (o.sign) {
    const p = g.position;
    S.info('sign', { text: o.sign, style: 'wood', mount: 'pole', height: .42 * (o.scale || 1) + p.y, w: .5 * (o.scale || 1), h: .26 * (o.scale || 1),
      color: '#e8d9a8', textColor: '#3a2412', at: [p.x + .34 * (o.scale || 1), p.z - .05], ry: o.ry || 0 });
  }
  return g;
}
/** a tall beer jar (pointed foot), o.at, o.scale; ~0.45 m */
export function beerJar(S, o = {}) {
  const pts = [[0, 0], [.05, .03], [.11, .14], [.13, .26], [.11, .36], [.07, .4], [.075, .44]].map(([x, y]) => new THREE.Vector2(x, y));
  return place(grp(S, 'beer jar', 'jar', g => {
    mesh(g, new THREE.LatheGeometry(pts, 20), o.color || '#b8683a');
    mesh(g, new THREE.TorusGeometry(.115, .008, 6, 20), '#7a3f1c', 0, .3, 0).rotation.x = PI / 2;
  }, .004), o);
}
/** a cone loaf of bread (bedja bread), ~0.2 m */
export function coneBread(S, o = {}) {
  return place(grp(S, 'bread', 'bread', g => {
    const b = mesh(g, new THREE.ConeGeometry(.07, .2, 14), '#c98a43', 0, .1, 0); b.rotation.x = o.lie ? PI / 2 : 0;
  }, .003), o);
}
/** a stone block on a wooden sledge with a rope (pulled toward +x) */
export function block(S, o = {}) {
  return place(grp(S, 'stone block', 'block', g => {
    for (const z of [-.45, .45]) mesh(g, new THREE.BoxGeometry(2, .1, .12), '#8a5a2e', 0, .05, z);
    mesh(g, new THREE.BoxGeometry(1.5, 1, 1.1), '#d8c08a', 0, .6, 0);
    const pts = [new THREE.Vector3(1, .2, 0), new THREE.Vector3(2.2, .9, 0), new THREE.Vector3(4.5, 1.05, 0)];
    mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .025, 6, false), '#c9a46a');
  }), o);
}
/** a small kohl pot with its stick, ~8 cm */
export function kohlPot(S, o = {}) {
  return place(grp(S, 'kohl pot', 'kohl', g => {
    const pts = [[0, 0], [.025, .002], [.032, .03], [.02, .06], [.022, .07]].map(([x, y]) => new THREE.Vector2(x, y));
    mesh(g, new THREE.LatheGeometry(pts, 16), '#3a7f8a');
    const st = mesh(g, new THREE.CylinderGeometry(.004, .004, .12, 6), '#3a2a1a', .01, .09, 0); st.rotation.z = -.2;
    g.userData.grip = { at: [0, .03, 0], rot: [0, 0, 0] };
  }, .002), o);
}
/** a hand mirror (polished bronze disc on a handle), grip at the handle */
export function handMirror(S, o = {}) {
  return place(grp(S, 'mirror', 'mirror', g => {
    mesh(g, new THREE.CylinderGeometry(.008, .01, .1, 8), '#7a4a24', 0, .05, 0);
    const d = mesh(g, new THREE.CylinderGeometry(.07, .07, .008, 24), '#e3b55a', 0, .17, 0, { metal: .7, rough: .25 }); d.rotation.x = PI / 2;
    g.userData.grip = { at: [0, .03, 0], rot: [0, 0, 0] };
  }, .002), o);
}
/** a cloth grain bag (barley or wheat), o.sprout: green shoots out of the top, o.label: 'BARLEY' */
export function grainBag(S, o = {}) {
  const g = place(grp(S, 'grain bag', 'bag', g => {
    const b = mesh(g, new THREE.SphereGeometry(.16, 16, 12), o.color || '#cdb488', 0, .15, 0); b.scale.set(1, 1.1, .9);
    mesh(g, new THREE.CylinderGeometry(.06, .09, .08, 12), o.color || '#cdb488', 0, .33, 0);
    mesh(g, new THREE.TorusGeometry(.065, .01, 6, 16), '#7a5a3a', 0, .32, 0).rotation.x = PI / 2;
    if (o.sprout) for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = .02 + (i % 3) * .015, h = .1 + (i * 7 % 5) * .03;
      const s = mesh(g, new THREE.ConeGeometry(.008, h, 5), '#5fb53a', Math.cos(a) * r, .37 + h / 2, Math.sin(a) * r); s.rotation.set(Math.sin(a) * .3, 0, Math.cos(a) * .3);
    }
  }, .004), o);
  if (o.label) S.info('tag', { text: o.label, color: '#f3e7c4', textColor: '#3a2412', w: .22, h: .08, string: false, at: [g.position.x, .15, g.position.z + .16] });
  return g;
}
/** a rack of walking sticks leaning on a wall: o.n sticks along x, gold knobs (Tutankhamun's tomb) */
export function sticks(S, o = {}) {
  const n = o.n || 14;
  return place(grp(S, 'walking sticks', 'sticks', g => {
    mesh(g, new THREE.BoxGeometry(n * .14 + .2, .08, .2), '#6a4220', 0, .04, 0);
    for (let i = 0; i < n; i++) {
      const x = -n * .07 + i * .14 + .07, lean = (i % 3 - 1) * .05;
      const s = mesh(g, new THREE.CylinderGeometry(.014, .016, 1.25, 8), ['#8a5a2a', '#6a3e1a', '#a87a3a'][i % 3], x, .66, -.05); s.rotation.z = lean;
      mesh(g, new THREE.SphereGeometry(.035, 10, 8), i % 4 === 0 ? '#3a6fb0' : GOLD, x - lean * .62, 1.3, -.05, { metal: .5, rough: .3 });
    }
  }, .003), o);
}
/** one walking stick to hold (gold knob up), grip near the top */
export function stick(S, o = {}) {
  return place(grp(S, 'walking stick', 'stick', g => {
    mesh(g, new THREE.CylinderGeometry(.014, .016, 1.1, 8), '#8a5a2a', 0, -.45, 0);
    mesh(g, new THREE.SphereGeometry(.035, 10, 8), GOLD, 0, .12, 0, { metal: .5, rough: .3 });
    g.userData.grip = { at: [0, 0, 0], rot: [0, 0, 0] };
  }, .003), o);
}
/** a wrapped mummy lying along x (head at +x), ~1.7 m */
export function mummy(S, o = {}) {
  return place(grp(S, 'mummy', 'mummy', g => {
    const b = mesh(g, new THREE.CapsuleGeometry(.2, 1.2, 8, 16), '#d8ccaa', 0, .2, 0); b.rotation.z = PI / 2; b.scale.set(1, 1, .8);
    mesh(g, new THREE.SphereGeometry(.17, 16, 12), '#d8ccaa', .8, .24, 0);
    for (let i = 0; i < 9; i++) { const t = mesh(g, new THREE.TorusGeometry(.2, .012, 6, 20), '#b9ab86', -.6 + i * .16, .2, 0); t.rotation.y = PI / 2; t.scale.set(.8, 1, 1); }
  }), o);
}
/** a stone mortar with brown powder and a pestle */
export function mortar(S, o = {}) {
  return place(grp(S, 'mortar', 'mortar', g => {
    const pts = [[0, 0], [.12, 0], [.14, .1], [.13, .14], [.11, .14], [.1, .06], [0, .06]].map(([x, y]) => new THREE.Vector2(x, y));
    mesh(g, new THREE.LatheGeometry(pts, 20), '#9a948a');
    mesh(g, new THREE.CylinderGeometry(.1, .1, .02, 18), '#5a3a22', 0, .1, 0);
    const p = mesh(g, new THREE.CylinderGeometry(.022, .03, .22, 10), '#7a746a', .04, .18, 0); p.rotation.z = -.5;
  }, .003), o);
}
/** a soft modern pillow (the joke), o.at */
export function softPillow(S, o = {}) {
  return place(grp(S, 'pillow', 'pillow', g => {
    const p = mesh(g, new THREE.SphereGeometry(.25, 20, 14), '#f4f4fa', 0, 0, 0); p.scale.set(1.3, .45, .8);
    g.userData.grip = { at: [0, 0, 0], rot: [0, 0, 0] };
  }, .004), o);
}
/** ingredients on a cloth: rock salt (white lumps), mint (green leaves), a purple iris flower, a bowl of pepper */
export function recipe(S, o = {}) {
  return place(grp(S, 'toothpaste ingredients', 'recipe', g => {
    mesh(g, new THREE.BoxGeometry(1, .01, .5), '#efe3c4', 0, .005, 0);
    for (let i = 0; i < 6; i++) mesh(g, new THREE.DodecahedronGeometry(.035), '#f4f4f0', -.38 + (i % 3) * .06, .04, -.08 + Math.floor(i / 3) * .07);
    for (let i = 0; i < 5; i++) { const l = mesh(g, new THREE.SphereGeometry(.05, 10, 8), '#4fa84a', -.12 + i * .045, .02, .02 + (i % 2) * .05); l.scale.set(1, .2, .5); l.rotation.y = i; }
    for (let i = 0; i < 3; i++) { const p = mesh(g, new THREE.SphereGeometry(.05, 10, 8), '#7a4fc0', .16 + Math.cos(i * 2.1) * .04, .05, Math.sin(i * 2.1) * .04); p.scale.set(1, .35, .6); p.rotation.y = i * 2.1; }
    mesh(g, new THREE.CylinderGeometry(.008, .008, .12, 6), '#4a8a3a', .16, .02, .07).rotation.x = PI / 2;
    const bw = mesh(g, new THREE.CylinderGeometry(.08, .05, .05, 16), '#b06a3a', .36, .03, 0);
    mesh(g, new THREE.CylinderGeometry(.07, .07, .01, 16), '#2a2420', .36, .055, 0); void bw;
  }, .003), o);
}
/** a row of small clay pots with seedlings (the 1963 test), o.sprouted: indexes that sprouted */
export function seedPots(S, o = {}) {
  const n = o.n || 10, up = new Set(o.sprouted || [0, 1, 2, 4, 5, 7, 8]);
  return place(grp(S, 'seed pots', 'pots', g => {
    for (let i = 0; i < n; i++) {
      const x = (i % 5) * .16 - .32, z = Math.floor(i / 5) * .17;
      mesh(g, new THREE.CylinderGeometry(.06, .045, .09, 12), '#b9653a', x, .045, z);
      mesh(g, new THREE.CylinderGeometry(.055, .055, .01, 12), '#4a3020', x, .088, z);
      if (up.has(i)) for (let j = 0; j < 4; j++) { const s = mesh(g, new THREE.ConeGeometry(.006, .09, 5), '#5fb53a', x + Math.cos(j * 1.6) * .015, .14, z + Math.sin(j * 1.6) * .015); s.rotation.z = Math.cos(j * 1.6) * .25; }
    }
  }, .003), o);
}

// ---------------------------------------------------------------- sets
/** the Giza plateau: sand dunes, three pyramids on the horizon (o.mood day | warm), o.pyramids false to drop them */
export function giza(S, o = {}) {
  const P = S.place('desert', { kind: 'dunes', mood: o.mood || 'day', seed: o.seed || 4 });
  // drop the desert's skull, bones, road sign and dead tree (not our story); o.rocks false also clears the rocks
  for (const [k, v] of Object.entries(P.props || {})) if (/skull|bones|sign|tree/.test(k) || (o.rocks === false && /rock|boulder/.test(k))) v.visible = false;
  S.scene.traverse(m => { if (/skull|bones|dead-tree|^sign$/i.test(m.name || '')) m.visible = false; });
  if (o.pyramids !== false) {
    S.prop('pyramid', { at: [-14, -42], size: 34, ry: .1 });
    S.prop('pyramid', { at: [16, -55], size: 30, ry: -.1 });
    S.prop('pyramid', { at: [2, -78], size: 22 });
  }
  return P;
}
/** a mud-brick Egyptian house room: warm plaster walls with a painted band, a reed mat, a low bed with a headrest */
export function house(S, o = {}) {
  S.room({ w: 6, d: 5, h: 3, front: 2.5, wall: '#d9b98a', wallKind: 'plaster', floorKind: 'tiles', floor: '#b88a5a', ceiling: true, ceilingColor: '#7a5a3a' });
  S.light(o.light || 'interior', { ki: 1.1, key: '#ffd9a0' });
  const band = new THREE.Mesh(new THREE.BoxGeometry(6, .18, .02), mat('#2f7fb0')); band.position.set(0, 2.2, -2.48); S.scene.add(band);
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(6, .08, .02), mat('#c0392b')); band2.position.set(0, 2.05, -2.48); S.scene.add(band2);
  const win = new THREE.Mesh(new THREE.BoxGeometry(.7, .5, .03), mat('#ffe8b0', { emissive: '#ffd98a', ei: .9 })); win.position.set(1.6, 2.0, -2.47); S.scene.add(win);
  const bed = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, .12, .85), mat('#8a5a2e')); frame.position.set(0, .42, 0); bed.add(frame);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.8, .08, .78), mat('#efe6cc')); mattress.position.set(0, .52, 0); bed.add(mattress);
  for (const [x, z] of [[-.85, -.36], [.85, -.36], [-.85, .36], [.85, .36]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .42, 8), mat('#6a4220')); l.position.set(x, .21, z); bed.add(l); }
  bed.position.set(o.bedX ?? -.6, 0, o.bedZ ?? -1.4); S.add(bed);
  if (o.headrest !== false) headrest(S, { at: [bed.position.x + .62, .56, bed.position.z], ry: PI / 2, stone: o.stone });
  S.prop('pot', { at: [2.1, -1.9], scale: 1.4 }); beerJar(S, { at: [2.4, 0, -1.4] }); beerJar(S, { at: [2.15, 0, -1.2], scale: .8 });
  S.prop('stool', { at: [1.2, -1.6] });
  return { bed, bedTop: .56 };
}
/** a royal tomb corridor: dark painted walls, torches, a sarcophagus (o.sarcophagus false to drop it) */
export function tomb(S, o = {}) {
  S.room({ w: 5, d: 8, h: 3.2, front: 3, wall: '#c9a56a', wallKind: 'plaster', floorKind: 'concrete', floor: '#8a7250', ceiling: true, ceilingColor: '#1d2b55' });
  S.light('interior', { ki: .85, key: '#ffb060' });
  for (const [x, z] of [[-2.45, -1], [2.45, -1], [-2.45, -3.5], [2.45, -3.5]]) S.prop('wall-torch', { at: [x, z], ry: x < 0 ? PI / 2 : -PI / 2 });
  // painted wall bands + simple figures (rows of coloured blocks)
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(.02, .5, .22), mat(['#2f7fb0', '#c0392b', '#3a8a4a', '#1a1a1a'][i % 4])); f.position.set(s * 2.48, 1.6, -i * .7 + .5); S.scene.add(f);
  }
  const band = new THREE.Mesh(new THREE.BoxGeometry(5, .2, .02), mat('#e0ac3a')); band.position.set(0, 2.5, -4.98); S.scene.add(band);
  if (o.sarcophagus !== false) S.prop('sarcophagus', { at: [0, -3.6], ry: PI / 2 });
  return {};
}
/** a busy 1600s European apothecary shop: wood walls, shelves of jars, a counter, candles */
export function apothecary(S, o = {}) {
  S.room({ w: 6, d: 5, h: 3, front: 2.5, wall: '#5a3d28', wallKind: 'wood', floorKind: 'wood', floor: '#3a2618', ceiling: true, ceilingColor: '#2a1a10' });
  S.light('interior', { ki: .8, key: '#ffc078' });
  for (const x of [-1.6, 0, 1.6]) S.prop('shelf', { at: [x, -2.3], seed: x * 3 + 5 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, .95, .7), mat('#6a4224')); counter.position.set(0, .475, -.6); counter.castShadow = counter.receiveShadow = true; S.add(counter);
  S.prop('candle', { at: [-1, -.6], y: .95 }); S.prop('candle', { at: [1.1, -.75], y: .95 });
  for (let i = 0; i < 4; i++) S.prop('jar', { at: [.55 + i * .16, -.5], y: .95, kind: ['honey', 'jam', 'pickles', 'honey'][i], text: ['MUMIA', 'SALT', 'HERBS', 'MUMIA'][i] });
  return { counterTop: .95 };
}
/** the Moon: grey dust, craters, the Earth in a black sky (o.flag) */
export function moon(S, o = {}) {
  S.sky('space'); S.light('space');
  S.floor({ size: [120, 120], kind: 'concrete', color: '#9a9a9a' });
  S.prop('crater', { at: [3, -6], r: 2.5 }); S.prop('crater', { at: [-6, -12], r: 4 }); S.prop('moon-rocks', { at: [-1.6, -1.2] });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 24), mat('#3f7fd0', { emissive: '#2a5aa0', ei: .5 })); earth.position.set(-14, 16, -70); S.scene.add(earth);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), mat('#5fae5a', { emissive: '#3a7a3a', ei: .4 })); c.position.set(-14 + Math.cos(i) * 3.6, 16 + Math.sin(i * 1.7) * 3.2, -64.5); c.scale.set(1, .7, .2); S.scene.add(c); }
  if (o.flag !== false) S.prop('space-flag', { at: [1.2, -1.6], colors: ['#f2f2f2', '#2f7fb0'], text: 'MOON 1969' });
  return {};
}
