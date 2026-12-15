// Hook, #10 headrests, #9 paid builders (voice lines 0-5)
import { still, giza, house, headrest, softPillow, cat, block, beerJar, coneBread, egyptMan, egyptWoman, PHARAOH, DIGGER, THREE, tmat } from '../sets.js';
const PI = Math.PI;

// 0: the hook. Giza at golden hour, a pharaoh in front of the pyramids, our cat with its sign off to the side
still('0', S => {
  giza(S, { mood: 'warm' });
  const ph = S.char(PHARAOH, { at: [0, 0], ry: 0, face: 'smug', pose: 'hips' });
  cat(S, { at: [1.3, 0, -.6], ry: -.3, scale: 1.7, sign: 'FOLLOW!' });
  S.camera('static', { on: ph, frame: 'ws', height: 4 });
});
// 0+1.2: "...didn't know": the pharaoh leans in, shocked
still('0+1.2', S => {
  giza(S, { mood: 'warm' });
  const ph = S.char(PHARAOH, { at: [0, 0], ry: 0, face: 'shocked', pose: 'head' });
  S.camera('static', { on: ph, frame: 'mcu', side: 12 });
});
// 1: "forget soft pillows": a man holds up a fluffy modern pillow, puzzled
still('1', S => {
  house(S, { headrest: false });
  const m = S.char(egyptMan(0), { at: [.4, -.4], ry: -.2, face: 'confused', pose: 'holdUp' });
  m.hold(softPillow(S), 'R');
  S.camera('static', { on: m, frame: 'ms' });
});
// 2: the wooden headrest on the bed, close
still('2', /*tag:rest*/ S => {
  const h = house(S, {});
  const hr = S.scene.getObjectByName('headrest');
  S.camera('static', { on: hr, frame: 'ms', height: 20, side: 25 });
  void h;
});
// 2+1.5: a man beside his bed, sleepy, the headrest in hand
still('2+1.5', S => {
  house(S, { headrest: false });
  const m = S.char(egyptMan(1), { at: [.9, -.9], ry: -.3, face: 'sleepy', pose: 'holdUp' });
  m.hold(headrest(S, {}), 'R');
  S.camera('static', { on: m, frame: 'mcu', side: -10 });
});
// 2+3.0: "carved from stone": a grey stone headrest, and a man rubbing his sore neck
still('2+3.0', S => {
  house(S, { stone: true });
  const m = S.char(egyptMan(2), { at: [1.1, -.6], ry: -.5, face: 'pain', pose: 'head' });
  m.extra('stress', 0, 99);
  S.camera('static', { on: m, frame: 'ms', side: 20 });
});
// 3: "the pyramids": workers haul a stone block on a sledge toward a pyramid
still('3', /*tag:haul*/ S => {
  giza(S, { pyramids: false, rocks: false });
  S.prop('pyramid', { at: [6, -30], size: 26 });
  block(S, { at: [-2.6, 0, -1.6] });
  const men = [0, 1, 2, 3].map(i => S.char(egyptMan(i), { at: [-.4 + i * .8, -1.4 + (i % 2) * .4], ry: PI / 2 + .35, face: 'effort', pose: 'reach' }));
  S.camera('static', { on: [-.6, 1, -1.5], frame: 6.5, yaw: 15, height: 12 });
});
// 3+1.0: "not slaves": one worker, chin up, proud
still('3+1.0', S => {
  giza(S, {});
  const m = S.char(egyptMan(1), { at: [0, 0], ry: 0, face: 'smug', pose: 'proud' });
  S.camera('static', { on: m, frame: 'mcu', side: -15 });
});
// 4: archaeologists dig up the builders' town
still('4', S => {
  giza(S, {});
  const d0 = S.char(DIGGER(0), { at: [-.5, 0], ry: .4, face: 'excited', pose: 'point' });
  const d1 = S.char(DIGGER(1), { at: [.6, -.5], ry: -.3, face: 'surprised', pose: 'crouch' });
  for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(.9, .35 + (i % 2) * .2, .25), tmat('#b88a5a')); w.position.set(-1.8 + i * .9, .2, -2.2 - (i % 2) * .8); w.rotation.y = i * .7; S.add(w); }
  S.camera('static', { on: d0, frame: 'mws', side: 30, height: 10 });
  void d1;
});
// 4+1.6: "their bakeries": cone loaves by a mud oven
still('4+1.6', S => {
  giza(S, { mood: 'warm', pyramids: true });
  const oven = new THREE.Mesh(new THREE.SphereGeometry(.7, 20, 14, 0, PI * 2, 0, PI / 2), tmat('#a8703e')); oven.position.set(-.9, 0, -.8); S.add(oven);
  S.fx('smoke', { at: [-.9, .75, -.8] });
  for (let i = 0; i < 9; i++) coneBread(S, { at: [.2 + (i % 3) * .2, 0, -.5 + Math.floor(i / 3) * .2] });
  const baker = S.char(egyptWoman(1), { at: [.9, -1.1], ry: -.4, face: 'happy', pose: 'present' });
  S.camera('static', { on: baker, frame: 'ms', side: 25, height: 10 });
});
// 5: "paid workers... bread and beer": a row of builders eating and drinking, happy
still('5', S => {
  giza(S, { mood: 'warm' });
  const men = [0, 1, 2].map(i => S.char(egyptMan(i), { at: [-1 + i, 0], ry: 0, face: ['happy', 'laugh', 'blissful'][i], pose: i === 1 ? 'holdUp' : 'hold' }));
  men[0].hold(coneBread(S), 'R'); men[1].hold(beerJar(S, { scale: .7 }), 'R'); men[2].hold(coneBread(S), 'L');
  beerJar(S, { at: [.4, 0, .6] }); beerJar(S, { at: [-.5, 0, .7], scale: .8 });
  S.camera('static', { on: men[1], frame: 'mws' });
});
// 5+1.1: one worker raises his beer, blissful
still('5+1.1', S => {
  giza(S, { mood: 'warm' });
  const m = S.char(egyptMan(3), { at: [0, 0], ry: 0, face: 'blissful', pose: 'holdUp' });
  m.hold(beerJar(S, { scale: .7 }), 'R');
  S.camera('static', { on: m, frame: 'mcu', side: 12 });
});
