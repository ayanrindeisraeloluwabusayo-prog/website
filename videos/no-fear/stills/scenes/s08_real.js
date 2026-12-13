// 8 · She's real (lines 98-107), 9 · The rest of the list (108-114), 10 · You see (115-124).
// The real patient is never drawn: her story is told with places, objects, papers and diagrams.
import { still, again, controlRoom, brain, snake, basket, extra, YOU, GUARD, SCAMMER, THREE } from '../sets.js';
const PI = Math.PI;

/** a researcher's desk under a lamp: a case file on a cork board */
function caseBoard(S, o = {}) {
  S.room({ w: 6, d: 4, h: 3, front: 2, wall: '#3a3f4a', floorKind: 'wood' });
  S.light('bulb', { ki: 1 }); { const L = new THREE.PointLight('#ffe8c0', 6, 6, 1.5); L.position.set(0, 2.4, -.6); S.scene.add(L); }
  const doc = S.info('notice', { style: 'document', title: o.title || 'CASE FILE: PATIENT S.M.', org: 'NEUROLOGY RESEARCH UNIT',
    lines: o.lines || ['Patient: S.M. (initials only)', 'Condition: both amygdalae damaged', 'Fear: almost none', 'Status: under study'],
    w: .9, h: 1.2, fix: 'pins', at: [0, 1.5, -1.95], highlight: o.highlight });
  S.camera('static', { on: doc, frame: o.frame || 'mcu', yaw: o.yaw ?? 6, height: 3 });
  S.subject = doc;
  return doc;
}
/** a dial reading fear out of ten */
function fearGauge(S, v, o = {}) {
  return S.info('gauge', { min: 0, max: 10, value: v, title: 'FEAR', zones: [[0, 4, '#4caf50'], [4, 7, '#f2b705'], [7, 10, '#e53935']], ticks: 10, r: o.r || .4, readout: true, at: o.at || [0, 1.4, 0] });
}
function lab(S) { return S.place('lab', { seed: 2, mood: 'day' }); }

