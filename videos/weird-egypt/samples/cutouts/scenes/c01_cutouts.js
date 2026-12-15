// Look sample B ("real photo + cartoon people"): each picture is one of our cartoon people on flat green, no floor or
// set, so make_look_samples.py can key the green out and stand them on a real public-domain photo. Same slots as the
// main project (still k is photographed at 2 + 2k); the timing and the photo for each one live in make_look_samples.py.
import { still, block, beerJar, coneBread, softPillow, egyptMan, PHARAOH, DIGGER } from '../sets.js';
const PI = Math.PI;
const GREEN = S => { S.sky(['#00ff00', '#00ff00'], { sunGlow: 0 }); S.light('day', { shadows: false }); };
const FLAT = { grade: { bloom: 0, vignette: 0 }, dof: { on: false } };

// 0: the pharaoh, full length, hands on hips
still('0', S => { GREEN(S);
  const ph = S.char(PHARAOH, { at: [0, 0], ry: .25, face: 'smug', pose: 'hips' });
  S.camera('static', { on: ph, frame: 'ms' }); }, FLAT);
// 1: the pharaoh, close, hands on his head
still('1', S => { GREEN(S);
  const ph = S.char(PHARAOH, { at: [0, 0], ry: -.2, face: 'shocked', pose: 'head' });
  S.camera('static', { on: ph, frame: 'ms' }); }, FLAT);
// 2: "forget soft pillows": a man holds up a fluffy pillow, puzzled
still('2', S => { GREEN(S);
  const m = S.char(egyptMan(0), { at: [0, 0], ry: -.35, face: 'confused', pose: 'holdUp' });
  m.hold(softPillow(S), 'R');
  S.camera('static', { on: m, frame: 'ms' }); }, FLAT);
// 3: "curved headrests made of wood": a man points at the real headrest beside him
still('3', S => { GREEN(S);
  const m = S.char(egyptMan(1), { at: [0, 0], ry: .6, face: 'excited', pose: 'point' });
  S.camera('static', { on: m, frame: 'ms' }); }, FLAT);
// 4: "carved from stone": a man rubbing his sore neck
still('4', S => { GREEN(S);
  const m = S.char(egyptMan(2), { at: [0, 0], ry: -.5, face: 'pain', pose: 'head' });
  m.extra('stress', 0, 99);
  S.camera('static', { on: m, frame: 'ms' }); }, FLAT);
// 5: "not built by slaves": three workers haul a block on a sledge
still('5', S => { GREEN(S);
  block(S, { at: [-1.9, 0, -1.4] });
  [0, 1, 2].map(i => S.char(egyptMan(i), { at: [-.2 + i * .7, -1.3 + (i % 2) * .35], ry: PI / 2 + .35, face: 'effort', pose: 'reach' }));
  S.camera('static', { on: [-.5, .75, -1.3], frame: 8.4, height: 5 }); }, FLAT);
// 6: "archaeologists found the builders' town": an archaeologist points
still('6', S => { GREEN(S);
  const d = S.char(DIGGER(0), { at: [0, 0], ry: .5, face: 'excited', pose: 'point' });
  S.camera('static', { on: d, frame: 'ms' }); }, FLAT);
// 7: "their bakeries": a worker gasps at the bakery model
still('7', S => { GREEN(S);
  const m = S.char(egyptMan(3), { at: [0, 0], ry: -.5, face: 'starstruck', pose: 'mouth' });
  S.camera('static', { on: m, frame: 'ms' }); }, FLAT);
// 8: "paid... bread and beer": two workers, one raising his beer, one with bread
still('8', S => { GREEN(S);
  const a = S.char(egyptMan(1), { at: [-.45, 0], ry: .25, face: 'blissful', pose: 'holdUp' });
  const b = S.char(egyptMan(0), { at: [.5, -.2], ry: -.3, face: 'happy', pose: 'hold' });
  a.hold(beerJar(S, { scale: .7 }), 'R'); b.hold(coneBread(S), 'R');
  S.camera('static', { on: [0, 1.05, -.1], frame: 3.9 }); }, FLAT);
// 9: "not built by slaves": a worker, chin up, proud
still('9', S => { GREEN(S);
  const m = S.char(egyptMan(3), { at: [0, 0], ry: .2, face: 'proud', pose: 'proud' });
  S.camera('static', { on: m, frame: 'ms' }); }, FLAT);
