// 1 · The knife (lines 0-16): the dark street, the man from behind the danfo, the bread, Zara at the gate.
import { still, street, knife, YOU, ZARA, ROBBER, THREE, pos } from '../sets.js';

const PI = Math.PI;
/** the standoff: you (bread + Coke) at YOU_AT facing +x-ish, the robber at ROB_AT facing you with the knife */
const YOU_AT = [-.75, 1.2], ROB_AT = [.55, 1.45], CHEAT = .55;   // both turned a little toward the camera side (+z)
function standoff(S, o = {}) {
  const st = street(S);
  let you = null, bread = null, coke = null;
  if (o.you !== false) {
  you = S.char(YOU, { at: o.youAt || YOU_AT, ry: o.youRy ?? PI / 2 - CHEAT, face: o.youFace || 'calm', pose: 'rest' });
  bread = S.prop('bread_loaf'); coke = S.prop('bottle', { kind: 'soda', text: 'COKE' });
  you.hold(bread, 'L'); you.hold(coke, 'R');
  }
  let rob = null, kn = null;
  if (o.robber !== false) {
    rob = S.char(ROBBER, { at: o.robAt || ROB_AT, ry: o.robRy ?? -PI / 2 + CHEAT, face: o.robFace || 'angry', pose: o.robPose || 'point' });
    kn = knife(S); rob.hold(kn, 'R');
  }
  return { ...st, you, rob, kn, bread, coke };
}

// 0: eleven at night, NEPA has taken light, the whole street dark (wide, high)
still('0', S => {
  const st = street(S);
  const you = S.char(YOU, { at: [-1, -7], ry: 0, face: 'calm' });
  const bread = S.prop('bread_loaf'); you.hold(bread, 'L');
  S.camera('static', { on: [0, 1.5, -6], frame: 9, yaw: 8, height: 14 });
  S.grade({ bright: .9 });
});
// 2: walking home with bread and a cold Coke
still('2', S => {
  const st = street(S);
  const you = S.char(YOU, { at: [-.8, -1], ry: .1, face: 'smile', pose: 'rest' });
  const bread = S.prop('bread_loaf'); const coke = S.prop('bottle', { kind: 'soda', text: 'COKE' });
  you.hold(bread, 'L'); you.hold(coke, 'R');
  S.camera('static', { on: you, frame: 'mws', side: 25 });
});
// 3: a man steps out from behind a parked danfo
still('3', S => {
  const st = standoff(S, { youAt: [-1.2, -1.5], youRy: .2, robAt: [1.3, .9], robRy: -PI / 2 - .5, robPose: 'rest', robFace: 'scheming' });
  S.camera('static', { on: st.rob, frame: 'ws', yaw: -28, height: 8, place: [.25, 0] });
});
// 4: he has a knife (close on the hand)
still('4', /*tag:knife*/ S => {
  const st = standoff(S, { robFace: 'angry', you: false });
  S.camera('static', { on: st.kn, frame: .8, yaw: -50, height: 6 });
  S.fx('glint', { on: st.kn, t: S.t0 + .9, size: .12, sfx: false });
});
// 5: "Phone. Now."
still('5', S => {
  const st = standoff(S, { robFace: 'furious', you: false });
  S.info('speech', { text: 'Phone. Now.', to: st.rob, side: 1, offset: [.32, -.05], size: .07, in: S.t0 });
  S.camera('static', { on: st.rob, frame: 'mcu', yaw: -40, place: [-.25, 0] });
});
// 6: your heart should be pounding... (you, calm, the knife in the foreground)
still('6', S => {
  const st = standoff(S, { youFace: 'neutral', robber: false });
  S.camera('static', { on: st.you, frame: 'mcu', yaw: 40 });
});
// 7: you just look at him... and you're annoyed
still('7', /*tag:annoyed*/ S => {
  const st = standoff(S, { youFace: 'annoyed', robber: false });
  st.you.look(1, 0, S.t0);
  S.camera('static', { on: st.you, frame: 'cu', yaw: 35 });
});
// 8: because your bread is getting cold
still('8', S => {
  const st = standoff(S, { youFace: 'annoyed', robber: false });
  st.you.look(st.bread, S.t0); st.you.headTo(st.bread, S.t0 - 1);
  S.fx('steam', { at: pos(st.bread).add(new THREE.Vector3(0, .08, 0)), count: 2, height: .2 });
  S.camera('static', { on: st.you, frame: 'ms', yaw: 25, height: 12 });
});
// 9: "Bros, you're blocking my road."
still('9', S => {
  const st = standoff(S, { youFace: 'bored' });
  S.info('speech', { text: "Bros, you're\nblocking my road.", to: st.you, side: -1, offset: [-.3, -.08], size: .06, in: S.t0 });
  S.camera('static', { on: [-.1, 1.2, 1.3], frame: 2.4, yaw: 8, height: 4 });
});
// 10: he stares at you. He's done this many times
still('10', S => {
  const st = standoff(S, { robFace: 'confused', robPose: 'point', you: false });
  S.camera('static', { on: st.rob, frame: 'mcu', yaw: -35 });
});
// 11: nobody has ever looked at his knife like it's a spoon (two-shot, side on)
still('11', S => {
  const st = standoff(S, { youFace: 'bored', robFace: 'skeptical' });
  st.rob.look(st.kn, S.t0);
  S.camera('static', { on: [-.1, 1.25, 1.3], frame: 2.6, yaw: 0, height: 4 });
});
// 12: he lowers it... and walks away
still('12', S => {
  const st = standoff(S, { youAt: [-.9, 1.4], youRy: -PI + .5, youFace: 'neutral', robAt: [1.2, -3.2], robRy: PI - .2, robPose: 'rest', robFace: 'confused' });
  S.camera('static', { on: [0, 1.1, -.5], frame: 3.6, yaw: -12, height: 6 });
});
// 13: at the gate, your little sister Zara saw everything
still('13', /*tag:gate*/ S => {
  const st = standoff(S, { robber: false, youAt: [-1.5, 2.2], youRy: -PI / 2 - .4, youFace: 'neutral' });
  const zara = S.char(ZARA, { at: [-4.3, 3.5], ry: PI / 2 + .3, face: 'terrified', pose: 'mouth', scale: .88 });
  S.camera('static', { on: zara, frame: 'ms', yaw: 60, height: 5, place: [.2, 0] });
});
// 14: she's shaking
still('14', S => {
  const st = standoff(S, { robber: false, youAt: [-1.5, 2.2], youRy: -PI / 2 - .4 });
  const zara = S.char(ZARA, { at: [-4.3, 3.5], ry: PI / 2 + .3, face: 'terrified', pose: 'cower', scale: .88 });
  zara.extra('sweats', -1e3, 1e9);
  S.camera('static', { on: zara, frame: 'cu', side: 10 });
});
// 15: you're not. And that's the problem.
still('15', S => {
  const st = standoff(S, { robber: false, youAt: [-1.5, 2.2], youRy: -PI / 2 - .4, youFace: 'neutral' });
  S.camera('static', { on: st.you, frame: 'cu', side: -10 });
  S.grade({ bright: .85, vignette: .5 });
});
