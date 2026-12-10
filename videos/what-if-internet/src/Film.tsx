// "What if the internet went off for a whole week?" in the low-poly What If style, look A (Studio Green).
// Every shot starts on a word of the narration; every move and card lands on its line.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { WORDS } from "./speech";
import { Character, SKIN, usePreload, type Cast } from "./models";
import { Bedroom, Car, Classroom, Living, Museum, Neighbourhood, Shop, Space, Street, Studio } from "./sets";
import { Badge, Bubble, Cash, Chat, Checklist, FONT, GREEN, Phone, Pill, RED, Stamp, Tiles, TopShade, Web, Week } from "./cards";
import { BigWords, Phrases } from "./Captions";

const W = WORDS;
const F = (i: number) => W[i].at;
export const END = W[W.length - 1].end + 12;
export const FRAMES = END + 84;
type V3 = [number, number, number];
type Cam = { p: V3; l: V3; p2?: V3; l2?: V3; fov?: number; fn?: (f: number) => { p: V3; l: V3 } };
export type Shot = { w: number; set: (f: number) => React.ReactNode; cast?: Cast[]; cam: Cam; ui?: React.ReactNode };

export const HERO = { model: "Casual_Male", skin: SKIN.brown };
const FULL: Cam = { p: [0, 3.2, 14], l: [0, 1.9, 0] };
const MED: Cam = { p: [0, 3.0, 9.5], l: [0, 2.0, 0] };
const CLOSE: Cam = { p: [0, 2.9, 6.4], l: [0, 2.3, 0] };
const push = (c: Cam, k = 0.82): Cam => ({ ...c, p2: [c.p[0] * k, c.l[1] + (c.p[1] - c.l[1]) * k, c.p[2] * k] });

const SHOTS: Shot[] = [];
const add = (w: number, make: (s: number, r: (i: number) => number) => Omit<Shot, "w">) => { const s = F(w); SHOTS.push({ w, ...make(s, (i) => F(i) - s) }); };

// 1. Hook: our host at the mic in the green studio (also the thumbnail frame)
add(0, () => ({ set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: push(MED, 0.94) }));
// 2. Morning: bedroom, he reaches for the phone on the bedside table
add(10, (s, r) => ({ set: () => <Bedroom />, cast: [{ ...HERO, pos: [-0.8, 0, -2.6], rot: 0.3, play: [["Idle", 0], ["PickUp", r(15)]] }],
  cam: { p: [-3.5, 3.6, 7.5], l: [-0.8, 2.0, -2.6], p2: [-2.6, 3.3, 5.8] } }));
// 3. No internet on the phone
add(19, (s, r) => ({ set: () => <Bedroom />, cast: [{ ...HERO, pos: [-0.8, 0, -2.6], rot: 0.3, play: [["PickUp", -40], ["Idle", r(22)]] }],
  cam: { p: [-1.6, 3.2, 3.2], l: [-0.8, 2.6, -2.6] }, ui: <Phone at={F(22)} screen="offline" top={170} /> }));
// 4. Not slow, not network issues: completely gone
add(26, () => ({ set: () => <Studio mic={false} />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: push(MED, 0.9),
  ui: <Checklist at={F(26)} title="WHAT IS IT?" items={[{ t: "Slow?", at: F(27), ok: false }, { t: "Network issues?", at: F(31), ok: false }, { t: "Completely gone", at: F(33), ok: true }]} top={200} /> }));
// 5. An entire week
add(34, () => ({ set: () => <Bedroom />, cast: [{ ...HERO, pos: [-0.8, 0, -2.6], rot: 0.3, play: [["Defeat", 0]] }], cam: { p: [0, 4.2, 10], l: [0, 2.2, -2.6], p2: [0, 3.6, 8.5] },
  ui: <Week at={F(36)} top={200} /> }));
