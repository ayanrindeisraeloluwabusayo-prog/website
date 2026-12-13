// 4 · The superpower (lines 48-58) and 5 · The cracks (lines 59-74).
import { still, again, assembly, kitchen, danfo, extra, YOU, ZARA, DAD, GIRL, SCAMMER, UNIFORM_YOU, UNIFORM_ZARA, THREE } from '../sets.js';
import { list } from './s02_list.js';
const PI = Math.PI;

/** an exam hall: rows of desks facing the board at -z, pupils seated (o.faces per pupil), you at seat 4 */
function examHall(S, o = {}) {
  S.room({ w: 9, d: 8, h: 3.2, front: 3, wall: '#d8cfa8', floorKind: 'tiles', floor: '#b9b29a' });
  S.light('interior', { ki: 1.05 });
  S.info('board', { style: 'chalk', w: 3.4, h: 1.3, mount: 'wall', title: 'FINAL EXAM · 2 HOURS', at: [0, 1.6, -4.95] });
  S.info('clock', { time: '9:40', r: .22, at: [3, 2.4, -4.95] });
  const kids = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c, x = -2.4 + c * 1.6, z = -2.6 + r * 1.5;
    const desk = S.prop('school_desk', { at: [x, z], ry: PI });
    S.prop('paper_stack', { on: desk, at: [0, 0], rel: true });
    const ch = S.prop('school_chair', { at: [x, z + .45], ry: PI });
    const me = i === 5;
    const spec = me ? UNIFORM_YOU : extra(i, { top: 'uniform', color: '#3c7a4e', pants: '#2c5a3a' });
    const a = S.char(spec, { face: me ? (o.youFace || 'calm') : (i % 3 ? 'nervous' : 'worried') });
    a.sit(ch, S.t0 - 3, { quick: true, pose: me ? 'rest' : 'sitHead' });
    if (!me && i % 2) a.extra('sweats', -1e3, 1e9);
    kids.push(a); if (me) kids.you = a;
  }
  return kids;
}
/** the school yard by day: a wall, a tree, a bench */
function yard(S) {
  S.sky('day'); S.light('day', { shadowSize: 10 });
  S.floor({ size: [60, 60], kind: 'concrete', color: '#b8b0a0' });
  S.prop('house', { at: [0, -9], floors: 2, color: '#e8dcc0', roof: '#a33a2a' });
  S.prop('tree', { at: [-4.5, -4] }); S.prop('tree', { at: [5, -5.5] });
  S.info('sign', { text: 'GRACEFIELD SECONDARY SCHOOL', style: 'metal', mount: 'wall', w: 4.5, h: .5, at: [0, 4.6, -6.15] });
}
/** a sunny Lagos-style street by day: the street place with invented shop names */
function dayStreet(S, o = {}) {
  const P = S.place('street', { seed: 3, mood: 'day', traffic: false, names: ['IYA BASIRAT BUKA', 'GOODNESS PHONES', 'DIVINE FAVOUR BAKERY', 'CHUKS AUTOS'] });
  return P;
}
/** a phone screen floating in your dark room */
function phone(S, content) {
  const P = S.place('kids-bedroom', { seed: 4, mood: 'night', wall: '#3d4a6b' });
  const scr = S.info('screen', { device: 'phone', w: .34, at: [0, 1.35, .6], ...content });
  S.camera('static', { on: scr, frame: 'ms', yaw: 0, height: 2 });
  S.subject = scr;
  S.dof({ aperture: .3 });
  return scr;
}

