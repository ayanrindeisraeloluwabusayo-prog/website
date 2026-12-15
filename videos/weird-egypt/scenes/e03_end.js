// #4 the first strike, #3 the walking sticks, #2 mummy medicine, #1 Cleopatra, the end card (voice lines 19-31)
import { still, giza, tomb, apothecary, moon, cat, sticks, stick, mummy, mortar, egyptMan, TUT, CLEO, GREEK, DIGGER, APOTHECARY,
  NOBLE, PHARAOH, block, THREE, tmat } from '../sets.js';
const PI = Math.PI;

// 19: "it doesn't stop there": tomb painters at work by torchlight
still('19', S => {
  tomb(S, {});
  const a = S.char(egyptMan(0), { at: [-.55, -1.4], ry: .5, face: 'determined', pose: 'reach' });
  const b = S.char(egyptMan(2), { at: [.6, -2.2], ry: -.5, face: 'effort', pose: 'reach' });
  S.camera('static', { on: [0, 1.1, -1.8], frame: 3, height: 6 });
  void a; void b;
});
// 20: "didn't get their grain": an empty grain basket, a worker staring into it
still('20', S => {
  tomb(S, { sarcophagus: false });
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(.32, .26, .28, 18, 1, true), tmat('#b8874a', { side: THREE.DoubleSide })); bk.position.set(0, .14, -.6); S.add(bk);
  const m = S.char(egyptMan(1), { at: [0, -1.1], ry: 0, face: 'shocked', pose: 'reachDown' });
  S.camera('static', { on: m, frame: 'ms', height: 18 });
});
// 20+1.8: the crew, hungry and cross, holding their bellies
still('20+1.8', S => {
  tomb(S, { sarcophagus: false });
  const men = [0, 1, 2, 3].map(i => S.char(egyptMan(i), { at: [-1.2 + i * .8, -1 - (i % 2) * .4], ry: 0, face: i % 2 ? 'angry' : 'annoyed', pose: 'belly' }));
  S.camera('static', { on: men[1], frame: 'mws', side: 10 });
});
// 21: "put down their tools and walked off the job": arms crossed outside, a hand-made sign
still('21', S => {
  giza(S, { mood: 'warm', rocks: false });
  const men = [0, 1, 2].map(i => S.char(egyptMan(i), { at: [-.9 + i * .9, 0], ry: 0, face: ['angry', 'smug', 'furious'][i], pose: 'cross' }));
  S.info('sign', { text: 'NO GRAIN\nNO WORK', style: 'wood', mount: 'posts', height: .5, w: 1.1, h: .55, at: [1.6, -.3], ry: -.2 });
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, .5), tmat('#7a4a24')); t.position.set(-.6 + i * .5, .02, .7); t.rotation.y = i; S.add(t); }
  S.camera('static', { on: men[1], frame: 'mws', height: 8 });
});
// 22: "the first strike in recorded history": one striker, close, fist up
still('22', S => {
  giza(S, { mood: 'warm' });
  const m = S.char(egyptMan(1), { at: [0, 0], ry: 0, face: 'determined', pose: 'fists' });
  S.camera('static', { on: m, frame: 'mcu', side: -14 });
});
// 23: "the boy king, Tutankhamun": young Tut with his walking stick
still('23', S => {
  tomb(S, {});
  const t = S.char(TUT, { at: [0, -1], ry: 0, face: 'smug', pose: 'hold' });
  t.hold(stick(S), 'R');
  S.camera('static', { on: t, frame: 'ms', side: 10 });
});
// 23+1.8: a whole wall of sticks in the tomb
still('23+1.8', S => {
  tomb(S, { sarcophagus: false });
  sticks(S, { at: [0, 0, -4.4], n: 18 }); sticks(S, { at: [0, 0, -3.6], n: 14 });
  const t = S.char(TUT, { at: [1, -1.6], ry: -.4, face: 'proud', pose: 'present' });
  S.camera('static', { on: [0, 1, -3.6], frame: 3, height: 8 });
  void t;
});
// 23+3.0: the gold knobs, close
still('23+3.0', S => {
  tomb(S, { sarcophagus: false });
  const r = sticks(S, { at: [0, 0, -3.6], n: 14 });
  S.camera('static', { on: [0, 1.25, -3.6], frame: 1.2, height: 5, side: 15 });
  void r;
});
// 24: "experts still argue": two archaeologists, one pointing, one cross
still('24', S => {
  tomb(S, {});
  const a = S.char(DIGGER(0), { at: [-.55, -1.2], ry: .7, face: 'angry', pose: 'point' });
  const b = S.char(DIGGER(1), { at: [.55, -1.3], ry: -.7, face: 'annoyed', pose: 'cross' });
  S.camera('static', { on: [0, 1.15, -1.25], frame: 2.4, height: 4 });
  void a; void b;
});
// 25: "Europeans ground up Egyptian mummies": a 1600s apothecary with a mummy on his counter
still('25', S => {
  const ap = apothecary(S);
  mummy(S, { at: [-.3, ap.counterTop, -.6], scale: .7 });
  const m = S.char(APOTHECARY, { at: [.5, .2], ry: -.3, face: 'scheming', pose: 'rub' });
  S.camera('static', { on: [.1, 1.1, -.3], frame: 3, height: 10 });
});
// 25+2.0: "into powder": the mortar of brown powder, close
still('25+2.0', S => {
  const ap = apothecary(S);
  const mo = mortar(S, { at: [0, ap.counterTop, -.5], scale: 1.3 });
  S.camera('static', { on: mo, frame: 'ms', height: 25 });
});
// 26: "swallowed it as medicine": a rich gentleman drinking from a cup, disgusted
still('26', S => {
  apothecary(S);
  const n = S.char(NOBLE, { at: [0, .3], ry: 0, face: 'disgusted', pose: 'mouth' });
  n.extra('sweat', 0, 99);
  S.camera('static', { on: n, frame: 'mcu', side: 12 });
});
// 27: "the weirdest one of all: Cleopatra": the queen in front of the pyramids
still('27', S => {
  giza(S, { mood: 'warm' });
  const c = S.char(CLEO, { at: [0, 0], ry: 0, face: 'smug', pose: 'hips' });
  S.camera('static', { on: c, frame: 'ms', side: 10 });
});
// 27+2.0: "the Moon landing": an astronaut on the Moon, the Earth up in the black sky
still('27+2.0', S => {
  moon(S);
  const a = S.char(DIGGER(0), { at: [0, 0], ry: .2, outfit: 'astronaut', face: 'excited', pose: 'wave' });
  S.camera('static', { on: a, frame: 'mws', height: 6, side: -10 });
});
// 27+3.4: "the building of the Great Pyramid": builders haul a block, the pyramid half built
still('27+3.4', S => {
  giza(S, { pyramids: false, rocks: false });
  S.prop('pyramid', { at: [4, -24], size: 26, kind: 'steps' });
  block(S, { at: [-2.4, 0, -1.4] });
  const men = [0, 1, 2].map(i => S.char(egyptMan(i), { at: [-.3 + i * .8, -1.2 + (i % 2) * .4], ry: PI / 2 + .35, face: 'effort', pose: 'reach' }));
  S.camera('static', { on: [-.4, 1.4, -2], frame: 8, yaw: 10, height: 10 });
  void men;
});
// 27+4.6: the timeline on the sand: PYRAMID 2560 BC ... CLEOPATRA 69 BC ...... MOON 1969 (she stands nearer the Moon)
still('27+4.6', S => {
  giza(S, { mood: 'warm', rocks: false });
  const rope = new THREE.Mesh(new THREE.BoxGeometry(6, .03, .05), tmat('#c9a46a')); rope.position.set(0, .02, -.2); S.add(rope);
  S.info('sign', { text: 'PYRAMID\n2560 BC', style: 'wood', mount: 'pole', height: .7, w: .75, h: .5, at: [-1.25, -.3] });
  S.info('sign', { text: 'CLEOPATRA\n69 BC', style: 'wood', mount: 'pole', height: .7, w: .8, h: .5, at: [.2, -.3] });
  S.info('sign', { text: 'MOON\n1969 AD', style: 'wood', mount: 'pole', height: .7, w: .75, h: .5, at: [1.45, -.3] });
  const c = S.char(CLEO, { at: [.75, -1.3], ry: -.2, face: 'shocked', pose: 'pointSide', scale: .9 });
  S.camera('static', { on: [.1, 1, -.5], frame: 6.8, height: 10 });
  void c;
});
// 28: "but here's the twist": Cleopatra close, a sly look
still('28', S => {
  giza(S, { mood: 'warm' });
  const c = S.char(CLEO, { at: [0, 0], ry: 0, face: 'scheming', pose: 'chin' });
  S.camera('static', { on: c, frame: 'cu', side: -14 });
});
// 29: "she wasn't from an Egyptian family": her Greek-speaking family lines up behind her
still('29', S => {
  giza(S, { mood: 'day' });
  const fam = [0, 1, 2].map(i => S.char(GREEK(i), { at: [-1 + i, -.8], ry: 0, face: ['proud', 'smug', 'calm'][i], pose: i === 1 ? 'hips' : 'behind' }));
  const c = S.char(CLEO, { at: [0, .2], ry: 0, face: 'wink', pose: 'present' });
  S.camera('static', { on: [0, 1.1, -.3], frame: 2.9 });
  void fam; void c;
});
// 30: "the first of them to learn Egyptian": she speaks Egyptian, the family stunned
still('30', S => {
  giza(S, { mood: 'day' });
  const fam = [0, 2].map(i => S.char(GREEK(i), { at: [-.9 + i * .9, -.9], ry: 0, face: 'shocked', pose: 'head' }));
  const c = S.char(CLEO, { at: [0, .1], ry: 0, face: 'smug', pose: 'present' });
  S.info('speech', { text: 'Ankh! Nefer! Hotep!', to: c, side: 1, in: 0 });
  S.camera('static', { on: [0, 1.15, -.3], frame: 2.7 });
  void fam;
});
// 30+1.8: Cleopatra close, proud
still('30+1.8', S => {
  giza(S, { mood: 'warm' });
  const c = S.char(CLEO, { at: [0, 0], ry: 0, face: 'proud', pose: 'proud' });
  S.camera('static', { on: c, frame: 'mcu', side: 14 });
});
// 31: the end card: our cat with the FOLLOW sign, the pharaoh behind it
still('31', S => {
  giza(S, { mood: 'warm', rocks: false });
  const c = cat(S, { at: [0, 0, 0], scale: 2.2, sign: 'FOLLOW\nFOR MORE' });
  S.char(PHARAOH, { at: [-1.3, -1.6], ry: .3, face: 'happy', pose: 'thumbsUp' });
  S.camera('static', { on: [.4, .9, 0], frame: 3.3, height: 8 });
  void c;
});