// 6. At first, no panic: on the couch
add(43, (s, r) => ({ set: () => <Living />, cast: [{ ...HERO, pos: [0, 0.95, -3.9], play: [["SitDown", 0]] }], cam: { p: [0, 3.6, 9], l: [0, 2.0, -3], p2: [0, 3.4, 7.6] } }));
// 7. Restart, data off/on, SIM out and in
add(50, () => ({ set: () => <Living />, cast: [{ ...HERO, pos: [0, 0.95, -3.9], play: [["SitDown", -60]] }], cam: { p: [0, 3.4, 6.5], l: [0, 2.2, -3] },
  ui: <Checklist at={F(50)} title="TRYING TO FIX IT" items={[{ t: "Restart phone", at: F(51), ok: false }, { t: "Data off and on", at: F(54), ok: false }, { t: "SIM out and back in", at: F(62), ok: false }]} top={180} /> }));
// 8. The whole world is offline
add(70, (s) => ({ set: (f) => <Space dark={interpolate(f + s, [F(78), F(82) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />, cam: { p: [0, 4.5, 15], l: [0, 4.5, 0], p2: [0, 4.5, 12.5] },
  ui: <Stamp text="WORLD: OFFLINE" at={F(82)} top={1450} /> }));
// 9. Things get interesting: day one
add(83, () => ({ set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: push(FULL, 0.85), ui: <Pill text="DAY 1" at={F(83)} top={220} /> }));
// 10. Chats go silent
add(90, () => ({ set: () => <Living />, cast: [{ ...HERO, pos: [0, 0.95, -3.9], play: [["SitDown", -60]] }], cam: { p: [2, 3.6, 8], l: [0, 2.2, -3] },
  ui: <Chat at={F(90)} quietAt={F(93)} top={180} /> }));
// 11. The family group becomes a museum
add(102, () => ({ set: () => <Museum plinths={[-3.1, 0, 3.1]} />, cast: [
  { model: "OldClassy_Male", skin: SKIN.deep, pos: [-3.1, 1.2, -1], play: [["Idle", 0]] },
  { model: "OldClassy_Female", skin: SKIN.warm, pos: [0, 1.2, -1], play: [["Idle", 0]] },
  { model: "Casual2_Female", skin: SKIN.tan, pos: [3.1, 1.2, -1], play: [["Idle", 0]] }] as Cast[],
  cam: { p: [0, 4.0, 25], l: [0, 3.0, -1], p2: [0, 3.9, 22.5] },
  ui: <><Pill text="47 MESSAGES BEFORE BREAKFAST" at={F(108)} bg="#ffffff" color="#0b0b10" size={40} top={200} /><Stamp text="MUSEUM" at={F(115)} top={1430} color="#b3122e" /></> }));
// 12. Slow repliers finally have an excuse
add(116, (s, r) => ({ set: () => <Living tv="off" />, cast: [{ model: "Casual3_Male", skin: SKIN.warm, pos: [0, 0.95, -3.9], play: [["SitDown", -60]] }], cam: push({ p: [0, 3.4, 8], l: [0, 2.2, -3] }, 0.88),
  ui: <><Pill text="REPLY IN 3–5 BUSINESS DAYS" at={F(121)} bg="#ffffff" color="#0b0b10" top={260} size={44} /><Stamp text="EXCUSE APPROVED" at={F(132)} top={1430} color={GREEN} /></> }));
// 13. The money problem
add(134, () => ({ set: () => <Studio mic={false} />, cast: [{ ...HERO, play: [["Defeat", 0]] }], cam: push(MED, 0.9), ui: <Badge text="THE MONEY PROBLEM" at={F(136)} /> }));
// 14. Walk into a shop, pick up, "I'll transfer"
add(139, (s, r) => ({ set: () => <Shop />, cast: [
  { ...HERO, pos: [-7, 0, 1.5], rot: Math.PI / 2, to: [1.2, 0, 1.5], move: [0, r(143)], play: [["Walk", 0], ["PickUp", r(144)], ["Idle", r(149)]], turnTo: Math.PI * 0.85, turn: [r(143), r(146)] },
  { model: "Worker_Female", skin: SKIN.deep, pos: [3.8, 0, -3.2], rot: 0, play: [["Idle", 0]] }],
  cam: { p: [-2, 4, 12], l: [0, 2.2, 0], p2: [0.5, 3.8, 9.5] }, ui: <Bubble text={'"I\'ll transfer."'} at={F(152)} x={420} y={520} /> }));
// 15. The shopkeeper looks at you
add(154, () => ({ set: () => <Shop />, cast: [{ model: "Worker_Female", skin: SKIN.deep, pos: [3.8, 0, -3.2], rot: 0, play: [["Idle", 0]] }], cam: { p: [3.8, 3.1, 1.2], l: [3.8, 2.75, -3.2] } }));
// 16. You look at your phone: transfer failed
add(159, () => ({ set: () => <Shop />, cast: [{ ...HERO, pos: [1.2, 0, 1.5], rot: Math.PI * 0.85, play: [["Idle", 0]] }], cam: { p: [5.2, 3.0, 5.5], l: [1.2, 2.2, 1.5] },
  ui: <Phone at={F(160)} screen="transfer" top={160} tilt={4} /> }));
// 17. Both remembering what cash looks like
add(164, () => ({ set: () => <Shop />, cast: [{ ...HERO, pos: [1.2, 0, 1.5], rot: Math.PI * 0.85, play: [["Idle", 0]] }, { model: "Worker_Female", skin: SKIN.deep, pos: [3.8, 0, -3.2], play: [["Idle", 0]] }],
  cam: { p: [-1, 4.2, 11], l: [2.4, 2.2, -0.8], p2: [-0.6, 4, 9] }, ui: <Cash at={F(170)} top={240} /> }));
// 18. Transfers, payment apps, online services
add(175, () => ({ set: () => <Shop />, cast: [{ model: "Worker_Female", skin: SKIN.deep, pos: [3.8, 0, -3.2], play: [["Idle", 0]] }], cam: { p: [3, 4.4, 9], l: [3.8, 2.2, -3.2] },
  ui: <Checklist at={F(175)} items={[{ t: "Bank transfers", at: F(176), ok: false }, { t: "Payment apps", at: F(178), ok: false }, { t: "Online services", at: F(182), ok: false }]} top={180} /> }));
// 19. The person who doesn't carry cash
add(188, (s, r) => ({ set: () => <Studio mic={false} />, cast: [{ model: "Suit_Male", skin: SKIN.warm, play: [["Idle", 0], ["Defeat", r(199)]] }], cam: push(MED, 0.88),
  ui: <Bubble text={'"I don\'t carry cash."'} at={F(194)} x={540} y={430} /> }));
// 20. A very educational week
add(199, (s, r) => ({ set: () => <Studio mic={false} />, cast: [{ model: "Suit_Male", skin: SKIN.warm, play: [["Defeat", -10]] }], cam: push(CLOSE, 0.92), ui: <Stamp text="LESSON LEARNED" at={F(206)} top={1420} color="#b45309" /> }));
// 21. Going somewhere you've never been
add(209, () => ({ set: () => <Street signs />, cast: [{ ...HERO, pos: [-2.2, 0, 2], rot: -0.4, play: [["Idle", 0]] }], cam: { p: [1, 4, 11], l: [-1.5, 2.6, 1], p2: [0.5, 3.6, 9] } }));
// 22. No maps, no directions, no traffic check
add(218, () => ({ set: () => <Street signs />, cast: [{ ...HERO, pos: [-2.2, 0, 2], rot: -0.4, play: [["Idle", 0]] }], cam: { p: [-1.4, 3.1, 6], l: [-2.2, 2.6, 2] },
  ui: <Phone at={F(219)} screen="maps" top={170} /> }));
// 23. Just driving, trusting your sense of direction
add(230, (s, r) => ({ set: (f) => <Street carZ={10 - f * 0.16} />, cam: { p: [0, 0, 0], l: [0, 0, 0], fn: (f) => { const z = 10 - f * 0.16; return { p: [3.4, 5.6, z + 13], l: [1.6, 1.3, z - 1] }; } }, ui: <Pill text="SENSE OF DIRECTION: ?" at={F(235)} bg="#ffffff" color="#0b0b10" size={44} top={250} /> }));
// 24. Entertainment
add(246, () => ({ set: () => <Studio mic={false} />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: push(MED, 0.9), ui: <Badge text="ENTERTAINMENT" at={F(253)} bg="#7c3aed" /> }));
// 25. No video, no shorts, no films, no streaming
add(254, () => ({ set: () => <Living tv="static" />, cast: [{ ...HERO, pos: [0, 0.95, -3.9], play: [["SitDown", -60]] }], cam: { p: [0, 3.8, 9], l: [0, 2.2, -2] },
  ui: <Tiles at={F(254)} top={170} items={[{ t: "Videos", c: "#ef4444", e: "▶️", off: F(255) + 4 }, { t: "Short videos", c: "#111827", e: "📱", off: F(257) + 4 }, { t: "Films", c: "#b91c1c", e: "🎬", off: F(259) + 4 }, { t: "Music", c: "#16a34a", e: "🎧", off: F(261) + 4 }]} /> }));
// 26. Discovering the music player
add(263, (s, r) => ({ set: () => <Living tv="off" />, cast: [{ model: "Casual2_Female", skin: SKIN.tan, pos: [0, 0, -1], play: [["Idle", 0], ["Victory", r(272)]] }], cam: push({ p: [0, 3.4, 8], l: [0, 2.3, -1] }, 0.88),
  ui: <Phone at={F(270)} screen="music" top={150} /> }));
// 27. Never downloaded a single song
add(276, (s, r) => ({ set: () => <Living tv="off" />, cast: [{ model: "Casual3_Male", skin: SKIN.deep, pos: [0, 0, -1], play: [["Idle", 0], ["Defeat", r(282)]] }], cam: push({ p: [0, 3.4, 8], l: [0, 2.3, -1] }, 0.88),
  ui: <Phone at={F(281)} screen="nosongs" top={150} tilt={3} /> }));
// 28. School and work feel different
add(288, () => ({ set: () => <Classroom />, cast: [
  { model: "Suit_Female", skin: SKIN.warm, pos: [0, 0, -5], play: [["Idle", 0]] },
  { model: "Casual_Female", skin: SKIN.tan, pos: [-3, 0, 0.6], rot: Math.PI, play: [["Idle", 0]] }, { model: "Casual2_Male", skin: SKIN.brown, pos: [3, 0, 0.6], rot: Math.PI, play: [["Idle", 0]] }],
  cam: { p: [0, 7, 19], l: [0, 2.0, -2], p2: [0, 6.4, 16.5] } }));
// 29. Classes, documents, emails, meetings
add(295, () => ({ set: () => <Classroom />, cast: [{ model: "Suit_Female", skin: SKIN.warm, pos: [0, 0, -5], play: [["Defeat", 0]] }], cam: { p: [0, 3.6, 4], l: [0, 2.6, -5] },
  ui: <Checklist at={F(295)} items={[{ t: "Online classes", at: F(296), ok: false }, { t: "Cloud documents", at: F(298), ok: false }, { t: "Emails", at: F(299), ok: false }, { t: "Remote meetings", at: F(302), ok: false }]} top={150} /> }));
// 30. Here's something interesting
add(308, () => ({ set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: push(CLOSE, 0.9), ui: <Pill text="BUT WAIT" at={F(309)} bg="#f59e0b" top={220} /> }));
// 31. What still works
add(312, () => ({ set: () => <Neighbourhood />, cast: [{ ...HERO, pos: [0, 0, 0], play: [["Idle", 0]] }], cam: { p: [0, 4, 11], l: [0, 2.4, -1] },
  ui: <Checklist at={F(316)} title="STILL WORKS" items={[{ t: "Electricity", at: F(319), ok: true }, { t: "Phone calls", at: F(322), ok: true }, { t: "Text messages", at: F(325), ok: true }]} top={180} /> }));
// 32. Everything depends on being connected
add(328, () => ({ set: () => <Studio mic={false} ring />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: { p: [0, 4, 14], l: [0, 3, 0] },
  ui: <Web at={F(329)} snapAt={F(339)} top={170} /> }));
// 33. Day three: talking to the neighbours
add(348, (s, r) => ({ set: () => <Neighbourhood />, cast: [
  { ...HERO, pos: [-1.5, 0, -1.8], rot: 0.6, play: [["Idle", 0]] }, { model: "OldClassy_Female", skin: SKIN.warm, pos: [1.6, 0, -5.4], rot: -0.6, play: [["Idle", 0]] }],
  cam: { p: [0, 4.2, 12], l: [0, 2.2, -3.4], p2: [0, 4.0, 10.5] },
  ui: <><Pill text="DAY 3" at={F(348)} top={220} /><Bubble text="Good morning, neighbour!" at={F(355)} x={330} y={560} /><Bubble text="Oh! Hello!" at={F(358)} x={760} y={680} blue /></> }));
// 34. Day five: football outside
add(361, (s, r) => ({ set: (f) => { const t = f / 30; return <Neighbourhood ball={[Math.sin(t * 2.4) * 3, 0.38 + Math.abs(Math.sin(t * 4.8)) * 1.6, 1 + Math.cos(t * 2.4) * 1.2]} />; }, cast: [
  { ...HERO, pos: [-4, 0, 1], rot: 1.2, play: [["Run", 0]], to: [-1.5, 0, 2], move: [0, 60] },
  { model: "Casual2_Male", skin: SKIN.deep, pos: [4, 0, 0], rot: -1.2, play: [["Jump", 0, true]] },
  { model: "Casual_Female", skin: SKIN.tan, pos: [0.5, 0, -2.5], rot: 0.2, play: [["Victory", 10, true]] }],
  cam: { p: [0, 4.5, 13], l: [0, 1.8, 0], p2: [1, 4.2, 11] }, ui: <Pill text="DAY 5" at={F(361)} top={220} /> }));
// 35. Day seven: when is it coming back?
add(370, (s, r) => ({ set: () => <Neighbourhood />, cast: [
  { ...HERO, pos: [0, 0, 1], play: [["Idle", 0]] },
  { model: "Casual2_Male", skin: SKIN.deep, pos: [-3, 0, -1], rot: 0.3, play: [["Idle", 4]] }, { model: "Casual_Female", skin: SKIN.tan, pos: [3, 0, -1], rot: -0.3, play: [["Idle", 8]] },
  { model: "OldClassy_Female", skin: SKIN.warm, pos: [-1.5, 0, -3.5], play: [["Idle", 2]] }, { model: "Worker_Male", skin: SKIN.brown, pos: [1.6, 0, -3.5], play: [["Idle", 6]] }],
  cam: { p: [0, 4.4, 12], l: [0, 2.2, -1], p2: [0, 4, 10] },
  ui: <><Pill text="DAY 7" at={F(370)} top={220} /><Bubble text="Is it back yet?" at={F(377)} x={300} y={600} /><Bubble text="Any network?" at={F(380)} x={790} y={700} blue /></> }));
// 36. We can survive without it for a week
add(384, (s, r) => ({ set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0], ["Victory", r(388)]] }], cam: push(FULL, 0.86), ui: <Stamp text="SURVIVED 7 DAYS" at={F(394)} top={1420} color={GREEN} /> }));
// 37. But can it survive without us?
add(395, () => ({ set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]] }], cam: push(MED, 0.88), ui: <Phone at={F(397) + 4} screen="sad" top={160} /> }));

