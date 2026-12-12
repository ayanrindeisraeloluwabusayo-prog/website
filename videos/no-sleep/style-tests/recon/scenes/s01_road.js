// Style test: the "What if you could never sleep again?" cold open as a clay 3D reconstruction (studio look).
// Same script and voice as the Blender test. The car is built here from clay blocks (a cutaway, no roof, so the two people
// read); the road slides past it. People are the engine's mannequins: 'main' (you) and 'witness' (Zara).
import { shot, cue, THREE, tag, timecard, chapter, big, headline, pathline, sfx, MAT } from '../engine.js';
import { mesh, box } from '../models.js';
import { figure } from '../lib/figures.js';
import { sitOn } from '../lib/props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SPEED = 14;
const T = { hands: cue('hands', 1.6), sister: cue('sister', 3.1), slept: cue('slept', 6.1), fine: cue('fine', 8.3),
  road: cue('road', 9.3), one: cue('One', 10.6), two: cue('Two', 11.8), three: cue('Three', 12.8), asleep: cue('asleep', 14.4),
  idea: cue('idea', 16.8), what: cue('what', 18.0), wrong: cue('wrong', 22.4), sis2: cue('sister', 24.6), proves: cue('proves', 25.8) };
const DRIVER = [.38, .66, -.05], PASS = [-.38, .66, -.05], WHEEL = V(.38, 1.04, .42);

function road(S) {
  S.studio({ floor: false, near: .05, far: 220, area: 6, key: [-6, 12, 8], fog: [40, 160] });
  S.sky('#cfd4d8', '#e6e4df');
  const g = new THREE.Group(); S.scene.add(g);
  mesh(new THREE.BoxGeometry(60, .04, 400), MAT.clay, [0, -.02, 0], [0, 0, 0], g);                 // the ground
  mesh(new THREE.BoxGeometry(7.6, .03, 400), MAT.clay3, [-.4, .0, 0], [0, 0, 0], g);              // the road
  mesh(new THREE.BoxGeometry(.14, .01, 400), MAT.clay2, [-4.0, .02, 0], [0, 0, 0], g);            // edge line
  mesh(new THREE.BoxGeometry(.14, .01, 400), MAT.clay2, [3.2, .02, 0], [0, 0, 0], g);
  const dashes = [], lamps = [];
  for (let i = 0; i < 40; i++) dashes.push(mesh(new THREE.BoxGeometry(.14, .012, 2.2), MAT.clay2, [-.4, .022, 0], [0, 0, 0], g));
  for (let i = 0; i < 10; i++) { const L = new THREE.Group(); g.add(L);
    mesh(new THREE.CylinderGeometry(.07, .09, 5, 10), MAT.clay2, [0, 2.5, 0], [0, 0, 0], L);
    mesh(new THREE.BoxGeometry(1.3, .08, .1), MAT.clay2, [.6, 4.95, 0], [0, 0, 0], L);
    mesh(new THREE.BoxGeometry(.5, .12, .22), MAT.clay2, [1.15, 4.86, 0], [0, 0, 0], L);
    L.position.x = -5.2; lamps.push(L); }
  const wrap = (z, L) => ((z % L) + L) % L;
  S.tick(t => { const run = t * SPEED;
    dashes.forEach((d, i) => { d.position.z = 60 - wrap(i * 6 + run, 240); });
    lamps.forEach((L, i) => { L.position.z = 60 - wrap(i * 24 + run, 240); }); });
  return g;
}

