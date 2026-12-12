// Style test: the "What if you could never sleep again?" cold open in the Stick stories look (16:9 letterbox).
// Same script and voice as the Blender test. One picture per clause, hard cuts.
import { shot } from '../engine.js';
const F = 1 / 24;
const ZARA = 'pip@teen';                 // the little sister (14 in the story)

// who: 'both' (default), 'you' or 'zara'. In the side view the passenger seat sits right behind the driver, so the
// sister is moved half a seat back to stay visible in two-shots; her close-ups leave the driver out.
function inCar(S, view, who = 'both') {
  const P = S.place('carInterior', { mood: 'night', color: '#b3262a', outside: 'trees', ...(view ? { view } : {}) });
  if (view !== 'front' && P.spots && P.spots.passenger) P.spots.passenger.x = -.72;
  const you = who !== 'zara' ? S.char('main', { sit: 'driver', face: 'neutral' }) : null;
  const zara = who !== 'you' && view !== 'front' ? S.char(ZARA, { sit: 'passenger', face: 'calm' }) : null;
  return { P, you, zara };
}

// ---- 1: three a.m. (the red car alone on the night street) ----
shot({ t0: 0, build(S) {
  const P = S.place('street', { mood: 'night', billboard: false, cars: false });
  const car = S.prop('car', { color: '#b3262a', driver: true, passenger: true, headlights: true, at: [-5, 1.2] });
  S.tick(t => { car.position.x = -5 + t * 4.2; });
  S.label('3:00 A.M. · HOUR 48');
  S.camera('auto', P.cam.wide);
  S.sfx('whoosh', .5, { gain: -14 });
  return { car };
} });

// ---- 2: your hands are on the wheel ----
shot({ say: 'Your hands are', build(S) {
  const { P, you, zara } = inCar(S, 'front');
  you.face('neutral', S.t0);
  S.camera('static', P.cam.wide);
  return { you, zara };
} });

// ---- 3: your little sister is asleep in the passenger seat ----
shot({ say: 'Your little sister', build(S) {
  const { P, you, zara } = inCar(S, null, 'zara');
  zara.face('sleepy', S.t0);
  S.camera('static', { on: zara, frame: 'cu' });
  S.pill('ZARA · ASLEEP', { word: 'asleep', theme: 'neutral' });
  return { you, zara };
} });

// ---- 4: you haven't slept in forty-eight hours ----
shot({ say: "You haven't slept", build(S) {
  const { P, you, zara } = inCar(S, null, 'you');
  you.face('tired', S.t0);
  S.camera('static', { on: you, frame: 'cu' });
  S.pill('48 HOURS AWAKE', { word: 'forty', theme: 'danger' });
  S.sfx('pop', S.at('forty'), { gain: -8 });
  return { you, zara };
} });

// ---- 5: and you feel... fine ----
shot({ say: 'And you feel', build(S) {
  const { P, you, zara } = inCar(S);
  you.face('smile', S.at('fine'));
  S.camera('static', { on: [-.42, 1.18, -.5], frame: { h: 1.35 } });
  return { you, zara };
} });

// ---- 6: then the road disappears (your eyes close, the picture goes black) ----
shot({ say: 'Then the road', build(S) {
  const { P, you, zara } = inCar(S, 'front');
  const tGo = S.at('disappears');
  you.face('sleepy', S.t0); you.face('calm', tGo);
  S.grade(t => ({ fade: Math.min(1, Math.max(0, (t - tGo) / .6)) }));
  S.camera('push', { on: you, from: 'ms', to: 'mcu', dur: S.t1 - S.t0 });
  return { you, zara };
} });

// ---- 7: one second. two. three. (black, a ring counts the seconds asleep) ----
shot({ say: 'One second', dark: true, hud: false, build(S) {
  S.backdrop('#000000');
  S.ring({ value: [[S.t0, 1], [S.at('Two'), 2], [S.at('Three', { after: .5 }), 3]], max: 3, big: true });
  S.sfx('heartbeat', S.at('One'), { dur: 2.6, gain: -10 });
  return {};
} });

// ---- 8: you were asleep. with your eyes open (the horn: a flash, the shock face) ----
shot({ say: 'You were asleep', trans: 'flash', build(S) {
  const { P, you, zara } = inCar(S, 'front');
  you.face('shock', S.t0);
  S.camera('static', { on: you, frame: 'mcu' });
  S.pill('EYES OPEN', { word: 'eyes', theme: 'danger' });
  S.sfx('horn', S.t0, { gain: -4 });
  return { you, zara };
} });

// ---- 9: and you had no idea (the car swerves back into its lane) ----
shot({ say: 'And you had', build(S) {
  const P = S.place('street', { mood: 'night', billboard: false, cars: false });
  const car = S.prop('car', { color: '#b3262a', driver: true, passenger: true, headlights: true, at: [-3, 1.6] });
  S.tick(t => { const u = t - S.t0; car.position.x = -3 + u * 3.6; car.position.z = 1.6 - .5 * Math.sin(Math.min(1, u / 1.1) * Math.PI); });
  S.pill('3 SECONDS ASLEEP', { word: 'no', theme: 'danger' });
  S.camera('auto', P.cam.wide);
  S.sfx('skid', S.t0, { gain: -8 });
  return { car };
} });

// ---- 10: so what if you could never sleep again? (the title over the night skyline) ----
shot({ say: 'So what if', trans: 'black', hud: false, build(S) {
  const P = S.place('skyline', { mood: 'night' });
  S.pill('WHAT IF YOU COULD NEVER SLEEP AGAIN?', { word: 'what', pos: 'center', h: 110, theme: 'fact' });
  S.camera('static', P.cam.wide);
  S.sfx('boom', S.at('what'), { gain: -8 });
  return {};
} });

// ---- 11: before this is over ----
shot({ say: 'Before this is', build(S) {
  const { P, you, zara } = inCar(S);
  you.face('worried', S.t0);
  S.camera('push', { on: [-.42, 1.18, -.5], frame: { h: 1.35 } });
  return { you, zara };
} });

// ---- 12: you'll find out you were wrong about one thing ----
shot({ say: "you'll find out", build(S) {
  const { P, you, zara } = inCar(S, null, 'you');
  you.face('worried', S.t0); you.face('thinking', S.at('wrong'));
  S.camera('static', { on: you, frame: 'cu' });
  S.pill('WRONG ABOUT ONE THING', { word: 'wrong', theme: 'predict' });
  return { you, zara };
} });

// ---- 13: and your sister will be the one who proves it (her eyes open) ----
shot({ say: 'And your sister', build(S) {
  const { P, you, zara } = inCar(S, null, 'zara');
  zara.face('sleepy', S.t0); zara.face('smug', S.at('proves'));
  S.camera('push', { on: zara, from: 'mcu', to: 'cu', dur: S.t1 - S.t0 });
  S.sfx('chime', S.at('proves'), { gain: -14 });
  return { you, zara };
} });
