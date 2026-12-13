// 2 · The morning it left (lines 17-27) and 3 · The list (lines 28-47).
import { still, again, kitchen, roach, market, haunted, roof, snake, extra, YOU, ZARA, DAD, SELLER, THREE, pos } from '../sets.js';
const PI = Math.PI;

export const ITEMS = ['Snakes', 'Haunted house', 'The roof', 'Dogs', 'Heights', 'The dentist', 'Strangers', 'Knives'];
/** Zara's list on the back of her maths notebook: crossed = indexes struck through; extra = a new last line */
export function list(S, crossed = [], o = {}) {
  S.sky(['#2b2118', '#3d2f22']); S.light('studio', { ki: 1.15, fi: .55, key: '#ffe2b8' });
  const desk = new THREE.Mesh(new THREE.BoxGeometry(4, .1, 3), new THREE.MeshStandardMaterial({ color: '#7a5434' })); desk.position.set(0, .7, -.2); S.scene.add(desk);
  const items = ITEMS.map((text, i) => crossed.includes(i) ? { text, mark: 'cross', done: true } : { text });
  if (o.extra) items.push({ text: o.extra });
  const cl = S.info('checklist', { title: 'Things My Brother\nIs Scared Of', items, strike: true, w: 1.1, h: 1.45, paper: '#fbf6e6', board: '#2f63b8', at: [0, 1.5, 0] });
  S.camera('static', { on: cl, frame: o.frame || 'mcu', yaw: o.yaw ?? 0, height: o.height ?? 4, place: o.place });
  S.subject = cl;
  return cl;
}
function bedroom(S, o = {}) {
  const P = S.place('kids-bedroom', { seed: 4, mood: o.mood || 'night', wall: '#3d4a6b' });
  const you = S.char(YOU, { face: o.face || 'neutral', pose: o.pose });
  const b = P.seats.bed;
  you.sit([b.at[0], b.y, b.at[1]], S.t0 - 3, { ry: b.ry, quick: true, pose: o.pose });
  return { P, you, b };
}
function bathroom(S, o = {}) {
  S.room({ w: 3.2, d: 3, h: 2.6, front: 1.5, wall: '#a9d6d2', wallKind: 'tiles', floorKind: 'tiles', floor: '#d8d8d0' });
  S.light('interior', { ki: o.night ? .6 : 1 });
  S.prop('bathroom_sink', { at: [0, -1.3] });
  const mir = S.prop('mirror', { at: [0, -1.49], shape: 'oval' });
  S.prop('toilet', { at: [1.05, -1.2] });
  S.prop('towel', { at: [-1.2, -1.49] });
  return { mir };
}
function kitchenPair(S, o = {}) {
  const P = kitchen(S, { mood: o.mood });
  const cl = P.seats['chair-left'], cr = P.seats['chair-right'];
  const zara = S.char(ZARA, { face: o.zaraFace || 'neutral', scale: .88 });
  zara.sit([cl.at[0], cl.y, cl.at[1]], S.t0 - 3, { ry: cl.ry, quick: true, pose: o.zaraPose });
  let you = null;
  if (o.you !== false) { you = S.char(YOU, { face: o.youFace || 'neutral' }); you.sit([cr.at[0], cr.y, cr.at[1]], S.t0 - 3, { ry: cr.ry, quick: true, pose: o.youPose }); zara.look(you, S.t0); you.look(zara, S.t0); }
  const table = P.tops.table;
  if (o.cereal !== false) { S.prop('bowl', { on: table, at: [-.25, .05], rel: true, fill: 'cereal' }); S.prop('bowl', { on: table, at: [.45, .05], rel: true, fill: 'cereal' }); }
  return { P, zara, you, table };
}