function car(S, drift = () => 0) {
  const g = new THREE.Group(); g.name = 'the car'; S.scene.add(g);
  const add = (geo, m, p) => mesh(geo, m, p, [0, 0, 0], g);
  add(box(1.8, .5, 4.2, .1), MAT.clay2, [0, .45, 0]);                       // body
  add(box(1.76, .26, 1.25, .08), MAT.clay2, [0, .82, 1.45]);                // bonnet
  add(box(1.76, .26, .9, .08), MAT.clay2, [0, .82, -1.65]);                 // boot
  add(box(1.7, .24, .36, .05), MAT.dark, [0, .94, .78]);                    // dashboard
  for (const x of [DRIVER[0], PASS[0]]) {
    add(box(.5, .12, .5, .04), MAT.clay3, [x, .6, -.05]);                  // seat cushion
    const b = add(box(.5, .72, .12, .04), MAT.clay3, [x, 1.0, -.38]); b.rotation.x = -.12;   // backrest
  }
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.18, .022, 10, 32), MAT.dark);
  wheel.position.copy(WHEEL); wheel.rotation.x = -.45; g.add(wheel);
  for (const [x, z] of [[.86, 1.3], [-.86, 1.3], [.86, -1.3], [-.86, -1.3]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .22, 24), MAT.dark); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); g.add(w);
  }
  const you = figure('main', { parent: g, name: 'you' });
  const zara = figure('witness', { parent: g, name: 'Zara', height: 1.58 });
  sitOn(S, you, { at: DRIVER, face: 0 }); sitOn(S, zara, { at: PASS, face: 0 });
  const wl = V(WHEEL.x + .15, WHEEL.y + .03, WHEEL.z - .04), wr = V(WHEEL.x - .15, WHEEL.y + .03, WHEEL.z - .04);
  S.tick(t => {
    g.position.x = drift(t);
    you.act('sit', { t }); zara.act('sit', { t });
    g.updateMatrixWorld(true);
    you.handTo('L', g.localToWorld(wl.clone()), { curl: .7 }); you.handTo('R', g.localToWorld(wr.clone()), { curl: .7 });
  });
  S.collide = { bodies: () => [{ name: 'you', caps: you.caps() }, { name: 'Zara', caps: zara.caps() }], solids: [] };
  return { g, you, zara, wheel };
}
const head = f => { let b = null; try { b = f.bone('head') || f.bone('Head'); } catch (e) { b = null; }
  return b ? b.getWorldPosition(V(0, 0, 0)) : f.root.getWorldPosition(V(0, 0, 0)).add(V(0, .75, 0)); };

// ---- 1. three a.m.: the car on the empty road ----
shot({ t0: 0, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: 0, p: [6, 3.2, 9], l: [0, .8, 0], fov: 34 }, { t: T.hands, p: [5, 2.6, 7.2], l: [0, .9, 0], fov: 34 }]);
  S.over(chapter('Tonight', 'Hour 48', { t0: .1, t1: 1.3 }));
  S.over(timecard('3:00 AM', 'An empty road', { t0: .2 }));
  S.subject = st.g; return st;
} });

// ---- 2. your hands are on the wheel ----
shot({ t0: T.hands - .1, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [.9, 1.45, 1.35], l: [.38, 1.02, .4], fov: 34 }, { t: T.sister, p: [.8, 1.4, 1.15], l: [.38, 1.02, .4], fov: 34 }]);
  S.over(tag(s => s.proj(st.wheel.getWorldPosition(V(0, 0, 0))), 'HANDS ON THE WHEEL', 'ten and two', { t0: T.hands + .2, line: true, dx: 380, dy: -300 }));
  return st;
} });

// ---- 3. your little sister is asleep in the passenger seat ----
shot({ t0: T.sister - .5, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [-1.9, 1.7, 1.8], l: [-.38, 1.05, -.1], fov: 32 }, { t: T.slept, p: [-1.7, 1.6, 1.5], l: [-.38, 1.05, -.1], fov: 32 }]);
  S.over(tag(s => s.proj(head(st.zara)), 'ZARA, 14', 'asleep in the passenger seat', { t0: T.sister + .3, line: true, dx: -260, dy: -160 }));
  return st;
} });

// ---- 4. you haven't slept in forty-eight hours ----
shot({ t0: T.slept - .3, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [1.6, 1.7, 2.6], l: [.38, 1.1, -.05], fov: 30 }, { t: T.fine, p: [1.4, 1.6, 2.2], l: [.38, 1.1, -.05], fov: 30 }]);
  S.over(big(t => t < cue('48', 6.4) ? '' : '48', 'HOURS AWAKE', { x: 1500, y: 300, t0: cue('48', 6.4) }));
  return st;
} });