// ---- 8 · she's real
// 98: this sounds like a story (you on the dark street, the picture freezes)
again('98', 'intodark');
// 99: but everything strange that happened to you... happened to a real woman
still('99', S => { caseBoard(S, { title: 'A REAL CASE', lines: ['Snakes: no fear', 'Haunted house: no fear', 'Knife: annoyed, not afraid', 'Since childhood'] }); });
// 100: scientists call her S.M.
still('100', S => { caseBoard(S, { highlight: { line: 0, t: S.t0 + .2 } }); });
// 101: a pet shop; she said she hated snakes, then went straight to them
still('101', S => {
  const P = S.place('store', { seed: 4, mood: 'day', name: 'PAWS & SCALES PET SHOP' });
  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.2, .6, .6), new THREE.MeshStandardMaterial({ color: '#bfe6f2', transparent: true, opacity: .35 }));
  const sp = P.spots && Object.values(P.spots)[0] || [0, 0, 0];
  tank.position.set(sp[0], 1.15, sp[1] - .3); S.scene.add(tank);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.3, .85, .7), new THREE.MeshStandardMaterial({ color: '#5a4330' })); stand.position.set(sp[0], .42, sp[1] - .3); S.scene.add(stand);
  const sn = snake(S, { len: 1, waves: 3, at: [sp[0], .9, sp[1] - .3] }); void sn;
  S.info('tag', { text: 'PET SHOP', sub: 'SNAKES', color: '#f4e7c4', textColor: '#1f3f7a', w: .5, h: .25, at: [sp[0] + .5, 1.9, sp[1] - .2] });
  S.camera('static', { on: tank, frame: 'ms', yaw: 0, height: 8 });
  S.subject = tank;
});
// 101+5: picked one up and touched its tongue (the snake, close)
still('101+5', S => {
  S.sky(['#1d2b55', '#2b3d6b']); S.light('studio', { ki: 1.1 });
  const sn = snake(S, { len: 1.2, lift: .3, waves: 2.2, at: [0, 1, 0] });
  S.camera('static', { on: [.5, 1.2, 0], frame: .9, yaw: 30, height: 6 });
  S.fx('glint', { at: [.66, 1.05, 0], t: S.t0 + .9, size: .1, sfx: false });
});
// 102: a haunted building in Kentucky; others screamed; her fear never went above two out of ten
still('102', S => {
  S.sky('night', { stars: true }); S.light('night', { shadowSize: 14 });
  S.fog('#0c1022', 10, 50);
  S.floor({ size: [80, 80], kind: 'grass', color: '#24301e' });
  for (let i = 0; i < 3; i++) S.prop('house', { at: [-6.4 + i * 6.4, -8], floors: 2, color: '#6a6458', roof: '#2a2622', lit: i === 1 });
  S.prop('dead-tree', { at: [-5, -2] }); S.prop('dead-tree', { at: [6, -3] });
  S.fx('fog', { at: [0, 0, -4], size: 20, height: .8, color: '#8a90a8', opacity: .4 });
  S.info('sign', { text: 'OLD SANATORIUM\nKENTUCKY, USA', style: 'wood', mount: 'posts', height: .5, w: 1.6, h: .7, at: [-2.2, -.5], ry: .2 });
  S.camera('static', { on: [0, 3, -6], frame: 11, yaw: 0, height: 6 });
});
still('102+7', S => {
  S.sky(['#0c1022', '#1a2240']); S.light('studio', { ki: 1 });
  fearGauge(S, 2);
  S.camera('static', { on: [0, 1.4, 0], frame: 1.3, yaw: 0, height: 2 });
});
// 103: one night, a man held a knife to her in a park. she felt annoyed, not afraid.
still('103', /*tag:park*/ S => {
  const P = S.place('forest', { kind: 'park', seed: 3, mood: 'night' });
  S.camera('static', { ...P.cams.wide });
  S.grade({ bright: .8 });
});
still('103+3', S => {
  S.room({ w: 6, d: 4, h: 3, front: 2, wall: '#3a3f4a', floorKind: 'wood' }); S.light('bulb', { ki: 1 });
  const doc = S.info('notice', { style: 'document', title: 'DIARY NOTES', org: 'NEUROLOGY RESEARCH UNIT', lines: ['Held up at knifepoint in a park.', 'Felt: ANNOYED.', 'Felt: NOT AFRAID.'], w: .9, h: 1.1, fix: 'pins', at: [0, 1.5, -1.95], highlight: [{ line: 1, t: S.t0 + .2 }, { line: 2, t: S.t0 + .4 }] });
  S.camera('static', { on: doc, frame: 'mcu', yaw: -6, height: 3 }); S.subject = doc;
});
// 104: she's had a gun pointed at her too (the case file grows)
still('104', S => { caseBoard(S, { title: 'CASE FILE: PATIENT S.M.', lines: ['Held at knifepoint: not afraid', 'Gun pointed at her: not afraid', 'Next night: walked the same park'], highlight: { line: 1, t: S.t0 + .2 } }); });
// 105: the night after the knife, she walked through that same park again
again('105', 'park');
// 106: for three months, scientists checked in with her through the day
still('106', S => {
  const P = S.place('kids-bedroom', { seed: 7, mood: 'day', wall: '#b9c9a8' });
  const scr = S.info('screen', { device: 'phone', w: .34, at: [0, 1.35, .6], title: 'DAILY CHECK-IN', lines: ['How do you feel right now?', 'Happy  ■■■■■■', 'Sad  ■■', 'Fear  (none)'] });
  S.camera('static', { on: scr, frame: 'ms', yaw: 0, height: 2 }); S.subject = scr; S.dof({ aperture: .3 });
});
// 107: fear almost never showed up
still('107', S => {
  S.sky(['#0c1022', '#1a2240']); S.light('studio', { ki: 1.1 });
  const b = S.info('bars', { values: [8, 6, 5, 0], labels: ['HAPPY', 'CALM', 'SAD', 'FEAR'], item: 'block', colors: ['#f2b705', '#4caf50', '#3f6fd1', '#e53935'], showValues: false, at: [0, 0, 0] });
  S.camera('static', { on: b, frame: 'mcu', yaw: 0, height: 10 }); S.subject = b;
});

