// Part 1: the casino floor. "Walk into a casino ... your money goes with them."
import { shot, sfx, led, chips, THREE } from '../engine.js';
import { HERO, DEALER, wallClock, clockGhost } from '../models.js';

const SIDE_WALL = -6.97;   // the casino's left wall (room is 14 m wide)

// 1: you walk in
shot({ say: 'Walk into a', build(S) {
  const C = S.set('casino');
  const you = S.person({ ...HERO, face: 'neutral', at: [.6, 0, -1.3], ry: 0 });
  you.walk([[.6, .5]], { at: S.t0 - .4, pace: 1.15 });
  S.camera('push', { on: you, yaw: 12, fill: .55 });
  return { you, ...C.props };
} });

// 2: you look around for a clock
shot({ say: 'and try to', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'thinking', at: [1.6, 0, 1.6], ry: Math.PI * .85 });
  you.lookAt([-3, 1.8, -3], S.t0 + .1); you.lookAt([3, 1.8, -3], S.at('find'));
  S.camera('face', { on: you, side: 25 });
  return { you };
} });

// 3: "You won't." the mark where a clock should be
shot({ say: "You won't", build(S) {
  S.set('casino');
  const mark = clockGhost(.3); mark.position.set(SIDE_WALL, 2.3, 0); mark.rotation.y = Math.PI / 2; S.add(mark);
  S.callout('?', { at: S.t0 + .1, style: 'banner' });
  S.camera('insert', { on: mark, fill: .5 });
  sfx('thud', S.t0 + .1, { gain: -6 });
  return { mark };
} });

// 4: no clocks, no windows
shot({ say: 'No clocks no', trans: 'push-left', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'worried', at: [0, 0, 1.2], ry: Math.PI });
  S.panel({ title: 'NO CLOCKS', sub: 'NO WINDOWS', at: S.t0 + .1 });
  S.camera('high', { on: you, fill: .2 }); S.wide = true;
  sfx('pop', S.t0 + .1); sfx('pop', S.at('windows'));
  return { you };
} });

// 5: just lights that never change
shot({ say: 'just lights that', build(S) {
  const C = S.set('casino');
  const m = C.props.slot5;
  S.camera('dutch', { on: m, dutch: 12, fill: .7, yaw: 25 });
  sfx('slot', S.t0 + .1, { gain: -8 });
  return { m };
} });

// 6: noon or four in the morning: one clock face jumps
shot({ say: 'In here it', set: 'void-purple', trans: 'mosaic', build(S) {
  const clock = led('12:00', { color: '#ff3a3a', h: .55 }); clock.position.set(0, 1.4, 0); S.add(clock);
  const four = S.at('4');
  S.tick(t => clock.userData.set(t >= four ? '4:00' : '12:00'));
  S.camera('push', { on: clock, fill: .35 });
  sfx('tick', S.at('noon')); sfx('tick', four, { gain: 2 });
  return { clock };
} });

// 7: the famous story: you play a machine
shot({ say: 'The famous story', build(S) {
  const C = S.set('casino');
  const you = S.person({ ...HERO, face: 'happy', at: [-.07, 0, -4.62 + .89], ry: Math.PI });
  you.do('KK_Interact', S.t0 + .1);
  S.camera('push', { on: you, yaw: 35, fill: .55 });
  sfx('click', S.t0 + .7);
  return { you, slot: C.props.slot5 };
} });

// 8: they hide the time: a dealer carries the clock off
shot({ say: 'they hide the', trans: 'push-right', build(S) {
  S.set('casino');
  const d = S.person({ ...DEALER, face: 'smug', at: [1.5, 0, .9], ry: Math.PI / 2 });
  const clock = wallClock({ r: .22, h: 2, m: 10 });
  d.hold(clock, { hand: 'r', grip: 'tray', at: S.t0 });
  d.walk([[4.5, .9]], { at: S.t0, pace: 1.2, clip: 'Walk_Carry_Loop' });
  S.camera('track', { on: d, dist: 3.4, dir: 1, height: 1.3 });
  sfx('whoosh', S.t0 + .05, { gain: -8 });
  return { d, clock };
} });

// 9: so you keep playing
shot({ say: 'so you keep', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'grin', at: [1, 0, -3.6], ry: 0 });
  S.camera('face', { on: you, side: -20 });
  return { you };
} });

// 10: you lose track of the hours: time runs past the machines
shot({ say: 'You lose track', build(S) {
  const C = S.set('casino');
  const you = S.person({ ...HERO, face: 'neutral', at: [-3, 0, -4.62 + .8], ry: Math.PI });
  you.do('G_Typing_Standing_Loop', S.t0);
  S.grade(t => { const k = (t - S.t0) / S.dur; return { sat: 1 - k * .4, bright: 1 - k * .25, vignette: .4 + k * .4 }; });
  S.camera('orbit', { on: you, speed: 38, yaw: 30, fill: .55 });
  sfx('slot', S.t0 + .2, { gain: -10 });
  return { you, slot: C.props.slot2 };
} });

// 11: and your money goes with them: the stack melts
shot({ say: 'and your money', build(S) {
  const C = S.set('casino');
  const stack = chips(22, 'black'); stack.scale.setScalar(2.2); stack.position.set(-3.1, .82, .62); S.add(stack);
  const t0 = S.at('money'), t1 = S.t1 - .2;
  S.tick(t => stack.userData.setCount(Math.round(22 - 19 * THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1))));
  S.camera('insert', { on: stack, fill: .45, yaw: 20 });
  sfx('chips', t0); sfx('chips', t0 + .7, { gain: -4 });
  return { stack, table: C.props.table1 };
} });