// ---- 2 · the morning it left
// 17: three weeks ago, you were scared of everything
still('17', S => {
  const { you } = bedroom(S, { face: 'scared', pose: 'cower' });
  S.info('tag', { text: '3 WEEKS AGO', color: '#f4e7c4', textColor: '#1f3f7a', w: .5, h: .2, string: false, at: [-.2, 1.9, -1.7] });
  S.camera('static', { on: you, frame: 'mws', side: 30 });
});
// 18: cockroaches. the dark. injections. thunder.
still('18', S => {
  const { P, you } = bedroom(S, { face: 'terrified', pose: 'cower' });
  you.extra('sweat', -1e3, 1e9);
  S.fx('lightning', { at: [3, 0, -12], t: S.t0 + .95, flash: 1 });
  S.camera('static', { on: you, frame: 'ms', side: 20 });
  S.grade({ tint: [.92, .96, 1.1] });
});
// 18+4.2: your father's voice when he calls your full name
still('18+4.2', S => {
  const P = S.place('living-room', { seed: 6, mood: 'warm', era: 'modern' });
  const dad = S.char(DAD, { at: P.spots.center.slice(0, 2), ry: P.spots.center[2] + .4, face: 'furious', pose: 'hips' });
  S.info('speech', { text: '[YOUR FULL NAME]!!!', to: dad, side: 1, offset: [.32, -.02], size: .07, in: S.t0 });
  S.camera('static', { on: dad, frame: 'ms', side: 15, place: [-.3, 0] });
});
// 19: the night before, a cockroach flew at you in the bathroom, and you screamed
still('19', S => {
  const { mir } = bathroom(S, { night: true });
  const you = S.char(YOU, { at: [-.2, -.5], ry: .25, face: 'panic', pose: 'armsUp' });
  you.extra('sweats', -1e3, 1e9);
  roach(S, { at: [.25, 1.45, -.1], rot: [PI / 2, 0, .6], scale: 1.6 });
  S.info('speech', { text: 'AAAAAAAH!', to: you, side: 1, offset: [.3, .05], size: .08, in: S.t0 });
  S.camera('static', { on: you, frame: 'ms', side: 10, place: [-.2, 0] });
});
// 20: then you went to bed
still('20', S => {
  const P = S.place('kids-bedroom', { seed: 4, mood: 'night', wall: '#3d4a6b' });
  const b = P.seats.bed;
  const you = S.char(YOU, { face: 'asleep' }); you.sit([b.at[0], b.y, b.at[1]], S.t0 - 3, { ry: b.ry, quick: true, pose: 'sitBack' });
  S.camera('static', { ...P.cams.wide, on: you, frame: 'mws' });
  S.grade({ bright: .7 });
});
// 21: and in the morning, it was gone
still('21', S => {
  const { you } = bedroom(S, { mood: 'day', face: 'calm' });
  S.camera('static', { on: you, frame: 'ms', side: 25 });
  S.grade({ bright: .95, tint: [1.04, 1.01, .95] });
});
// 22: not smaller. not quieter. gone.
still('22', /*tag:gone*/ S => {
  const { you } = bedroom(S, { mood: 'day', face: 'neutral' });
  S.camera('static', { on: you, frame: 'cu', side: 15 });
  S.grade({ tint: [1.06, 1.02, .94] });
});
// 23: a cockroach crawling across your hand, and you just... watch it
still('23', S => {
  const { you } = bedroom(S, { mood: 'day', face: 'calm', pose: 'holdUp' });
  const h = you.toon?.hands?.R || null; void h;
  const hp = you.head().add(new THREE.Vector3(.25, -.35, .25));
  roach(S, { at: [hp.x, hp.y, hp.z], ry: 1, scale: 1.4 });
  you.look([hp.x, hp.y, hp.z], S.t0);
  S.camera('static', { on: [hp.x - .1, hp.y + .15, hp.z], frame: .9, side: 0, yaw: 60, height: 8 });
});
// 25: at breakfast, you tell Zara
still('25', S => {
  const { P, zara, you } = kitchenPair(S, { youFace: 'calm', zaraFace: 'neutral' });
  S.camera('static', { ...P.cams.wide });
});
// 26: she laughs. then she sees you're serious
still('26', S => {
  const { zara } = kitchenPair(S, { zaraFace: 'laugh' });
  S.camera('static', { on: zara, frame: 'mcu', side: 30 });
});
// 26+1.3: you, serious
still('26+1.3', S => {
  const { you } = kitchenPair(S, { youFace: 'neutral' });
  S.camera('static', { on: you, frame: 'mcu', side: -30 });
});
// 27: "Prove it."
still('27', S => {
  const { zara } = kitchenPair(S, { zaraFace: 'scheming' });
  S.info('speech', { text: 'Prove it.', to: zara, side: 1, offset: [.28, -.04], size: .07, in: S.t0 });
  S.camera('static', { on: zara, frame: 'mcu', side: 35, place: [-.25, 0] });
});