// ---- 4 · the superpower
// 48: and for a while... it's the best thing that ever happened to you
still('48', S => {
  yard(S);
  const you = S.char(UNIFORM_YOU, { at: [0, 0], ry: 0, face: 'blissful', pose: 'proud' });
  S.camera('static', { on: you, frame: 'ms', side: 20, height: -6 });
});
// 49: exams? you walk in calm and walk out early
still('49', /*tag:exam*/ S => {
  const kids = examHall(S, { youFace: 'calm' });
  S.camera('static', { on: kids.you, frame: 'ms', yaw: 200, height: 10 });
});
// 49+1.4: walk out early (you at the door, paper done, everyone else still writing)
still('49+1.4', S => {
  const kids = examHall(S, { youFace: 'smug' });
  const me = S.char(UNIFORM_YOU, { at: [3.4, 1.2], ry: PI / 2 + .6, face: 'smug', pose: 'wave' });
  S.camera('static', { on: me, frame: 'mws', yaw: 120, height: 8, place: [.3, 0] });
});
// 50: school assembly: you stand in front of eight hundred people and talk like you're chatting with a friend
still('50', S => {
  const A = assembly(S, { house: false });
  const you = S.char(UNIFORM_YOU, { at: [0, -4], y: A.stageTop, ry: 0, face: 'happy', pose: 'present' });
  S.camera('static', { on: [0, 1.2, -1], frame: 5, yaw: 155, height: 16 });
});
// 50+2.6: from behind the crowd
still('50+2.6', S => {
  const A = assembly(S, { rows: 5 });
  const you = S.char(UNIFORM_YOU, { at: [0, -4], y: A.stageTop, ry: 0, face: 'happy', pose: 'armsOut' });
  S.camera('static', { on: [0, 1, -1], frame: 9, yaw: 0, height: 16 });
});
// 51: the girl you've liked since JSS2? you just walk up and ask her out
still('51', S => {
  yard(S);
  const girl = S.char(GIRL, { at: [.6, 0], ry: -PI / 2 + .5, face: 'surprised' });
  const you = S.char(UNIFORM_YOU, { at: [-.6, .1], ry: PI / 2 - .5, face: 'smile', pose: 'hips' });
  S.info('speech', { text: 'Saturday. You and me.\nSuya. My treat.', to: you, side: -1, offset: [-.3, -.02], size: .055, in: S.t0 });
  S.camera('static', { on: [0, 1.2, 0], frame: 2.6, yaw: 0, height: 4 });
});
// 52: she says yes
still('52', S => {
  yard(S);
  const girl = S.char(GIRL, { at: [.6, 0], ry: -PI / 2 + .6, face: 'love' });
  girl.extra('blush', -1e3, 1e9);
  S.info('speech', { text: 'Yes!', to: girl, side: 1, offset: [.25, -.02], size: .08, in: S.t0 });
  S.camera('static', { on: girl, frame: 'mcu', side: 20, place: [-.2, 0] });
});
// 53: even your father's voice doesn't work. he calls your full name. you say "Sir?" and keep eating
still('53', S => {
  const P = kitchen(S, { mood: 'warm' });
  const cr = P.seats['chair-right'];
  const you = S.char(YOU, { face: 'calm' }); you.sit([cr.at[0], cr.y, cr.at[1]], S.t0 - 3, { ry: cr.ry, quick: true, pose: 'eat' });
  S.prop('plate', { on: P.tops.table, at: [.4, .05], rel: true });
  const dad = S.char(DAD, { at: [-.6, .9], ry: .9, face: 'furious', pose: 'hips' });
  S.info('speech', { text: '[YOUR FULL NAME]!!!', to: dad, side: -1, offset: [-.3, .02], size: .055, in: S.t0 });
  S.info('speech', { text: 'Sir?', to: you, side: 1, offset: [.25, -.05], size: .06, in: S.t0 });
  S.camera('static', { on: [.3, 1.1, .2], frame: 2.8, yaw: 35, height: 6 });
});
// 54: at school, they start calling you "Fearless"
still('54', /*tag:fearless*/ S => {
  yard(S);
  const you = S.char(UNIFORM_YOU, { at: [0, 0], ry: 0, face: 'smug', pose: 'cross' });
  for (let i = 0; i < 6; i++) { const a = -1.1 + i * .44; S.char(extra(i + 1, { top: 'uniform', color: '#3c7a4e', pants: '#2c5a3a' }), { at: [Math.sin(a) * 1.9, Math.cos(a) * 1.9 * .5 - .9], ry: a + PI, face: 'starstruck', pose: i % 2 ? 'clap' : 'celebrate' }); }
  S.info('digits', { text: 'FEARLESS', h: .5, depth: .12, colors: '#f2b705', side: '#9a6a00', at: [0, 2.6, -2.2] });
  S.camera('static', { on: [0, 1.6, -.6], frame: 4.2, yaw: 0, height: 6 });
});
// 55: and Zara keeps crossing things off. dogs, heights, the dentist.
still('55', S => { list(S, [0, 1, 3]); });
still('56+2', S => { list(S, [0, 1, 3, 4, 5], { frame: 'cu' }); });
// 58: but Zara isn't smiling
still('58', /*tag:zaraworry*/ S => {
  const P = kitchen(S, { mood: 'night' });
  const cl = P.seats['chair-left'];
  const zara = S.char(ZARA, { face: 'worried', scale: .88 }); zara.sit([cl.at[0], cl.y, cl.at[1]], S.t0 - 3, { ry: cl.ry, quick: true, pose: 'chin' });
  S.prop('notebook', { on: P.tops.table, at: [-.2, 0], rel: true, text: 'MATHS', open: true });
  S.camera('static', { on: zara, frame: 'mcu', side: 30 });
});

