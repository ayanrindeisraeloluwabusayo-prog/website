// Mix sample, cartoon part: script section 1, "Hour 0". Follows the Blender cold open (which fades to black).
// Bedroom at night (you can't sleep), then the kitchen in the morning (Zara, cereal, the notebook).
import { shot, THREE } from '../engine.js';
import { YOU, ZARA } from '../models.js';
const F = 1 / 30;

function bedroom(S, o = {}) {
  const P = S.place('kids-bedroom', { seed: 4, mood: 'night', wall: '#3d4a6b' });
  const you = S.char(YOU, { face: o.face || 'neutral' });
  const b = P.seats.bed;
  you.sit([b.at[0], b.y, b.at[1]], S.t0 - 3, { ry: b.ry, quick: true });
  const ns = P.props.nightstand || P.tops.nightstand;
  return { P, you, ns };
}
function alarmClock(S, P, o) {
  const ns = P.props.nightstand;
  const p = ns ? new THREE.Vector3().setFromMatrixPosition(ns.matrixWorld) : new THREE.Vector3(-.35, 0, -2);
  const top = ns?.userData?.top ?? .55;
  return S.info('clock', { style: 'alarm', r: .07, at: [p.x + .12, top + .08, p.z + .05], ry: .5, ...o });
}
function kitchen(S, o = {}) {
  const P = S.place('kitchen', { seed: 3, mood: 'day' });
  const zara = S.char(ZARA, { face: o.zaraFace || 'neutral', scale: .88 });
  const c = P.seats['chair-left'];
  zara.sit([c.at[0], c.y, c.at[1]], S.t0 - 3, { ry: c.ry, quick: true });
  const table = P.tops.table;
  const bowl = S.prop('bowl', { on: table, at: [-.32, .05], rel: true, fill: 'cereal' });
  S.prop('cereal_box', { on: table, at: [.1, .3], rel: true, text: 'CRUNCHO', color: '#e8a33a' });
  const nb = S.prop('notebook', { on: table, at: [-.3, -.28], rel: true, text: 'SCIENCE', ry: .3 });
  const you = S.char(YOU, { face: o.youFace || 'happy', at: [.95, -1.25], ry: -.6 });
  return { P, zara, you, bowl, nb, table };
}

// ---- 1: the counter rolls back, HOUR 48 -> HOUR 0, in the dark ----
shot({ t0: 0, dof: false, build(S) {
  S.sky(['#000000', '#000000']); S.light('studio', { ki: .4, fi: .2, shadows: false });
  const led = S.info('led', { from: 48, to: 0, t0: .35, t1: 1.45, pre: 'HOUR ', style: 'dots', color: '#ff4a3a', mount: 'none', at: [0, 0, 0] });
  S.camera('creep', { on: led, frame: 'ms', yaw: 0, height: 2, creep: .03 });
  S.sfx('tick', .35, { dur: 1.1, gain: -6 }); S.sfx('ding', 1.45, { gain: -6 });
  S.at('back', { near: .6 });
  return { led };
} });

// ---- 2: a normal Tuesday night. You get into bed ----
shot({ say: "It's a normal", trans: 'black', build(S) {
  const P = S.place('kids-bedroom', { seed: 4, mood: 'night', wall: '#3d4a6b' });
  const you = S.char(YOU, { face: 'calm', at: [.6, .3], ry: -2.2 });
  const b = P.seats.bed, tBed = S.at('bed');
  you.walk([[b.at[0] + .55, b.at[1]]], S.t0 + .2, { style: 'stroll' });
  you.sit([b.at[0], b.y, b.at[1]], tBed + .1, { ry: b.ry });
  S.camera('creep', { ...P.cams.wide, on: you, frame: 'ws', follow: false });
  S.info('tag', { text: 'TUESDAY', sub: '11 PM', color: '#f4e7c4', textColor: '#1f3f7a', w: .3, h: .18, string: false, at: [.9, 1.9, -1.6], in: S.at('Tuesday') });
  S.sfx('pop', S.at('Tuesday'), { gain: -12 });
  return { you };
} });