// ---- 3 · the list
// 28: so Zara makes a list
still('28', S => {
  const { zara, table } = kitchenPair(S, { you: false, zaraFace: 'determined', zaraPose: 'hold', cereal: false });
  S.prop('notebook', { on: table, at: [-.2, 0], rel: true, text: 'MATHS', open: true });
  zara.look(0, -.7, S.t0);
  S.camera('static', { on: zara, frame: 'ms', side: 40, height: 14 });
});
// 29: on the back of her maths notebook: "Things My Brother Is Scared Of"
still('29', S => { list(S, []); });
// 30: then she starts testing you. one by one.
still('30', S => {
  const P = kitchen(S);
  const zara = S.char(ZARA, { at: [.2, .6], ry: .5, face: 'scheming', pose: 'point', scale: .88 });
  const you = S.char(YOU, { at: [1.4, .9], ry: -1.2, face: 'bored' });
  const nb = S.prop('notebook', { text: 'MATHS' }); zara.hold(nb, 'L');
  S.camera('static', { on: [.8, 1.1, .7], frame: 2.6, yaw: 15, height: 5 });
});
// 31: Saturday. the market.
still('31', S => {
  market(S);
  for (let i = 0; i < 7; i++) S.char(extra(i), { at: [-4 + i * 1.3, -3.6 + (i % 3) * .8], ry: (i * 1.7) % 6, face: 'neutral' });
  S.info('tag', { text: 'SATURDAY', color: '#f4e7c4', textColor: '#1f3f7a', w: .9, h: .32, string: false, at: [3.2, 2.6, -5] });
  S.camera('static', { on: [0, 1.2, -2], frame: 6.5, yaw: 12, height: 10 });
});
// 32: a man selling snakes in a basket, and everyone is keeping three steps away
still('32', /*tag:snakeman*/ S => {
  const m = market(S);
  const seller = S.char(SELLER, { at: [.9, -.4], ry: .1, face: 'smile', pose: 'present' });
  for (let i = 0; i < 6; i++) { const a = -2.3 + i * .55; S.char(extra(i + 3), { at: [Math.sin(a) * 3.2, Math.cos(a) * 3.2 * .6 + .4], ry: a + PI, face: i % 2 ? 'scared' : 'worried', pose: i % 3 ? 'cower' : 'rest' }); }
  S.camera('static', { on: [0, .9, 0], frame: 4.6, yaw: -5, height: 30 });
});
// 33: you've always hated snakes
still('33', S => {
  const m = market(S);
  const you = S.char(YOU, { at: [-.6, 1.6], ry: PI - .3, face: 'disgusted' });
  you.look(m.basket, S.t0);
  S.camera('static', { on: you, frame: 'mcu', yaw: 200, place: [.2, 0] });
});
// 35: you walk straight up, pick one up, and touch its tongue
still('35', S => {
  market(S, { snakes: 2 });
  S.char(SELLER, { at: [1.1, -.6], ry: -.9, face: 'shocked', pose: 'stop' });
  const you = S.char(YOU, { at: [-.2, .5], ry: .3, face: 'thinking', pose: 'holdUp' });
  const sn = snake(S, { len: .9, lift: .15, waves: 2 }); you.hold(sn, 'R', -1e3, 1e9, { orient: 'hand' });
  S.camera('static', { on: you, frame: 'ms', side: 25 });
});
// 36: the man selling it looks more scared than you
still('36', S => {
  market(S, { snakes: 2 });
  const seller = S.char(SELLER, { at: [1.1, -.6], ry: -.9, face: 'terrified', pose: 'cower' });
  seller.extra('sweats', -1e3, 1e9);
  S.camera('static', { on: seller, frame: 'mcu', side: 10 });
});
// 37: crossed off
still('37', S => { list(S, [0]); });
// 38: Sunday. the fun fair. the haunted house.
still('38', S => {
  S.sky('dusk'); S.light('sunset', { shadowSize: 12 });
  S.floor({ size: [60, 60], kind: 'grass', color: '#4a6a3a' });
  S.prop('house', { at: [0, -6], floors: 2, color: '#3a2a44', roof: '#1a1420', lit: true });
  S.info('sign', { text: 'HOUSE OF HORRORS', style: 'neon', mount: 'posts', height: 1.6, w: 3.4, h: .7, color: '#ff3a3a', at: [0, -2.6] });
  for (let i = 0; i < 6; i++) S.prop('balloon', { at: [-4 + i * 1.6, -1.5 - (i % 2)], color: ['#e53935', '#fdd835', '#1e88e5'][i % 3] });
  for (let i = 0; i < 5; i++) S.char(extra(i + 2), { at: [-3 + i * 1.5, .5 + (i % 2) * .7], ry: PI + (i % 3 - 1) * .3, face: 'excited' });
  S.info('tag', { text: 'SUNDAY', color: '#f4e7c4', textColor: '#1f3f7a', w: .8, h: .3, string: false, at: [3.4, 3, -4] });
  S.camera('static', { on: [0, 2, -4], frame: 7.5, yaw: 0, height: 6 });
});
// 39: masks in the dark. screams from speakers. something grabs your ankle.
still('39', S => {
  haunted(S);
  const you = S.char(YOU, { at: [0, -.6], ry: .1, face: 'bored' });
  S.camera('static', { on: you, frame: 'mws', side: 15, height: 8 });
});
// 40: everyone else runs out the exit shouting
still('40', S => {
  S.sky('dusk'); S.light('sunset');
  S.floor({ size: [60, 60], kind: 'grass', color: '#4a6a3a' });
  S.prop('house', { at: [0, -5], floors: 2, color: '#3a2a44', roof: '#1a1420', lit: true });
  for (let i = 0; i < 5; i++) S.char(extra(i + 4), { at: [-2.5 + i * 1.25, -1 + (i % 2) * 1.2], ry: (i % 2 ? .3 : -.3), face: i % 2 ? 'panic' : 'terrified', pose: i % 2 ? 'armsUp' : 'cower' });
  S.camera('static', { on: [0, 1, -.5], frame: 4.4, yaw: 0, height: 6 });
});
// 41: you come out and ask to go round again
still('41', S => {
  S.sky('dusk'); S.light('sunset');
  S.floor({ size: [60, 60], kind: 'grass', color: '#4a6a3a' });
  S.prop('house', { at: [0, -5], floors: 2, color: '#3a2a44', roof: '#1a1420', lit: true });
  const you = S.char(YOU, { at: [0, -.6], ry: 0, face: 'excited', pose: 'thumbsUp' });
  S.info('speech', { text: 'Can we go again?', to: you, side: 1, offset: [.3, -.04], size: .065, in: S.t0 });
  S.camera('static', { on: you, frame: 'ms', side: 15, place: [-.25, 0] });
});
// 42: crossed off
still('42', S => { list(S, [0, 1]); });
// 43: Monday. the roof.
still('43', S => {
  roof(S);
  const you = S.char(YOU, { at: [0, 1.4], ry: 0, face: 'calm' });
  S.info('tag', { text: 'MONDAY', color: '#f4e7c4', textColor: '#1f3f7a', w: .8, h: .3, string: false, at: [-2.2, 2.4, -3] });
  S.camera('static', { on: you, frame: 'ws', yaw: 180, height: 10 });
});
// 44: you walk to the edge and look down at the street like you're checking the weather
still('44', /*tag:edge*/ S => {
  roof(S);
  const you = S.char(YOU, { at: [0, 1.85], ry: 0, face: 'calm', pose: 'behind' });
  you.look(0, -.8, S.t0);
  S.camera('static', { on: you, frame: 'mws', yaw: 70, height: -12, place: [0, .15] });
});
// 45: Zara grabs the back of your shirt and pulls you back
still('45', S => {
  roof(S);
  const you = S.char(YOU, { at: [0, 1.75], ry: .2, face: 'neutral' });
  const zara = S.char(ZARA, { at: [-.25, 1.15], ry: .4, face: 'terrified', pose: 'reach', scale: .88 });
  S.camera('static', { on: [-.1, 1.1, 1.4], frame: 2.4, yaw: 80, height: 4 });
});
// 46: she doesn't cross that one off
still('46', S => { list(S, [0, 1], { frame: 'cu' }); });
// 47: she just looks at you for a long time
still('47', /*tag:zaralook*/ S => {
  roof(S);
  const zara = S.char(ZARA, { at: [-.25, 1.1], ry: .5, face: 'worried', scale: .88 });
  zara.look(1, 0, S.t0);
  S.camera('static', { on: zara, frame: 'cu', side: 25 });
});
void again; void pos; void PI;