// ---- 5 · the cracks
// 59: because small things start going wrong (you stand too close to people)
still('60', S => {
  yard(S);
  const f = S.char(extra(2, { top: 'uniform', color: '#3c7a4e', pants: '#2c5a3a' }), { at: [.35, 0], ry: -PI / 2 + .5, face: 'nervous', pose: 'lean' });
  const you = S.char(UNIFORM_YOU, { at: [-.05, .05], ry: PI / 2 - .5, face: 'happy', pose: 'point' });
  S.camera('static', { on: [.15, 1.3, 0], frame: 1.6, yaw: 0, height: 3 });
});
// 61: nose to nose
still('61', S => {
  yard(S);
  const f = S.char(extra(5, { top: 'uniform', color: '#3c7a4e', pants: '#2c5a3a' }), { at: [.3, 0], ry: -PI / 2 + .45, face: 'embarrassed', pose: 'stop' });
  f.extra('sweat', -1e3, 1e9);
  const you = S.char(UNIFORM_YOU, { at: [-.08, .05], ry: PI / 2 - .45, face: 'smile' });
  S.camera('static', { on: [.12, 1.45, 0], frame: .9, yaw: 0, height: 0 });
});
// 62: they step back. you step forward. (a wider look)
still('62', S => {
  yard(S);
  const f = S.char(extra(2, { top: 'uniform', color: '#3c7a4e', pants: '#2c5a3a' }), { at: [1.4, -.2], ry: -PI / 2 + .3, face: 'worried', pose: 'cower' });
  const you = S.char(UNIFORM_YOU, { at: [1.0, -.15], ry: PI / 2 - .3, face: 'happy', pose: 'present' });
  S.camera('static', { on: [1.2, 1, -.2], frame: 3, yaw: 10, height: 5 });
});
// 64: your friends start leaving gaps when you sit down
still('64', S => {
  yard(S);
  const bench = S.prop('park-bench', { at: [0, 0], length: 3.6 });
  const pts = [[-1.55, 'skeptical'], [1.55, 'nervous']];
  for (const [x, f] of pts) { const a = S.char(extra(x < 0 ? 3 : 6, { top: 'uniform', color: '#3c7a4e', pants: '#2c5a3a' }), { face: f }); a.sit([x, .45, .05], S.t0 - 3, { ry: 0, quick: true }); a.look(0, 0, S.t0); a.headTo([0, 1.1, .2], S.t0 - 1); }
  const you = S.char(UNIFORM_YOU, { face: 'happy' }); you.sit([0, .45, .05], S.t0 - 3, { ry: 0, quick: true });
  S.camera('static', { on: [0, .9, 0], frame: 2.4, yaw: 0, height: 6 });
  void bench;
});
// 65: then there's the road
still('65', S => {
  const P = dayStreet(S);
  S.camera('static', { ...P.cams.wide });
});
// 66: you cross without looking (the danfo coming)
still('66', S => {
  const P = dayStreet(S);
  const you = S.char(YOU, { at: [-.5, 0], ry: PI / 2, face: 'calm', pose: 'rest' });
  you.look(1, 0, S.t0);
  const b = danfo(S, { at: [1.4, -7], ry: 0 });
  S.camera('static', { on: you, frame: 'ws', yaw: -35, height: 6, place: [-.2, 0] });
});
// 67: a danfo misses you by this much. the driver curses your whole family. you wave at him.
still('67', /*tag:danfo*/ S => {
  const P = dayStreet(S);
  const you = S.char(YOU, { at: [-1.2, .2], ry: .5, face: 'happy', pose: 'wave' });
  const b = danfo(S, { at: [.6, -.4], ry: 0 });
  const drv = S.char(extra(1, { top: 'tee', color: '#c0392b' }), { at: [.1, 1.3], ry: -PI / 2 + .4, face: 'furious', pose: 'fists', scale: .7 });
  S.info('speech', { text: '#@%&!! YOUR WHOLE\nFAMILY!!', to: [.2, 2.0, 1.2], side: 1, offset: [.1, -.35], size: .07, in: S.t0 });
  S.camera('static', { on: [-.4, 1.2, .4], frame: 3.6, yaw: -20, height: 5 });
});
// 68: and then there's the message
still('68', S => {
  phone(S, { ui: 'chat', title: 'Mr. Daniel (Business)', messages: [{ text: 'Hello my friend! You look like a smart young man.' }] });
});
// 69: a stranger online. kind words. a nice photo. a business deal: double your money in one week.
still('69+2.6', S => {
  phone(S, { ui: 'chat', title: 'Mr. Daniel (Business)', messages: [{ text: 'Hello my friend! You look like a smart young man.' }, { text: 'Thank you sir', me: true }, { text: 'Invest with me. DOUBLE your money in ONE WEEK. 100% guaranteed!!' }] });
});
// 70: "something is not right about this face" (his photo)
still('70', /*tag:scammer*/ S => {
  const P = S.place('office', { seed: 2, mood: 'day' });
  const sc = S.char(SCAMMER, { at: [0, 0], ry: 0, face: 'scheming', pose: 'thumbsUp' });
  S.prop('money_stack', { at: [.8, .4], count: 6 });
  S.camera('static', { on: sc, frame: 'ms', side: 0 });
});
// 71: you look at his photo... and he looks fine to you
still('71', S => {
  const P = S.place('kids-bedroom', { seed: 4, mood: 'night', wall: '#3d4a6b' });
  const b = P.seats.bed;
  const you = S.char(YOU, { face: 'smile' }); you.sit([b.at[0], b.y, b.at[1]], S.t0 - 3, { ry: b.ry, quick: true, pose: 'phone' });
  const ph = S.prop('smartphone', { app: 'chat' }); you.hold(ph, 'R');
  S.fx('glow', { on: ph, size: .3, color: '#9fd0ff', intensity: .8 });
  S.camera('static', { on: you, frame: 'mcu', side: 30 });
});
// 72: you send him your savings. all of it.
still('72', S => {
  phone(S, { ui: 'bank', title: 'TRANSFER', big: 'SENT', lines: ['To: Mr. Daniel (Business)', 'Amount: ALL YOUR SAVINGS', 'Balance: 0.00'] });
});
// 74: he blocks you
still('74', S => {
  phone(S, { ui: 'error', title: 'Mr. Daniel (Business)', big: 'BLOCKED', lines: ['You can no longer message', 'this account.'] });
});
still('74+1.0', S => {
  const P = S.place('kids-bedroom', { seed: 4, mood: 'night', wall: '#3d4a6b' });
  const b = P.seats.bed;
  const you = S.char(YOU, { face: 'confused' }); you.sit([b.at[0], b.y, b.at[1]], S.t0 - 3, { ry: b.ry, quick: true, pose: 'phone' });
  const ph = S.prop('smartphone', { app: 'off' }); you.hold(ph, 'R');
  S.camera('static', { on: you, frame: 'cu', side: 20 });
  S.grade({ bright: .8, vignette: .5 });
});
void again; void UNIFORM_ZARA; void THREE;
