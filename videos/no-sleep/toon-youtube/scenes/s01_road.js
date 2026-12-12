// The cold open, lines 1-9: "Three a.m. ... One second. Two. Three."
import { shot, THREE } from '../engine.js';
import { YOU, ZARA, DRIVER, PASSENGER, WHEEL, cabin, nightRoad } from '../models.js';
const F = 1 / 30;

// both of them in the car, already seated; you hold the wheel, Zara sleeps against the window
function inCar(S, o = {}) {
  nightRoad(S); S.light('night', { ki: .6, fi: .5 });
  const C = cabin(S);
  const you = S.char(YOU, { face: o.youFace || 'neutral' });
  you.sit(DRIVER, S.t0 - 3, { ry: 0, quick: true });
  const w = new THREE.Vector3(...WHEEL);
  you.reach([w.x + .15, w.y + .04, w.z - .05], S.t0 - 2, { side: 'L', stay: true, look: false, grip: 'hold' });
  you.reach([w.x - .15, w.y + .04, w.z - .05], S.t0 - 2, { side: 'R', stay: true, look: false, grip: 'hold' });
  const zara = S.char(ZARA, { face: 'asleep', scale: .88 });
  zara.sit(PASSENGER, S.t0 - 3, { ry: 0, quick: true });
  zara.headTo([-1.3, 1.05, -.3], S.t0 - 2); zara.react(S.t0 - 2, { hold: 99, side: 1 });
  return { C, you, zara };
}

// ---- 1: three a.m. on the dashboard clock ----
shot({ t0: 0, build(S) {
  const { C, you, zara } = inCar(S);
  const clock = S.info('led', { text: '3:00', style: 'seg', color: '#ff4a3a', mount: 'none', at: [0, 1.1, .9], ry: Math.PI, scale: .22 });
  S.camera('keys', { keys: [{ t: 0, p: [.22, 1.34, -.05], l: [0, 1.12, .9], fov: 40 }, { t: S.t1, p: [.14, 1.28, .2], l: [0, 1.12, .9], fov: 36 }], ease: 'outSine' });
  S.subject = clock;
  S.sfx('tick', S.at('.m.') || .7, { gain: -8 });
  return { clock, you, zara };
} });

// ---- 2: your hands are on the wheel ----
shot({ say: 'Your hands are', build(S) {
  const { C, you, zara } = inCar(S, { youFace: 'calm' });
  you.blinks({ seed: 2 }); C.mirror.visible = false;
  S.camera('creep', { on: [.38, 1.12, .25], frame: 1.05, yaw: -38, height: 24, creep: .07, into: true });
  S.subject = you;
  return { you, zara, wheel: C.wheel };
} });

// ---- 3: your little sister is asleep in the passenger seat ----
shot({ say: 'Your little sister', build(S) {
  const { you, zara } = inCar(S);
  S.camera('push', { on: zara, from: 'mcu', to: 'cu', yaw: -14, height: 16 });
  S.sfx('swish', S.t0 + .05, { gain: -12 });
  return { you, zara };
} });

// ---- 4: you haven't slept in forty-eight hours ----
shot({ say: "You haven't slept", build(S) {
  const { C, you, zara } = inCar(S, { youFace: 'tired' });
  you.lids(.35, S.t0);
  const tag = S.info('tag', { text: '48 HRS', sub: 'AWAKE', color: '#f4e7c4', textColor: '#9a1f1f', w: .16, h: .11, length: .14, swing: .12,
    at: [.05, 1.42, .55], in: S.at('48') });
  S.camera('creep', { on: you, frame: 'mcu', yaw: -10, height: 14, creep: .06 });
  S.focus(tag, { at: S.at('48') - 2 * F, dur: 6 * F }); S.focus(you, { at: S.at('hours'), dur: 8 * F });
  S.sfx('pop', S.at('48'), { gain: -8 });
  return { you, zara, tag };
} });

// ---- 5: and you feel... fine ----
shot({ say: 'and you feel', build(S) {
  const { C, you, zara } = inCar(S, { youFace: 'tired' });
  you.lids(.4, S.t0); you.face('smile', S.at('fine')); you.nod(S.at('fine') + 3 * F);
  S.camera('creep', { on: [.0, 1.2, -.05], frame: 2.1, yaw: 0, height: 12, creep: .05, into: true });
  S.subject = you;
  return { you, zara };
} });

// ---- 6: then the road disappears (your eyes close, the picture goes black) ----
shot({ say: 'Then the road', build(S) {
  const { C, you, zara } = inCar(S, { youFace: 'tired' });
  const tGo = S.at('disappears');
  you.lids(.45, S.t0); you.lids(1, tGo + 4 * F);
  S.camera('keys', { keys: [{ t: S.t0, p: [.66, 1.46, -.42], l: [.2, .95, 12], fov: 50 }, { t: S.t1, p: [.62, 1.44, -.3], l: [.2, .9, 12], fov: 46 }], ease: 'inSine' });
  S.subject = C.wheel;
  S.grade(t => ({ fade: THREE.MathUtils.clamp((t - tGo) / .55, 0, 1) }));
  return { you, zara };
} });

// ---- 7: one second. two. three. (black, the counts rise in the dark) ----
shot({ say: '1 second', trans: 'cut', dof: false, build(S) {
  S.sky(['#000000', '#000000']); S.light('studio', { ki: .5, fi: .2, shadows: false });
  const t1 = S.at('1'), t2 = S.at('2'), t3 = S.at('3');
  const ds = [[ '1', t1, t2 ], [ '2', t2, t3 ], [ '3', t3, 99 ]].map(([txt, a, b]) => { const g = new THREE.Group(); S.scene.add(g); S.info('digits', { text: txt, h: .7, colors: '#e9e4d8', side: '#55524c', cues: [a], at: [0, 0, 0], parent: g }); g.userData.win = [a, b]; return g; });
  S.tick(t => ds.forEach(g => { g.visible = t >= g.userData.win[0] - .2 && t < g.userData.win[1] - .05; }));
  const d = ds[0];
  S.camera('creep', { on: [0, .48, 0], frame: 2.6, yaw: 0, height: 4, creep: .03 });
  S.flash(S.t1 - .45, .3); S.sfx('honk', S.t1 - .55, { gain: -2 });
  return { d };
} });
