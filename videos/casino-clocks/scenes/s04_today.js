// Part 4: today. "And today? It barely matters ... It's later than you think."
import { shot, sfx, phone } from '../engine.js';
import { HERO, lockScreen } from '../models.js';

// 22: and today? it barely matters
shot({ say: 'And today it', trans: 'flash', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'smug', at: [.4, 0, 1.4], ry: Math.PI * .9 });
  you.do('G_Shrug', S.at('barely'));
  S.camera('push', { on: you, fill: .6 });
  return { you };
} });

// 23: everyone has a clock in their pocket
shot({ say: 'Everyone who walks', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'neutral', at: [0, 0, 1.2], ry: Math.PI });
  you.do('Idle_TalkingPhone_Loop', S.t0); you.hold(phone(lockScreen, { time: '4:12' }), { hand: 'r', grip: 'phone' });
  const crowd = S.crowd({ n: 7, area: [-4, -2.6, 4, 3], face: [0, 0], clips: ['Idle_TalkingPhone_Loop'], seed: 4 });
  crowd.forEach(a => a.hold(phone('text'), { hand: 'r', grip: 'phone' }));
  S.camera('high', { on: you, fill: .25 }); S.wide = true;
  sfx('phone', S.at('clock'), { gain: -6 });
  return { you };
} });

// 24: so next time you're in one, check your phone
shot({ say: 'So next time', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'talk', at: [0, 0, 1.6], ry: 0 });
  const ph = phone(lockScreen, { time: '4:12' });
  you.do('G_Thrust_Prop_Loop', S.at('check')); you.hold(ph, { hand: 'r', grip: 'phone' });
  S.callout('4:12 AM', { at: S.at('phone'), style: 'num', on: ph, dy: -170 });
  S.camera('push', { on: you, fill: .6 });
  sfx('pop', S.at('phone'));
  return { you, ph };
} });

// 25: it's later than you think
shot({ say: "It's later than", trans: 'push-up', build(S) {
  S.set('casino');
  const you = S.person({ ...HERO, face: 'shocked', at: [0, 0, 1.6], ry: 0 });
  you.do('Idle_TalkingPhone_Loop', S.t0); you.hold(phone(lockScreen, { time: '4:12' }), { hand: 'r', grip: 'phone' });
  S.camera('face', { on: you, side: 15 });
  sfx('thud', S.t0 + .05, { gain: -4 });
  return { you };
} });