// ---- 5. and you feel... fine ----
shot({ t0: T.fine - .9, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [0, 1.75, 4.6], l: [0, 1.05, 0], fov: 32 }, { t: T.road, p: [0, 1.7, 4.0], l: [0, 1.05, 0], fov: 32 }]);
  return st;
} });

// ---- 6. then the road disappears (over your shoulder, into black) ----
shot({ t0: T.road - .3, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [.15, 1.62, -1.3], l: [.3, .9, 12], fov: 40 }, { t: T.one, p: [.15, 1.6, -.9], l: [.3, .9, 12], fov: 40 }]);
  return st;
} });

// ---- 7. one second. two. three. (black: the seconds counted) ----
shot({ t0: T.road + 1.0, trans: 'black', flat: true, build(S) {
  S.recon = false;
  S.over(big(t => t < T.two ? '1' : t < T.three ? '2' : '3', 'SECONDS ASLEEP', { x: 960, y: 520, t0: T.one - .05 }));
  sfx('heartbeat', T.one, { dur: 2.6, gain: -10 });
  return {};
} });

// ---- 8. you were asleep. with your eyes open (from above: the drift across the lane, drawn) ----
const DRIFT = t => t < 13.65 ? 0 : -1.4 * Math.max(0, 1 - (t - 13.65) / 2.2) ** 2;
shot({ t0: 13.62, trans: 'flash', build(S) {
  road(S); const st = car(S, DRIFT);
  S.camera([{ t: S.t0, p: [0, 14, 4], l: [0, 0, -.5], fov: 34 }, { t: T.idea, p: [0, 12, 3.4], l: [0, 0, -.5], fov: 34 }]);
  const pts = []; for (let i = 0; i <= 24; i++) pts.push(V(-1.4 * (1 - i / 24) ** 2, .05, 18 - i * .75));
  S.over(pathline(pts, { t0: S.t0 + .1, dur: 1.2, color: '#c9343a', width: 5, dash: [10, 8] }));
  S.over(tag(s => s.proj(V(-1.4, .1, 18)), 'LANE DRIFT', '3 seconds asleep, eyes open', { t0: T.asleep, line: true, dx: -320, dy: -120 }));
  sfx('horn', 13.65, { gain: -4 });
  return st;
} });

// ---- 9. and you had no idea ----
shot({ t0: T.idea - .7, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [1.3, 1.6, 2.0], l: [.38, 1.12, -.05], fov: 28 }, { t: T.what, p: [1.15, 1.55, 1.7], l: [.38, 1.12, -.05], fov: 28 }]);
  return st;
} });

// ---- 10. so what if you could never sleep again? (pull up and away) ----
shot({ t0: T.what - .4, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [3, 3, 7], l: [0, .8, 0], fov: 34 }, { t: T.what + 2.2, p: [9, 11, 22], l: [0, .5, -4], fov: 34 }]);
  S.over(headline('So what if you could never sleep again?', { t0: T.what - .1, t1: T.what + 1.9, size: 84, y: 230, color: '#1d1f22' }));
  return st;
} });

// ---- 11. you'll find out you were wrong about one thing ----
shot({ t0: 19.65, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [1.8, 1.65, 2.8], l: [.38, 1.12, -.05], fov: 28 }, { t: T.sis2, p: [1.2, 1.55, 1.9], l: [.38, 1.12, -.05], fov: 28 }]);
  S.over(tag(s => s.proj(head(st.you)), 'YOU', 'wrong about one thing', { t0: T.wrong, line: true, dx: 200, dy: -170 }));
  return st;
} });

// ---- 12. and your sister will be the one who proves it ----
shot({ t0: T.sis2 - .55, trans: 'cut', build(S) {
  road(S); const st = car(S);
  S.camera([{ t: S.t0, p: [-1.7, 1.6, 2.3], l: [-.38, 1.08, -.05], fov: 28 }, { t: 28.5, p: [-1.2, 1.5, 1.6], l: [-.38, 1.08, -.05], fov: 28 }]);
  S.over(tag(s => s.proj(head(st.zara)), 'ZARA', 'the proof', { t0: T.proves, line: true, dx: -240, dy: -160 }));
  return st;
} });