// ---- 3: lights off ----
shot({ say: 'lights off', build(S) {
  const { P, you } = bedroom(S, { face: 'calm' });
  const tOff = S.at('off');
  you.press(P.props.nightstand ? new THREE.Vector3().setFromMatrixPosition(P.props.nightstand.matrixWorld).add(new THREE.Vector3(0, .62, 0)) : [-.5, .7, -1.8], tOff, { side: 'R' });
  S.grade(t => ({ bright: t < tOff ? 1 : .6 }));
  S.camera('creep', { on: you, frame: 'ms', side: 25 });
  S.sfx('click', tOff, { gain: -6 });
  return { you };
} });

// ---- 4: phone down. Well... mostly down (the phone glows on the nightstand; he can't stop glancing at it) ----
shot({ say: 'phone down', build(S) {
  const { P, you } = bedroom(S, { face: 'calm' });
  const ns = P.props.nightstand; ns.updateMatrixWorld(true);
  const n = new THREE.Vector3().setFromMatrixPosition(ns.matrixWorld);
  const phone = S.prop('smartphone', { on: ns, at: [n.x + .05, n.z + .12], flat: true, app: 'notify', ry: .4 });
  const tDown = S.at('down'), tMost = S.at('mostly');
  you.look(1, -.3, tDown - .3); you.look(0, 0, tDown + .3);
  you.look(1, -.3, tMost - .1); you.face('smug', tMost);
  S.fx('glow', { at: [n.x + .05, (ns.userData.top ?? .55) + .05, n.z + .12], size: .25, color: '#9fd0ff', intensity: .8 });
  S.camera('creep', { on: you, frame: 'ms', side: -25 });
  S.subject = you;
  return { you, phone };
} });

// ---- 5: you close your eyes and wait. Nothing happens ----
shot({ say: 'You close', build(S) {
  const { you } = bedroom(S, { face: 'calm' });
  const tClose = S.at('close'), tNoth = S.at('Nothing');
  you.lids(1, tClose + .15); you.lids(0, tNoth); you.face('bored', tNoth, { inbetween: false });
  you.look(0, .5, tNoth + .2);
  S.camera('push', { on: you, from: 'mcu', to: 'cu', side: 8 });
  S.sfx('tick', tClose + .5, { dur: 1.6, gain: -14 });
  return { you };
} });

// ---- 6: not tired. not sleepy. not even a yawn (the clock races through the night) ----
shot({ say: 'Not tired', build(S) {
  const { P, you } = bedroom(S, { face: 'bored' });
  const clock = alarmClock(S, P, { from: '11:00', to: '5:59', t0: S.t0 + .1, t1: S.t1 - .1 });
  you.lids(0, S.t0); you.look(clock, S.t0);
  S.camera('creep', { on: clock, frame: 'ms', side: 40, height: 22 });
  S.subject = clock;
  for (const w of ['tired', 'sleepy', 'yawn']) S.sfx('tick', S.at(w), { gain: -8 });
  return { you, clock };
} });

// ---- 7: at six your alarm goes off, and you're already staring at it ----
shot({ say: 'At six', build(S) {
  const { P, you } = bedroom(S, { face: 'bored' });
  const tAl = S.at('alarm');
  const clock = alarmClock(S, P, { time: '6:00', ring: { t0: tAl, t1: S.t1 } });
  you.look(clock, S.t0); you.lids(.15, S.t0);
  S.grade(t => ({ tint: [1.08, 1.02, .92], bright: 1.06 }));
  S.camera('creep', { on: you, frame: 'mcu', side: 15 });
  S.sfx('alarm', tAl, { dur: 1.6, gain: -10 });
  return { you, clock };
} });

// ---- 8: your little sister Zara looks up from her cereal ----
shot({ say: 'Your little sister', trans: 'black', build(S) {
  const { zara } = kitchen(S, { zaraFace: 'neutral' });
  zara.pose('eat', S.t0 - .5); zara.look(0, -.6, S.t0);
  const tUp = S.at('looks');
  zara.look(1, .3, tUp); zara.headTo([1.2, 1.4, -1.2], tUp); zara.face('skeptical', tUp + .1);
  S.camera('creep', { on: zara, frame: 'ms', side: 30 });
  S.sfx('swish', S.t0 + .05, { gain: -14 });
  return { zara };
} });

