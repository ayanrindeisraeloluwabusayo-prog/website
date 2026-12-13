// 11 · One breath (125-138), 12 · But here's the twist (139-149), 13 · Two alarms (150-157), 14 · The last line (158-166).
import { still, again, clinic, mask, tank, brain, basement, controlRoom, roof, kitchen, YOU, ZARA, DOCTOR, GUARD, THREE } from '../sets.js';
import { list } from './s02_list.js';
const PI = Math.PI;

/** the clinic: you on the bed, Zara by the window, the doctor; the gas tank by the bed */
function room(S, o = {}) {
  const P = clinic(S, { mood: o.mood });
  const b = P.seats.bed;
  let you = null, zara = null, doc = null;
  if (o.you !== false && o.youPose) you = S.char(YOU, { at: [.15, b.at[1] + 1.05], ry: .15, face: o.youFace || 'neutral', pose: o.youPose });   // standing by the bed
  else if (o.you !== false) { you = S.char(YOU, { face: o.youFace || 'neutral' }); you.sit([b.at[0], b.y, b.at[1]], S.t0 - 3, { ry: b.ry, quick: true }); }
  if (o.zara !== false) zara = S.char(ZARA, { at: [-1.1, b.at[1] + .5], ry: .7, face: o.zaraFace || 'worried', pose: o.zaraPose, scale: .88 });
  if (o.doc !== false) doc = S.char(DOCTOR, { at: [1.1, b.at[1] + .8], ry: -.9, face: o.docFace || 'calm', pose: o.docPose });
  const tk = tank(S, { at: [.75, 0, b.at[1] - .1] });
  return { P, you, zara, doc, b, tk };
}
/** the mask over your face (no hands: it sits on the face) */
function maskOn(S, you) {
  const m = mask(S); m.scale.setScalar(1.3);
  you.toon.head.add(m); m.position.set(0, -.1, .27); m.rotation.set(0, 0, 0);
  return m;
}

