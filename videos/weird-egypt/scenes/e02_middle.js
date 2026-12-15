// #8 eyebrows for the cat, #7 eyeliner, #6 toothpaste, #5 pregnancy test (voice lines 6-18)
import { still, giza, house, cat, kohlPot, handMirror, recipe, grainBag, seedPots, beerJar, egyptMan, egyptWoman, HISTORIAN,
  SCIENTIST, SCIENTIST2, DENTIST, THREE, tmat } from '../sets.js';
const PI = Math.PI;

// 6: "just the warm-up": the family cat on a cushion, smug
still('6', S => {
  house(S, {});
  const cush = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .12, 20), tmat('#2f7fb0')); cush.position.set(0, .06, -.4); S.add(cush);
  const c = cat(S, { at: [0, .12, -.4], scale: 1.3 });
  S.camera('static', { on: c, frame: 'ms', height: 12 });
});
// 7: "when a pet cat died": the family in tears around the cat, asleep for good on its cushion
still('7', S => {
  house(S, {});
  const cush = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .12, 20), tmat('#2f7fb0')); cush.position.set(0, .06, -.2); S.add(cush);
  cat(S, { at: [0, .12, -.2], lying: true, scale: 1.3 });
  const a = S.char(egyptMan(1), { at: [-.8, -.7], ry: .5, face: 'crying', pose: 'clasp' });
  const b = S.char(egyptWoman(0), { at: [.8, -.8], ry: -.5, face: 'crying', pose: 'mouth' });
  a.extra('tears', 0, 99); b.extra('tears', 0, 99);
  S.camera('static', { on: [0, .8, -.5], frame: 3.2, height: 14 });
});
// 7+1.4: "shaved off their eyebrows": a man with a little bronze razor at his brow, sad
still('7+1.4', S => {
  house(S, {});
  const m = S.char(egyptMan(0, { body: 'regular' }), { at: [0, -.5], ry: 0, face: 'sad', pose: 'head' });
  const razor = new THREE.Group(); const blade = new THREE.Mesh(new THREE.BoxGeometry(.08, .03, .006), tmat('#d9a441', { metal: .6, rough: .3 })); razor.add(blade); S.add(razor);
  m.hold(razor, 'R'); m.extra('gloom', 0, 99);
  S.camera('static', { on: m, frame: 'cu' });
});
// 7+2.4: the woman, brows gone, looking at the camera
still('7+2.4', S => {
  house(S, {});
  const w = S.char(egyptWoman(2), { at: [0, -.5], ry: 0, face: 'embarrassed', pose: 'clasp' });
  S.camera('static', { on: w, frame: 'mcu', side: -14 });
});
// 8: "the Greek historian Herodotus": an old Greek writer with a scroll on a stone terrace
still('8', S => {
  giza(S, { mood: 'day', pyramids: true });
  const h = S.char(HISTORIAN, { at: [0, 0], ry: 0, face: 'thinking', pose: 'chin' });
  S.prop('scroll', { at: [.6, .5], text: 'Histories, Book 2' });
  S.camera('static', { on: h, frame: 'ms', side: 20 });
});
// 8+1.2: Herodotus writing it down, smug
still('8+1.2', S => {
  giza(S, { mood: 'day' });
  const h = S.char(HISTORIAN, { at: [0, 0], ry: 0, face: 'smug', pose: 'holdUp' });
  h.hold(S.prop('quill-inkpot'), 'R');
  S.camera('static', { on: h, frame: 'mcu', side: -18 });
});
// 9: "it gets stranger": a man and a woman side by side, both with kohl pots
still('9', S => {
  house(S, {});
  const m = S.char(egyptMan(0, { body: 'regular' }), { at: [-.45, -.4], ry: .25, face: 'smug', pose: 'hold' });
  const w = S.char(egyptWoman(0), { at: [.45, -.5], ry: -.25, face: 'wink', pose: 'hold' });
  m.hold(kohlPot(S), 'R'); w.hold(handMirror(S), 'L');
  S.camera('static', { on: [0, 1.1, -.45], frame: 2.3 });
});
// 10: "thick black eyeliner": the woman close, mirror up, painting her eyes
still('10', S => {
  house(S, {});
  const w = S.char(egyptWoman(1), { at: [0, -.4], ry: 0, face: 'smug', pose: 'holdUp' });
  w.hold(handMirror(S), 'L'); w.hold(kohlPot(S), 'R');
  S.camera('static', { on: w, frame: 'mcu', side: 15 });
});
// 11: "a 2010 lab study": a modern lab, a scientist at the microscope
still('11', S => {
  S.place('lab', { era: 'modern', mood: 'day', seed: 2 });
  const s = S.char(SCIENTIST2, { at: [.4, .3], ry: -.4, face: 'thinking', pose: 'chin' });
  S.camera('static', { on: s, frame: 'ms', side: 25 });
});
// 11+1.6: "the lead in it": glowing flasks on the bench
still('11+1.6', S => {
  S.place('lab', { era: 'modern', mood: 'cold', seed: 2 });
  const s = S.char(SCIENTIST2, { at: [.3, .2], ry: -.3, face: 'surprised', pose: 'present' });
  S.camera('static', { on: s, frame: 'mcu', side: -20 });
});
// 11+2.8: "fight eye infections": the eyelined woman, eyes sparkling, thumbs up
still('11+2.8', S => {
  giza(S, { mood: 'warm' });
  const w = S.char(egyptWoman(1), { at: [0, 0], ry: 0, face: 'happy', pose: 'thumbsUp' });
  w.extra('sparkle', 0, 99);
  S.camera('static', { on: w, frame: 'mcu' });
});
// 12: "the oldest known recipe for toothpaste": a scribe writes on papyrus
still('12', S => {
  house(S, { headrest: false });
  const sc = S.char(egyptMan(2, { body: 'round', hair: 'bald' }), { at: [0, -.4], ry: 0, face: 'determined', pose: 'holdUp' });
  sc.hold(S.prop('quill-inkpot'), 'R');
  S.prop('scroll', { at: [.5, .2], text: 'salt · mint · iris · pepper' });
  S.camera('static', { on: sc, frame: 'ms', side: 15 });
});
// 13: the four ingredients laid out on a cloth
still('13', S => {
  house(S, { headrest: false });
  const t = new THREE.Mesh(new THREE.BoxGeometry(1.3, .6, .7), tmat('#8a5a2e')); t.position.set(0, .3, -.6); S.add(t);
  const r = recipe(S, { at: [0, .6, -.6] });
  S.camera('static', { on: r, frame: 'ms', height: 35 });
});
// 14: "a dentist tried it": a modern dentist brushing, cheerful
still('14', S => {
  S.room({ w: 5, d: 4, h: 3, front: 2, wall: '#dff1f2', floorKind: 'tiles', floor: '#cfdde0', ceiling: true });
  S.light('interior', { ki: 1.2 });
  S.prop('mirror', { at: [0, -1.95] }); S.prop('potted_plant', { at: [1.4, -1.6] });
  const d = S.char(DENTIST, { at: [0, -.4], ry: 0, face: 'happy', pose: 'mouth' });
  S.camera('static', { on: d, frame: 'mcu' });
});
// 14+0.8: "his gums bled": the same dentist, eyes wide, in pain
still('14+0.8', S => {
  S.room({ w: 5, d: 4, h: 3, front: 2, wall: '#dff1f2', floorKind: 'tiles', floor: '#cfdde0', ceiling: true });
  S.light('interior', { ki: 1.2 });
  const d = S.char(DENTIST, { at: [0, -.4], ry: 0, face: 'pain', pose: 'mouth' });
  d.extra('sweats', 0, 99);
  S.camera('static', { on: d, frame: 'cu', side: 10 });
});
// 15: "they had a pregnancy test": a young woman, hand on her belly, surprised
still('15', S => {
  house(S, {});
  const w = S.char(egyptWoman(0), { at: [0, -.3], ry: 0, face: 'surprised', pose: 'belly' });
  S.camera('static', { on: w, frame: 'mcu', side: 12 });
});
// 16: "a bag of barley and a bag of wheat": two labelled bags and a water jug
still('16', S => {
  house(S, { headrest: false });
  grainBag(S, { at: [-.3, 0, -.1], label: 'BARLEY' });
  grainBag(S, { at: [.3, 0, -.1], label: 'WHEAT', color: '#e0c890' });
  const w = S.char(egyptWoman(0), { at: [0, -.9], ry: 0, face: 'nervous', pose: 'reachDown' });
  S.camera('static', { on: [0, .5, -.4], frame: 2.4, height: 15 });
  void w;
});
// 17: "if the seeds sprouted": green shoots out of both bags, sparkles
still('17', S => {
  house(S, { headrest: false });
  grainBag(S, { at: [-.3, 0, -.1], label: 'BARLEY', sprout: true });
  grainBag(S, { at: [.3, 0, -.1], label: 'WHEAT', color: '#e0c890', sprout: true });
  S.fx('sparkle', { at: [0, .5, -.1] });
  S.camera('static', { on: [0, .3, -.1], frame: 2, height: 12 });
});
// 17+0.8: "she was pregnant": the woman cheering
still('17+0.8', S => {
  house(S, {});
  const w = S.char(egyptWoman(0), { at: [0, -.3], ry: 0, face: 'excited', pose: 'celebrate' });
  S.fx('confetti', { at: [0, 2.2, -.3] });
  S.camera('static', { on: w, frame: 'ms' });
});
// 18: "in 1963": a sixties lab, a scientist with rows of little seed pots
still('18', S => {
  S.place('lab', { era: '1919', mood: 'day', seed: 5 });
  const s = S.char(SCIENTIST, { at: [-.3, .5], ry: .3, face: 'skeptical', pose: 'chin' });
  S.camera('static', { on: s, frame: 'ms', side: 20 });
});
// 18+2.4: the pots: most of them have sprouted
still('18+2.4', S => {
  S.place('lab', { era: '1919', mood: 'day', seed: 5 });
  const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, .8, .6), tmat('#7a5a3a')); t.position.set(0, .4, 1.2); S.add(t);
  const p = seedPots(S, { at: [0, .8, 1.1] });
  S.camera('static', { on: p, frame: 'ms', height: 30 });
});
// 18+4.2: "seven times out of ten": the scientist beside a chalk board with 7 / 10
still('18+4.2', S => {
  S.place('lab', { era: '1919', mood: 'day', seed: 5 });
  const s = S.char(SCIENTIST, { at: [.5, .6], ry: -.3, face: 'starstruck', pose: 'present' });
  S.info('board', { style: 'chalk', w: 1.3, h: .9, mount: 'easel', at: [-.4, .5], ry: .25, items: [{ text: '7 / 10', pos: [.5, .5], size: .38, align: 'center' }] });
  S.camera('static', { on: [0, 1.2, .5], frame: 2.6 });
  void s;
});