// ---- 9 · the rest of the list
// 108: and the strange little things? those are real too.
again('108', 'gone');
// 109: in one test, people walked towards her until she felt uncomfortable
function spaceTest(S, gap, label) {
  S.room({ w: 8, d: 5, h: 3, front: 2.5, wall: '#d8d4c8', floorKind: 'tiles', floor: '#c8c2b0' });
  S.light('interior', { ki: 1.05 });
  // a tape line on the floor with marks
  const tape = new THREE.Mesh(new THREE.BoxGeometry(4, .006, .06), new THREE.MeshStandardMaterial({ color: '#f2b705' })); tape.position.set(0, .004, .3); S.scene.add(tape);
  for (let i = 0; i <= 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.02, .007, .16), new THREE.MeshStandardMaterial({ color: '#1a1a1a' })); m.position.set(-2 + i * .5, .005, .3); S.scene.add(m); }
  const stand = S.char(extra(3), { at: [-1.3, .3], ry: PI / 2 - .3, face: 'neutral' });
  const walker = S.char(extra(5, { top: 'shirt-open', color: '#6a8aa8' }), { at: [-1.3 + gap, .3], ry: -PI / 2 + .3, face: 'neutral' });
  S.info('tag', { text: label, color: '#f4e7c4', textColor: '#1f3f7a', w: .9, h: .26, string: false, at: [-1.3 + gap / 2, 2.15, .2] });
  S.camera('static', { on: [-1.3 + gap / 2, 1.1, .3], frame: 3, yaw: 0, height: 5 });
}
still('109', S => spaceTest(S, 2.4, 'HOW CLOSE IS TOO CLOSE?'));
// 110: most people want about two arm-lengths of space
still('110', S => spaceTest(S, 1.3, 'MOST PEOPLE: ~2 ARM-LENGTHS'));
// 111: S.M. let them get about twice as close: around one foot from her face
still('111', S => spaceTest(S, .55, 'S.M.: ~1 FOOT'));
// 112: she struggles to read a scared face. happy, sad, angry, she knows. scared doesn't register.
still('112', S => {
  S.sky(['#2b2118', '#3d2f22']); S.light('studio', { ki: 1.1, fi: .6 });
  const faces = ['happy', 'sad', 'angry', 'scared'];
  faces.forEach((f, i) => {
    S.char(extra(i + 1), { at: [-1.8 + i * 1.2, 0], ry: 0, face: f });
    S.info('tag', { text: i < 3 ? '✓' : '?', color: i < 3 ? '#4caf50' : '#e53935', textColor: '#ffffff', w: .28, h: .28, string: false, at: [-1.8 + i * 1.2, 2.05, .2] });
  });
  S.camera('static', { on: [0, 1.45, 0], frame: 2.9, yaw: 0, height: 2 });
});
// 113: people with the same brain damage looked at photos of strangers
still('113', /*tag:strangers*/ S => {
  S.sky(['#2b2118', '#3d2f22']); S.light('studio', { ki: 1.1, fi: .6 });
  const looks = [extra(2), SCAMMER, extra(6), { ...SCAMMER, skin: 'deep', acc: [], top: { type: 'leather', color: '#3a2a22' } }, extra(4)];
  looks.forEach((L, i) => S.char(L, { at: [-2 + i * 1, 0], ry: 0, face: i % 2 ? 'scheming' : 'smile' }));
  S.camera('static', { on: [0, 1.3, 0], frame: 3.1, yaw: 0, height: 2 });
});
// 114: the faces everyone else found shady... looked fine to them
still('114', S => {
  S.sky(['#2b2118', '#3d2f22']); S.light('studio', { ki: 1.1, fi: .6 });
  const sc = S.char(SCAMMER, { at: [0, 0], ry: 0, face: 'scheming' });
  S.info('tag', { text: 'LOOKS FINE', color: '#4caf50', textColor: '#ffffff', w: .7, h: .22, string: false, at: [.62, 1.85, .2] });
  S.camera('static', { on: sc, frame: 'mcu', side: 0, place: [-.15, 0] });
});

