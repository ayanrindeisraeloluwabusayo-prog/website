// Part 3: the flashback (grey). "He says the gamblers asked for it ... how long they'd been losing."
import { shot, sfx, chips, THREE } from '../engine.js';
import { ROLLER, OWNER, wallClock } from '../models.js';

const clockOnWall = (S, h = 3, m = 50) => { const c = wallClock({ r: .3, h, m }); c.position.set(-6.97, 2.3, 0); c.rotation.y = Math.PI / 2; S.add(c); return c; };

// 16: the gamblers asked for it: big players at the table
shot({ say: 'He says the', grade: 'grey', trans: 'ghost', build(S) {
  S.set('casino'); clockOnWall(S);
  const a = S.person({ ...ROLLER, face: 'smug', at: [-3.1, 0, 1.45], ry: Math.PI });
  const b = S.person({ ...ROLLER, skin: 'brown', face: 'talk', at: [-4.55, 0, .25], ry: Math.PI / 2, phase: .4 });
  b.do('Idle_Talking_Loop', S.t0);
  S.camera('push', { on: a, yaw: 25, fill: .55 });
  return { a, b };
} });

// 17: decades ago, big players told the owners
shot({ say: 'Decades ago big', grade: 'grey', build(S) {
  S.set('casino'); clockOnWall(S);
  const p = S.person({ ...ROLLER, face: 'angry', at: [0, 0, .2], ry: 0 });
  const o = S.person({ ...OWNER, face: 'worried', at: [0, 0, 1.5], ry: Math.PI });
  p.do('Idle_Talking_Loop', S.t0);
  S.callout('DECADES AGO', { at: S.t0 + .05, style: 'pixel' });
  S.camera('push', { on: p, yaw: 180 + 18, fill: .5 });
  return { p, o };
} });

// 18: "take down the clocks": he points at the clock
shot({ say: 'take down the', grade: 'grey', build(S) {
  S.set('casino'); const c = clockOnWall(S);
  const p = S.person({ ...ROLLER, face: 'angry', at: [-3.6, 0, 1.2], ry: Math.atan2(-3.37, -1.2) });
  p.do('G_Point_Forward', S.t0);
  S.camera([{ t: S.t0, p: [-1.3, 1.6, 2.6], l: [-5.2, 1.8, .45], fov: 50 }, { t: S.t1, p: [-1.6, 1.62, 2.4], l: [-5.3, 1.85, .4], fov: 46 }]);
  p.fingers('point', S.t0 + .3, { hand: 'r' });
  S.subject = p;
  sfx('tick', S.at('clocks'));
  return { p, clock: c };
} });

// 19: "or we stop coming": he walks out, the owner panics
shot({ say: 'or we stop', grade: 'grey', trans: 'push-left', build(S) {
  S.set('casino');
  const p = S.person({ ...ROLLER, face: 'smug', at: [1.6, 0, 1.4], ry: Math.PI / 2 });
  p.walk([[4.6, 2.6]], { at: S.t0 + .1, pace: 1.2 });
  const o = S.person({ ...OWNER, face: 'scared', at: [-.6, 0, .9], ry: Math.PI / 2 });
  o.do('G_Hands_On_Head', S.t0 + .25);
  S.camera('push', { on: o, yaw: 30, fill: .55 });
  return { p, o };
} });

// 20: they didn't want a reminder of how late it was
shot({ say: "They didn't want", grade: 'grey', build(S) {
  S.set('casino'); const c = clockOnWall(S, 3, 50);
  S.camera('insert', { on: c, fill: .5 });
  sfx('tick', S.t0 + .3, { gain: -4 }); sfx('tick', S.t0 + 1.3, { gain: -4 });
  return { clock: c };
} });

// 21: or how long they'd been losing
shot({ say: 'or how long', grade: 'grey', build(S) {
  S.set('casino');
  const p = S.person({ ...ROLLER, face: 'sad', at: [-3.1, 0, 1.45], ry: Math.PI });
  const stack = chips(14, 'black'); stack.scale.setScalar(1.8); stack.position.set(-3.0, .82, .78); S.add(stack);
  S.tick(t => stack.userData.setCount(Math.round(14 - 12 * THREE.MathUtils.clamp((t - S.t0) / (S.dur - .2), 0, 1))));
  S.camera('face', { on: p, side: 30 });
  sfx('chips', S.t0 + .3, { gain: -6 });
  return { p, stack };
} });