// ---- 11 · one breath
// 125: Zara drags you to a clinic
still('125', S => {
  const { P, zara, you } = room(S, { doc: false, you: false });
  const y = S.char(YOU, { at: [.2, P.b?.at?.[1] ?? 0], ry: -.6, face: 'bored' });
  const z = S.char(ZARA, { at: [-.4, .3], ry: -.6, face: 'determined', pose: 'reach', scale: .88 });
  void zara; void you; void y; void z;
  S.camera('static', { ...P.cams.wide });
}, { name: 'clinic arrive' });
// 126: the doctor listens to the whole story: the snake, the roof, the knife, the money
still('126', S => {
  const { P, doc } = room(S, { docFace: 'thinking', docPose: 'chin' });
  const cb = S.prop('clipboard', { text: 'NO FEAR?' }); doc.hold(cb, 'L');
  S.camera('static', { ...P.cams.wide });
});
// 127: she nods slowly. then she takes out a mask.
still('127', S => {
  const { doc } = room(S, { you: false, zara: false, docFace: 'calm', docPose: 'holdUp' });
  const m = mask(S); doc.hold(m, 'R');
  S.camera('static', { on: doc, frame: 'ms', side: 20 });
});
// 128: "I want you to take one deep breath," she says
still('128', S => {
  const { doc } = room(S, { you: false, zara: false, docFace: 'smile', docPose: 'holdUp' });
  const m = mask(S); doc.hold(m, 'R');
  S.info('speech', { text: 'Take one deep breath.', to: doc, side: 1, offset: [.28, -.04], size: .06, in: S.t0 });
  S.camera('static', { on: doc, frame: 'mcu', side: 25, place: [-.25, 0] });
});
// 129: just air, with extra carbon dioxide in it. the same gas you breathe out.
still('129', S => {
  const { tk } = room(S, { you: false, zara: false, doc: false });
  S.info('tag', { text: 'AIR + EXTRA CO2', sub: 'the gas you breathe out', color: '#f4e7c4', textColor: '#1f3f7a', w: .62, h: .26, string: false, at: [tk.position.x + .45, 1.2, tk.position.z + .2] });
  S.camera('static', { on: tk, frame: 'mws', yaw: 10, height: 6, place: [-.2, 0] });
});
// 130: you laugh
still('130', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'laugh' });
  S.camera('static', { on: you, frame: 'mcu', side: 20 });
});
// 131: you've held a snake. you've stood on a roof edge. you've faced a knife.
again('131', 'snakeman');
again('131+1.4', 'edge');
again('131+2.6', 'knife');
// 132: this is a mask.
still('132', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'smug', youPose: 'holdUp' });
  const m = mask(S); you.hold(m, 'R');
  S.camera('static', { on: you, frame: 'ms', side: 25 });
});
// 133: you breathe in.
still('133', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'calm' });
  you.lids(1, S.t0);
  maskOn(S, you);
  S.camera('static', { on: you, frame: 'cu', side: 15 });
});
// 134: and your chest locks.
still('134', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'shocked', youPose: 'belly' });
  maskOn(S, you);
  S.camera('static', { on: you, frame: 'cu', side: 15 });
  S.grade({ tint: [1.15, .9, .9], vignette: .5 });
});
// 135: your throat... your heart is hammering... your hands are wet
still('135', S => {
  const { P } = room(S, { zara: false, doc: false, youFace: 'panic' });
  S.camera('static', { ...P.cams.monitor });
  S.grade({ tint: [1.15, .9, .9] });
});
still('135+2.6', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'panic', youPose: 'throat' });
  you.extra('sweats', -1e3, 1e9);
  maskOn(S, you);
  S.camera('static', { on: you, frame: 'mcu', side: 30 });
  S.grade({ tint: [1.2, .88, .88], vignette: .55 });
});
// 136: you rip the mask off your face, gasping, and grab Zara's hand so hard it hurts
still('136', /*tag:terrified*/ S => {
  const { you, zara } = room(S, { doc: false, youFace: 'terrified', youPose: 'reach', zaraFace: 'shocked', zaraPose: 'reach' });
  you.extra('sweats', -1e3, 1e9);
  S.camera('static', { on: [-.5, 1, -.2], frame: 2.2, yaw: 10, height: 6 });
});
// 137: "I can't breathe. I can't breathe."
still('137', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'panic', youPose: 'throat' });
  you.extra('sweats', -1e3, 1e9);
  S.info('speech', { text: "I can't breathe!\nI can't breathe!", to: you, side: 1, offset: [.26, -.04], size: .06, in: S.t0 });
  S.camera('static', { on: you, frame: 'mcu', side: 25, place: [-.25, 0] });
});
// 138: for the first time in three weeks... you're terrified
still('138', S => {
  const { you } = room(S, { zara: false, doc: false, youFace: 'crying' });
  you.extra('tears', -1e3, 1e9);
  S.camera('static', { on: you, frame: 'ecu', side: 10 });
  S.grade({ vignette: .6 });
});