const CamRig: React.FC<{ cam: Cam; len: number }> = ({ cam, len }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const t = Math.min(1, f / Math.max(1, len));
  const e = t * t * (3 - 2 * t);
  const fx = cam.fn ? cam.fn(f) : null;
  const p = fx ? new THREE.Vector3(...fx.p) : new THREE.Vector3(...cam.p).lerp(new THREE.Vector3(...(cam.p2 ?? cam.p)), e);
  const l = fx ? new THREE.Vector3(...fx.l) : new THREE.Vector3(...cam.l).lerp(new THREE.Vector3(...(cam.l2 ?? cam.l)), e);
  camera.position.copy(p); camera.lookAt(l);
  return null;
};

export const Shot3D: React.FC<{ shot: Shot; len: number }> = ({ shot, len }) => {
  const f = useCurrentFrame();
  return (
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: shot.cam.fov ?? 34, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <CamRig cam={shot.cam} len={len} />
      {shot.set(f)}
      {(shot.cast ?? []).map((c, i) => <Character key={i} {...c} from={0} />)}
    </ThreeCanvas>
  );
};

/** End card: logo-like title lands, a cursor clicks the follow button */
const EndCard: React.FC = () => {
  const f = useCurrentFrame() - END;
  const click = 46;
  const cx = interpolate(f, [18, click], [880, 560], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const cy = interpolate(f, [18, click], [1700, 1395], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const press = f >= click && f < click + 6 ? 0.92 : 1;
  return <AbsoluteFill>
    <BigWords lines={[{ idx: [], color: "#fff", top: 0, size: 10 }]} until={0} />
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 150, color: "#FFE23B",
      paintOrder: "stroke fill", WebkitTextStroke: "24px #0b0b10", transform: `scale(${interpolate(f, [0, 8], [0.4, 1], { extrapolateRight: "clamp" })})` } as React.CSSProperties}>WHAT IF?</div>
    <div style={{ position: "absolute", top: 1350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: f >= click ? "#ffffff" : GREEN, color: f >= click ? GREEN : "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 58, padding: "22px 60px", borderRadius: 999,
        transform: `scale(${press * interpolate(f, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`, boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>{f >= click ? "✓ FOLLOWING" : "FOLLOW FOR MORE"}</div></div>
    <svg viewBox="0 0 24 24" style={{ position: "absolute", left: cx, top: cy, width: 90, height: 90, opacity: f > 14 ? 1 : 0, transform: `scale(${press})`, filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.4))" }}>
      <path d="M4 2 L4 20 L9 15 L12 22 L15 21 L12 14 L19 14 Z" fill="#fff" stroke="#0b0b10" strokeWidth="1.5" strokeLinejoin="round" /></svg>
  </AbsoluteFill>;
};

// music: steady bed, dipping a little under the voice; MUSIC_GAIN is calibrated after the first mix
const { musicGain: MUSIC_GAIN = 1.275, stem = "all" } = getInputProps() as { musicGain?: number; stem?: string };
const talking = (x: number) => W.some((w) => x >= w.at - 3 && x < w.end + 3);
const musicLevel = (x: number) => {
  let duck = 0; for (let d = -6; d <= 6; d += 3) duck += talking(x + d) ? 1 : 0;
  let lv = 0.3 - 0.09 * (duck / 5);
  if (x < 6) lv *= x / 6;
  if (x > FRAMES - 30) lv *= Math.max(0, (FRAMES - x) / 30);
  return lv * MUSIC_GAIN;
};
// UI sounds on visible actions: [frame, sound, volume] (played at 0.4x)
const SFX: [number, string, number][] = [
  [0, "whoosh-film", 0.35], [F(22), "pop", 0.3], [F(27), "pop", 0.25], [F(31), "pop", 0.25], [F(33), "chime", 0.3], [F(36), "pop", 0.25],
  [F(51), "pop", 0.25], [F(54), "pop", 0.25], [F(62), "pop", 0.25], [F(82), "drop", 0.35], [F(83), "pop", 0.3], [F(93), "glitch-a", 0.25],
  [F(108), "pop", 0.25], [F(115), "marker", 0.35], [F(121), "pop", 0.25], [F(132), "marker", 0.35], [F(136), "whoosh", 0.3], [F(152), "pop", 0.3],
  [F(160), "whoosh", 0.25], [F(160) + 30, "glitch-b", 0.25], [F(170), "chime", 0.3], [F(176), "pop", 0.25], [F(178), "pop", 0.25], [F(182), "pop", 0.25],
  [F(194), "pop", 0.3], [F(206), "marker", 0.35], [F(219), "whoosh", 0.25], [F(219) + 20, "glitch-a", 0.2], [F(235), "pop", 0.25], [F(253), "whoosh", 0.3],
  [F(255) + 4, "pop", 0.2], [F(257) + 4, "pop", 0.2], [F(259) + 4, "pop", 0.2], [F(261) + 4, "pop", 0.2], [F(270), "chime", 0.3], [F(281), "drop", 0.3],
  [F(296), "pop", 0.2], [F(298), "pop", 0.2], [F(299), "pop", 0.2], [F(302), "pop", 0.2], [F(309), "pop", 0.3], [F(319), "chime", 0.25], [F(322), "chime", 0.25],
  [F(325), "chime", 0.25], [F(329), "whoosh", 0.25], [F(339), "glitch-b", 0.25], [F(348), "pop", 0.3], [F(355), "pop", 0.25], [F(358), "pop", 0.25],
  [F(361), "pop", 0.3], [F(370), "pop", 0.3], [F(377), "pop", 0.25], [F(380), "pop", 0.25], [F(394), "marker", 0.35], [F(397) + 4, "whoosh", 0.25],
  [END, "firework", 0.35], [END + 46, "pop", 0.4],
];

const MODELS = Array.from(new Set(["Casual_Male", ...SHOTS.flatMap((s) => (s.cast ?? []).map((c) => c.model))]));

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  if (!usePreload(MODELS)) return null;
  return (
    <AbsoluteFill style={{ background: "#0f4d3a" }}>
      {SHOTS.map((s, i) => {
        const a = s.w === 0 ? 0 : F(s.w) - 2, b = i + 1 < SHOTS.length ? F(SHOTS[i + 1].w) - 2 : END;
        return <Sequence key={i} from={a} durationInFrames={b - a} layout="none"><AbsoluteFill><Shot3D shot={s} len={b - a} /></AbsoluteFill></Sequence>;
      })}
      <Sequence from={END} durationInFrames={FRAMES - END} layout="none"><AbsoluteFill><Shot3D shot={{ w: 0, set: () => <Studio />, cast: [{ ...HERO, play: [["Victory", 0]] }], cam: push(FULL, 0.9) }} len={FRAMES - END} /></AbsoluteFill></Sequence>
      <TopShade />
      {SHOTS.map((s, i) => { const a = F(s.w) - 2, b = i + 1 < SHOTS.length ? F(SHOTS[i + 1].w) - 2 : END; return f >= a && f < b ? <React.Fragment key={i}>{s.ui}</React.Fragment> : null; })}
      {/* hook: big outlined words, then the closing question in the same style */}
      <BigWords until={F(10) - 2} lines={[{ idx: [0, 1], color: "#FFE23B", top: 90, size: 118 }, { idx: [2, 3], color: "#ffffff", top: 210, size: 118 },
        { idx: [4, 5, 6], color: "#ffffff", top: 1330, size: 124 }, { idx: [7, 8, 9], color: "#7CFF6B", top: 1452, size: 124 }]} />
      {f >= F(395) - 2 && f < END ? <BigWords until={END} lines={[{ idx: [395, 396, 397], color: "#FFE23B", top: 1290, size: 118 }, { idx: [398, 399, 400], color: "#ffffff", top: 1410, size: 118 }]} /> : null}
      <Phrases from={F(10) - 2} to={F(395) - 2} />
      {f >= END ? <EndCard /> : null}
      {stem !== "music" ? <Audio src={staticFile("media/voice.mp3")} /> : null}
      {stem !== "nomusic" ? <Audio src={staticFile("music_ponpon.wav")} volume={(x) => musicLevel(x)} /> : null}
      {stem !== "music" && SFX.map(([at, src, v], i) => <Sequence key={i} from={at} durationInFrames={90} layout="none"><Audio src={staticFile(`sfx/${src}.wav`)} volume={v * 0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};

void Car; void RED;
