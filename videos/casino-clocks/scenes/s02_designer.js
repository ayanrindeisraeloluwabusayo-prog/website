// Part 2: the designer. "But the man who wrote the book ... His book runs 630 pages." (never his face: a back view, a name, a book)
import { shot, sfx } from '../engine.js';
import { AUTHOR, bigBook } from '../models.js';

// 12: the man who wrote the book: seen from behind at his desk
shot({ say: 'But the man', trans: 'black', build(S) {
  S.set('office');
  const man = S.person({ ...AUTHOR, face: 'neutral' });
  man.sit(S.scene.getObjectByName('chair desk'), { height: .43, at: S.t0, enter: false, clip: 'G_Typing_Seated_Loop' });
  S.camera('push', { on: man, yaw: 20, fill: .55 });
  sfx('typing', S.t0 + .2, { gain: -8 });
  return { man };
} });

// 13: ... calls that a myth
shot({ say: 'calls that a', set: 'void-red', trans: 'push-up', build(S) {
  const book = bigBook({ w: .5, d: .66, h: .2 }); book.position.set(0, .9, 0); book.rotation.set(.5, -.5, 0); book.userData.airborne = true; S.add(book);
  S.tick(t => { book.rotation.y = -.5 + (t - S.t0) * .35; });
  S.callout('MYTH', { at: S.at('myth'), style: 'pixel' });
  S.camera('push', { on: book, fill: .4 });
  sfx('thud', S.at('myth'));
  return { book };
} });

// 14: his name: a name tag over his back
shot({ say: 'Bill Friedman', build(S) {
  S.set('office');
  const man = S.person({ ...AUTHOR, face: 'neutral' });
  man.sit(S.scene.getObjectByName('chair desk'), { height: .43, at: S.t0, enter: false, clip: 'G_Typing_Seated_Loop' });
  S.callout('BILL FRIEDMAN', { at: S.t0 + .05, style: 'label', on: man, dy: -260 });
  S.camera('drift', { on: man, yaw: -35, fill: .5 });
  sfx('pop', S.t0 + .05);
  return { man };
} });

// 15: his book runs 630 pages
shot({ say: 'His book runs', set: 'studio', build(S) {
  const book = bigBook({ w: .5, d: .66, h: .2, color: 0x5a1a22 }); book.position.set(0, 0, 0); book.rotation.y = .4; S.add(book);
  S.callout('630', { at: S.at('630'), style: 'num', sub: 'PAGES' });
  S.camera('push', { on: book, fill: .3, height: 1.1 }); S.wide = true;
  sfx('ding', S.at('630'));
  return { book };
} });
