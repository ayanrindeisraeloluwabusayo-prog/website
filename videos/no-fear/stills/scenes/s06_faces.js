// 6 · The faces (lines 75-87) and 7 · Going back (lines 88-97).
import { still, again, kitchen, street, YOU, ZARA, THREE } from '../sets.js';
const PI = Math.PI;

function nightTable(S, o = {}) {
  const P = kitchen(S, { mood: 'night' });
  const cl = P.seats['chair-left'], cr = P.seats['chair-right'];
  let zara = null, you = null;
  if (o.zara !== false) { zara = S.char(ZARA, { face: o.zaraFace || 'neutral', scale: .88 }); zara.sit([cl.at[0], cl.y, cl.at[1]], S.t0 - 3, { ry: cl.ry, quick: true, pose: o.zaraPose }); }
  if (o.you !== false) { you = S.char(YOU, { face: o.youFace || 'neutral' }); you.sit([cr.at[0], cr.y, cr.at[1]], S.t0 - 3, { ry: cr.ry, quick: true, pose: o.youPose }); }
  if (zara && you) { zara.look(you, S.t0); you.look(zara, S.t0); }
  const book = S.prop('book', { on: P.tops.table, at: [-.15, .1], rel: true, text: 'THE BRAIN', color: '#8a3a3a' });
  return { P, zara, you, book };
}
/** Zara alone pulling a face, close, with the word you say under her */
function zaraFace(S, face, word) {
  const { zara } = nightTable(S, { you: false, zaraFace: face });
  S.camera('static', { on: zara, frame: 'cu', side: 35 });
  if (word) S.info('speech', { text: word, to: zara, side: -1, offset: [-.24, -.12], size: .06, in: S.t0 });
}

// ---- 6 · the faces
// 75: that night, Zara sits you down at the kitchen table
still('75', S => {
  const { P } = nightTable(S, { zaraFace: 'determined', youFace: 'neutral' });
  S.camera('static', { ...P.cams.wide });
});
// 76: she's been reading. she wants to try something.
still('76', S => {
  const { zara, book } = nightTable(S, { you: false, zaraFace: 'thinking', zaraPose: 'chin' });
  zara.look(book, S.t0);
  S.camera('static', { on: zara, frame: 'ms', side: 40, height: 16 });
});
// 77: she pulls faces, and you have to name them
still('77', S => {
  const { you } = nightTable(S, { zara: false, youFace: 'skeptical' });
  S.camera('static', { on: you, frame: 'mcu', side: -30 });
});
// 78: she smiles. "Happy." easy.
still('78', S => zaraFace(S, 'happy', 'Happy.'));
// 79: she frowns. "Angry."
still('79', S => zaraFace(S, 'angry', 'Angry.'));
// 80: her lips wobble. "Sad."
still('80', S => zaraFace(S, 'sad', 'Sad.'));
// 81: then she opens her eyes wide, pulls her mouth tight, and raises her eyebrows
still('81', /*tag:scaredface*/ S => {
  const { zara } = nightTable(S, { you: false, zaraFace: 'scared' });
  S.camera('static', { on: zara, frame: 'ecu', side: 25 });
});
// 82: you stare at her
still('82', S => {
  const { you } = nightTable(S, { zara: false, youFace: 'confused' });
  S.camera('static', { on: you, frame: 'cu', side: -25 });
});
// 83: you know you've seen this face before ... on her, by the gate (that night, remembered)
again('83+2.6', 'gate');
// 84: but you can't name it
still('84', S => {
  const { you } = nightTable(S, { zara: false, youFace: 'thinking', youPose: 'chin' });
  S.camera('static', { on: you, frame: 'mcu', side: -35 });
});
// 85: "It's scared. That's what scared looks like."
still('85', S => {
  const { zara } = nightTable(S, { you: false, zaraFace: 'sad' });
  S.info('speech', { text: "It's scared. That's what\nscared looks like.", to: zara, side: 1, offset: [.28, -.04], size: .055, in: S.t0 });
  S.camera('static', { on: zara, frame: 'mcu', side: 35, place: [-.25, 0] });
});
// 86: you look at her face again. 87: it means nothing to you.
again('86', 'scaredface');
still('87', /*tag:nothing*/ S => {
  const { you } = nightTable(S, { zara: false, youFace: 'neutral' });
  S.camera('static', { on: you, frame: 'ecu', side: -15 });
  S.grade({ bright: .8, vignette: .6, sat: .7 });
});

// ---- 7 · going back
// 88: and the night after the knife, you go back
still('88', S => {
  street(S);
  const you = S.char(YOU, { at: [-1, -3], ry: PI, face: 'calm' });
  S.camera('static', { on: [0, 1.5, -4], frame: 8, yaw: 8, height: 12 });
});
// 89: same street. same time. same shop.
still('89', S => {
  street(S);
  const you = S.char(YOU, { at: [-2.4, -16], ry: -PI / 2, face: 'calm' });
  S.camera('static', { on: you, frame: 'ws', yaw: 25, height: 6 });
});
// 91: you know exactly what happened there (the spot by the danfo)
still('91', S => {
  street(S);
  const you = S.char(YOU, { at: [-.75, 1.2], ry: PI / 2 - .5, face: 'neutral' });
  you.look(1, 0, S.t0);
  S.camera('static', { on: you, frame: 'ms', yaw: 50 });
});
// 93: Zara runs after you in her slippers, crying
still('93', S => {
  street(S);
  const zara = S.char(ZARA, { at: [-4.2, 3.2], ry: PI / 2 + .3, face: 'crying', scale: .88 });
  zara.walk([[-1.5, 1.6]], S.t0 - .6, { style: 'run' });
  zara.extra('tears', -1e3, 1e9);
  S.camera('static', { on: zara, frame: 'mws', yaw: 115, height: 4, lockAt: S.t0 + 1 });
});
// 94: "Normal people don't go back!"
still('94', S => {
  street(S);
  const zara = S.char(ZARA, { at: [-1.6, 1.8], ry: PI / 2 - .3, face: 'crying', pose: 'fists', scale: .88 });
  zara.extra('tears', -1e3, 1e9);
  S.info('speech', { text: "Normal people\ndon't go back!", to: zara, side: 1, offset: [.26, -.04], size: .06, in: S.t0 });
  S.camera('static', { on: zara, frame: 'mcu', side: 20, place: [-.25, 0] });
});
// 96: fear isn't weakness.
still('96', S => {
  street(S);
  const zara = S.char(ZARA, { at: [-1.6, 3.2], ry: PI, face: 'sad', scale: .88 });
  const you = S.char(YOU, { at: [-1.1, -.8], ry: PI, face: 'calm' });
  S.camera('static', { on: [-1.3, 1.1, 1.5], frame: 3.4, yaw: 0, height: 6 });
});
// 97: fear is what stops you walking back into the dark
still('97', /*tag:intodark*/ S => {
  street(S, { ki: .6 });
  const you = S.char(YOU, { at: [-.6, -9], ry: PI, face: 'calm' });
  S.camera('static', { on: [0, 1.2, -6], frame: 6, yaw: 0, height: 4 });
  S.grade({ bright: .7, vignette: .6 });
});
void THREE;