// ---- 9: ZARA: you look weird ----
shot({ say: 'You look weird', build(S) {
  const { zara, you } = kitchen(S, { zaraFace: 'skeptical' });
  zara.pose('eat', S.t0 - 1); zara.headTo(you, S.t0 - .5); zara.look(you, S.t0);
  S.info('speech', { text: 'You look weird.', to: zara, side: 1, offset: [.2, .02], size: .06, in: S.at('You') - .05, out: S.t1 });
  S.camera('creep', { on: zara, frame: 'ms', side: 40, place: [-.3, 0] });
  return { zara };
} });

// ---- 10: you didn't sleep. at all. and you feel great ----
shot({ say: 'You tell her', build(S) {
  const { zara, you } = kitchen(S, { zaraFace: 'skeptical' });
  zara.pose('eat', S.t0 - 1); zara.headTo(you, S.t0 - .5);
  you.turn(zara, S.t0 - 1); you.face('happy', S.t0);
  you.gesture('shrug', S.at('sleep')); you.gesture('thumbsUp', S.at('great'));
  you.face('excited', S.at('great'));
  S.camera('creep', { on: you, frame: 'ms', side: -20 });
  return { you };
} });

// ---- 11: she stops chewing ----
shot({ say: 'She stops', build(S) {
  const { zara, you } = kitchen(S, { zaraFace: 'skeptical' });
  zara.pose('eat', S.t0 - 1); zara.headTo(you, S.t0 - .5); zara.look(you, S.t0);
  zara.face('gape', S.at('stops'), { pop: true });
  S.camera('push', { on: zara, from: 'mcu', to: 'cu', side: 35 });
  S.sfx('squeak', S.at('stops'), { gain: -12 });
  return { zara };
} });

// ---- 12: ZARA: can I use you for my science project? ----
shot({ say: 'Can I use', build(S) {
  const { zara, you } = kitchen(S, { zaraFace: 'gape' });
  zara.pose('rest', S.t0 - .4); zara.headTo(you, S.t0 - .5); zara.look(you, S.t0);
  zara.face('scheming', S.at('Can'));
  zara.gesture('rub', S.at('science'));
  S.info('speech', { text: 'Can I use you for my\nscience project?', to: zara, side: 1, offset: [.3, .02], size: .055, in: S.at('Can') - .05, out: S.t1 });
  S.camera('creep', { on: zara, frame: 'ms', side: 30, place: [-.3, 0] });
  return { zara };
} });

// ---- 13: she opens a brand-new notebook. Remember that notebook (top-down on the kitchen table) ----
shot({ say: 'She opens', build(S) {
  const P = S.place('kitchen', { seed: 3, mood: 'day' });
  const table = P.tops.table; table.updateMatrixWorld(true);
  const c = new THREE.Vector3().setFromMatrixPosition(table.matrixWorld);
  const tOpen = S.at('opens');
  const book = S.info('book', { on: table, at: [c.x, c.z], ry: Math.PI / 2, w: .5, d: .34, color: '#2f63b8',
    left: { title: 'SCIENCE PROJECT:\nSLEEP' }, right: { text: 'Hour 0.\nTest subject:\nmy brother.' } });
  const top = new THREE.Box3().setFromObject(book).max.y;
  S.camera('keys', { keys: [{ t: S.t0, p: [c.x + .62, top + .78, c.z], l: [c.x, top, c.z], fov: 36 },
    { t: S.t1, p: [c.x + .36, top + .5, c.z], l: [c.x, top, c.z], fov: 34 }], ease: 'inOutSine' });
  S.subject = book;
  S.sfx('paper', tOpen + .15, { gain: -8 });
  S.sfx('chime', S.at('Remember'), { gain: -14 });
  return { book };
} });