// ---- 12 · but here's the twist
// 139: but here's the twist (the mask alone under a light)
still('139', /*tag:maskalone*/ S => {
  S.sky(['#05070d', '#0b1020']); S.light('studio', { ki: .5, fi: .1, shadows: true });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .06, 32), new THREE.MeshStandardMaterial({ color: '#3a3f4a' })); t.position.set(0, .9, 0); S.scene.add(t);
  mask(S, { at: [0, 1.0, 0], rot: [-PI / 2 + .3, 0, .4] }).scale.setScalar(2); tank(S, { at: [.75, 0, -.3] });
  S.fx('lightCone', { at: [0, 3, 0], length: 2.2, radius: .7, color: '#fff3d0' });
  S.camera('static', { on: [.3, 1.05, 0], frame: 1.7, yaw: 20, height: 18 });
});
// 140: this really happened to S.M.
still('140', S => {
  S.room({ w: 6, d: 4, h: 3, front: 2, wall: '#3a3f4a', floorKind: 'wood' }); S.light('bulb', { ki: 1 });
  const np = S.info('newspaper', { name: 'THE SCIENCE DAILY', date: '2013', headline: 'WOMAN WHO FEELS NO FEAR\nPANICS AT ONE BREATH', sub: 'Lab test with carbon dioxide', draw: 'person', w: 1, h: 1.3, at: [0, 1.5, -1.9] });
  S.camera('static', { on: np, frame: 'mcu', yaw: 0, height: 3 }); S.subject = np;
});
// 141: in 2013, in a lab, with doctors watching
still('141', S => {
  const P = S.place('lab', { seed: 2, mood: 'day' });
  tank(S, { at: [.6, -.2] });
  S.info('digits', { text: '2013', h: .45, depth: .1, colors: '#f2b705', side: '#9a6a00', at: [-.6, 2.1, -1.2] });
  S.camera('static', { ...P.cams.wide });
});
// 142: and she panicked
still('142', /*tag:fear10*/ S => {
  S.sky(['#2a0c10', '#4a1418']); S.light('studio', { ki: 1 });
  S.info('gauge', { min: 0, max: 10, value: 10, title: 'FEAR', zones: [[0, 4, '#4caf50'], [4, 7, '#f2b705'], [7, 10, '#e53935']], ticks: 10, r: .4, readout: true, at: [0, 1.4, 0] });
  S.camera('static', { on: [0, 1.4, 0], frame: 1.3, yaw: 0, height: 2 });
});
// 143: gasping, waving at the mask and crying "Help me!"
still('143', S => {
  S.sky(['#05070d', '#0b1020']); S.light('studio', { ki: .5, fi: .1 });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .06, 32), new THREE.MeshStandardMaterial({ color: '#3a3f4a' })); t.position.set(0, .9, 0); S.scene.add(t);
  const m = mask(S, { at: [0, 1.0, 0], rot: [-PI / 2 + .3, 0, .4] }); m.scale.setScalar(2); tank(S, { at: [.75, 0, -.3] });
  S.fx('lightCone', { at: [0, 3, 0], length: 2.2, radius: .7, color: '#fff3d0' });
  S.info('speech', { text: 'Help me!', to: [0, 1.25, 0], side: 1, offset: [.15, .05], size: .07, in: S.t0 });
  S.camera('static', { on: [.3, 1.1, 0], frame: 1.8, yaw: 20, height: 18 });
});
// 144: the first time she had felt fear since she was a child
still('144', S => {
  S.room({ w: 6, d: 4, h: 3, front: 2, wall: '#3a3f4a', floorKind: 'wood' }); S.light('bulb', { ki: 1 });
  const doc = S.info('notice', { style: 'document', title: 'CASE FILE: PATIENT S.M.', org: 'NEUROLOGY RESEARCH UNIT', lines: ['Snakes: no fear', 'Knife: no fear', 'Haunted house: no fear', 'One breath of CO2: PANIC', 'First fear since childhood'], w: .9, h: 1.2, fix: 'pins', at: [0, 1.5, -1.95], highlight: [{ line: 3, t: S.t0 + .2 }, { line: 4, t: S.t0 + .4 }] });
  S.camera('static', { on: doc, frame: 'mcu', yaw: 6, height: 3 }); S.subject = doc;
});
// 145: two other patients with the same damage panicked too / 146: most of the healthy people didn't
still('145', S => {
  S.sky(['#0c1022', '#1a2240']); S.light('studio', { ki: 1.1 });
  const doc = S.info('notice', { style: 'card', title: 'PANICKED AFTER ONE BREATH', lines: ['No-fear patients:  3 of 3', 'Healthy people:  3 of 12'], textSize: 7, w: 1.2, h: .8, fix: 'none', at: [0, 1.4, 0] });
  S.camera('static', { on: doc, frame: 'ms', yaw: 0, height: 2 }); S.subject = doc;
});
// 147: think about that
again('147', 'nothing');
// 148: a man with a knife couldn't scare her. 149: one breath of air could.
again('148', 'knife');
again('149', 'maskalone');