// ---- 10 · you see
// 115: deep inside your brain are two tiny pieces shaped like almonds
still('115', S => { brain(S); S.camera('static', { on: [0, 1.25, 0], frame: 2.2, yaw: 25, height: 10 }); });
// 116: they're called the amygdala
still('116', S => {
  brain(S);
  S.info('tag', { text: 'AMYGDALA', sub: '(x2)', color: '#ffa040', textColor: '#1a1a1a', w: .5, h: .2, string: false, at: [.45, 1.75, .3] });
  S.camera('static', { on: [0, 1.3, .1], frame: 1.7, yaw: 15, height: 8 });
});
// 117: think of them as a security guard who never sleeps
still('117', /*tag:guard*/ S => {
  const R = controlRoom(S, { screen: { title: 'OUTSIDE', big: 'ALL CLEAR', ui: 'app' } });
  const g = S.char(GUARD, { at: [1.05, -.7], ry: -.45, face: 'determined', pose: 'cross' });
  S.prop('mug', { on: R.panel, at: [.5, -1.3] });
  S.camera('static', { on: [0, 1.3, -1], frame: 2.8, yaw: 20, height: 8 });
});
// 118: when danger comes close, the guard hits the alarm before you even have time to think
still('118', /*tag:alarm*/ S => {
  const R = controlRoom(S, { alarm: true, screen: { ui: 'error', big: 'DANGER!' } });
  const g = S.char(GUARD, { at: [0, -.6], ry: PI - .35, face: 'shocked', pose: 'reach' });
  S.camera('static', { on: g, frame: 'ms', yaw: 150, height: 8 });
  S.grade({ tint: [1.2, .85, .85] });
});
// 119: your heart races. your muscles get ready. your feet want to run.
still('119', S => {
  S.sky('day'); S.light('day', { shadowSize: 10 }); S.floor({ size: [60, 60], kind: 'grass', color: '#6a9a4a' });
  S.scatter(['tree', 'bush', 'rocks'], [-12, -14, 12, -4], 14, { seed: 3, gap: 1.5 });
  const you = S.char(YOU, { at: [0, 0], ry: .3, face: 'terrified' });
  you.walk([[2, 3]], S.t0 - .6, { style: 'run', arms: 'pump' });
  you.extra('sweats', -1e3, 1e9);
  S.camera('static', { on: you, frame: 'ms', yaw: 40, lockAt: S.t0 + 1 });
  S.grade({ tint: [1.15, .9, .9] });
});
// 120: a rare disease called Urbach-Wiethe slowly turned those two almonds hard, like little stones
still('120', S => { brain(S, { stone: true }); S.camera('static', { on: [0, 1.3, .1], frame: 1.7, yaw: 15, height: 8 }); });
// 121: only a few hundred people in the world have ever been diagnosed with it
still('121', S => {
  S.sky('space'); S.light('space');
  const gl = S.info('globe', { r: 1, stand: false, at: [0, 1.4, 0], face: { lat: 10, lon: 15, t0: S.t0, t1: S.t0 + .1 } });
  S.info('tag', { text: 'ONLY A FEW HUNDRED', sub: 'people ever diagnosed', color: '#f4e7c4', textColor: '#1f3f7a', w: 1, h: .32, string: false, at: [1.25, 2.3, .3] });
  S.camera('static', { on: [.3, 1.6, 0], frame: 3.4, yaw: 0, height: 4 });
});
// 122: in her, the guard is gone
still('122', /*tag:empty*/ S => {
  const R = controlRoom(S, { screen: { title: 'OUTSIDE', big: '...' } });
  S.prop('office_chair', { at: [0, -.6], ry: PI - .35 });
  S.camera('static', { on: [0, 1.2, -1], frame: 2.8, yaw: 20, height: 8 });
  S.grade({ bright: .75, sat: .6 });
});
// 123: so the alarm never rings
still('123', S => {
  const R = controlRoom(S, { screen: { title: 'OUTSIDE', big: '...' } });
  S.camera('static', { on: R.panel, frame: 'ms', yaw: 20, height: 30 });
  S.grade({ bright: .7, sat: .5, vignette: .5 });
});
// 124: not for snakes. not for strangers. not for knives.
still('124', S => { S.sky(['#1d2b55', '#2b3d6b']); S.light('studio', { ki: 1 }); basket(S, { at: [0, 1, 0], snakes: 3 }); S.camera('static', { on: [0, 1.1, 0], frame: 1, yaw: 0, height: 25 }); });
again('124+1.1', 'strangers');
again('124+2.3', 'knife');
void again;