// ---- 13 · two alarms
// 150: your brain doesn't have just one alarm
still('150', S => {
  brain(S, { stem: true });
  S.info('tag', { text: 'ALARM 1', color: '#ffa040', textColor: '#1a1a1a', w: .34, h: .16, string: false, at: [.62, 1.5, .4] });
  S.info('tag', { text: 'ALARM 2', color: '#4aa8ff', textColor: '#1a1a1a', w: .34, h: .16, string: false, at: [.45, .85, .1] });
  S.camera('static', { on: [0, 1.2, 0], frame: 1.6, yaw: 25, height: 8 });
});
// 151: the guard watches the world outside you: knives, snakes, strangers, edges
still('151', S => {
  const R = controlRoom(S, { screen: { title: 'WATCHING OUTSIDE', lines: ['knives', 'snakes', 'strangers', 'edges'] } });
  S.char(GUARD, { at: [0, -.6], ry: PI - .35, face: 'determined' });
  S.camera('static', { on: [0, 1.4, -1.4], frame: 2.6, yaw: 15, height: 6 });
});
// 152: deeper down, an older alarm watches something even more basic: the air inside you
still('152', /*tag:basement*/ S => {
  basement(S, { co2: 2 });
  S.camera('static', { on: [0, 1.5, -2.3], frame: 2.6, yaw: 0, height: 4 });
});
// 153: when carbon dioxide builds up, it means you might be suffocating
still('153', S => {
  const B = basement(S, { co2: 9.3 });
  S.camera('static', { on: B.gauge, frame: 'ms', yaw: 0, height: 2 }); S.subject = B.gauge;
});
// 154: that alarm doesn't need the guard to ring it
still('154', S => {
  basement(S, { co2: 9.6, alarm: true });
  S.camera('static', { on: [-.6, 1.6, -2.3], frame: 2.8, yaw: 15, height: 4 });
});
// 155: scientists even think the guard normally helps keep that inner alarm calm
still('155', S => {
  basement(S, { co2: 2 });
  const g = S.char(GUARD, { at: [-1, -1.3], ry: PI + .5, face: 'calm', pose: 'stop' });
  S.camera('static', { on: [-.8, 1.4, -2], frame: 2.8, yaw: 20, height: 5 });
});
// 156: so without the guard... the panic hit even harder
still('156', S => {
  basement(S, { co2: 10, alarm: true });
  S.fx('sparks', { at: [-1.6, 1.9, -2.2], t: S.t0 + .9, count: 30 });
  S.camera('static', { on: [-.6, 1.6, -2.3], frame: 2.4, yaw: -10, height: 4 });
  S.grade({ tint: [1.2, .85, .85] });
});
// 157: a small study: only three patients. but it changed how scientists think about fear.
still('157', S => {
  S.room({ w: 6, d: 4, h: 3, front: 2, wall: '#3a3f4a', floorKind: 'wood' }); S.light('bulb', { ki: 1 });
  const doc = S.info('notice', { style: 'document', title: 'Fear and panic in humans with\nbilateral amygdala damage', org: 'NATURE NEUROSCIENCE · 2013', lines: ['Feinstein and colleagues', 'Patients: 3', 'Small study. Big question:', 'Fear has more than one alarm.'], w: .9, h: 1.2, fix: 'pins', at: [0, 1.5, -1.95], highlight: { line: 3, t: S.t0 + .2 } });
  S.camera('static', { on: doc, frame: 'mcu', yaw: -6, height: 3 }); S.subject = doc;
});

// ---- 14 · the last line
// 158: that night, Zara opens her list one more time
still('158', S => {
  const P = kitchen(S, { mood: 'night' });
  const cl = P.seats['chair-left'];
  const zara = S.char(ZARA, { face: 'sad', scale: .88 }); zara.sit([cl.at[0], cl.y, cl.at[1]], S.t0 - 3, { ry: cl.ry, quick: true, pose: 'hold' });
  S.prop('notebook', { on: P.tops.table, at: [-.2, 0], rel: true, text: 'MATHS', open: true });
  zara.look(0, -.7, S.t0);
  S.camera('static', { on: zara, frame: 'ms', side: 45, height: 14 });
});
// 159: snakes, heights, strangers, knives: crossed off
still('159', S => { list(S, [0, 1, 3, 4, 5, 6, 7]); });
// 160: at the bottom, under everything, she writes one new line: "Not breathing." She doesn't cross it off.
still('160', S => { list(S, [0, 1, 3, 4, 5, 6, 7], { extra: 'Not breathing.' }); });
still('161', S => { list(S, [0, 1, 3, 4, 5, 6, 7], { extra: 'Not breathing.', frame: 'cu', place: [0, .35] }); });
// 163: a man with a knife, and you were annoyed. 164: one breath of air, and you were terrified.
again('163', 'annoyed');
again('164', 'terrified');
// 165: you can lose your fear of the world
still('165', S => {
  roof(S);
  const you = S.char(YOU, { at: [0, 1.5], ry: .2, face: 'calm', pose: 'behind' });
  S.camera('static', { on: [0, 1, -1], frame: 9, yaw: 140, height: 12 });
});
// 166: but your body keeps one fear for itself
still('166', S => {
  roof(S, { sky: 'night', light: 'night' });
  const you = S.char(YOU, { at: [0, 1.5], ry: 0, face: 'calm', pose: 'belly' });
  you.lids(.6, S.t0);
  S.camera('static', { on: you, frame: 'cu', side: 10 });
  S.grade({ vignette: .6 });
});
void again; void GUARD;
