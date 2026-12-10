// Version 2 (owner's notes): 80% of the story is acted by the characters (phone really in the hand, mouths that move with
// the voice, proper sitting, groups on their phones); cards are small and only back up a point. First 30 s for review.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { WORDS } from "./speech";
import { VOICE_ENV } from "./voiceEnv";
import { POSE, SKIN, usePreload, type Cast } from "./models";
import { Bedroom, Living, Street, Studio } from "./sets";
import { Checklist, Pill, Stamp, TopShade, Week } from "./cards";
import { BigWords, Phrases } from "./Captions";
import { Shot3D, type Shot } from "./Film";

const W = WORDS;
const F = (i: number) => W[i].at;
export const CUT_END = F(102) - 2;
export const CUT_FRAMES = CUT_END + 18;
type V3 = [number, number, number];

const HERO = { model: "Casual_Male", skin: SKIN.brown, tint: { Shirt: "#1f9d55", Pants: "#2f4fbf", Hair: "#1c120b" } };
const PHONE = { pose: POSE.phone, hold: "phone" as const };
/** seated on a surface whose top is at `top` (couch 1.4, bed foot 1.75) */
const seated = (x: number, z: number, top: number, extra: Partial<Cast> = {}): Cast => ({ model: "Casual_Male", pos: [x, top - 0.8, z], play: [["Idle", 0]], ...extra, pose: { ...POSE.chairLegs, ...(extra.pose ?? {}) } });

const SHOTS: (Shot & { narrate?: boolean })[] = [];
const add = (w: number, make: (s: number, r: (i: number) => number) => Omit<Shot, "w"> & { narrate?: boolean }) => { const s = F(w); SHOTS.push({ w, ...make(s, (i) => F(i) - s) }); };

// 1. Hook: our host at the mic, talking with the voice
add(0, () => ({ narrate: true, set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]], mouth: "talk" }], cam: { p: [0, 3.0, 9.5], l: [0, 2.0, 0], p2: [0, 2.9, 8.6] } }));
// 2. Waking up: sitting on the end of the bed, stretching and yawning
add(10, () => ({ set: () => <Bedroom />, cast: [seated(2.5, 1.0, 1.75, { ...HERO, upper: "Victory", mouth: "o" })], cam: { p: [0.5, 3.4, 8.5], l: [2.3, 2.4, 0], p2: [1.0, 3.2, 7.2] } }));
// 3. Picking up the phone
add(15, () => ({ set: () => <Bedroom />, cast: [seated(2.5, 1.0, 1.75, { ...HERO, upper: "PickUp", hold: "phone", mouth: "smile" })], cam: { p: [4.2, 3.0, 5.4], l: [2.5, 2.4, 1.0] } }));
// 4. ...and the internet is gone: close on his face, mouth drops
add(19, (s, r) => ({ set: () => <Bedroom />, cast: [seated(2.5, 1.0, 1.75, { ...HERO, ...PHONE, mouth: "o" })], cam: { p: [2.1, 3.1, 4.6], l: [2.5, 2.9, 1.0], p2: [2.2, 3.1, 4.0] },
  ui: <Pill text="NO INTERNET ✕" at={F(24)} bg="#ef4444" top={230} size={46} /> }));
// 5. Not slow, not the network: he shakes his head at the phone
add(26, () => ({ set: () => <Bedroom />, cast: [{ ...HERO, ...PHONE, pos: [-0.6, 0, -1.6], rot: 0.25, play: [["Idle", 0]], shake: true, mouth: "flat" }], cam: { p: [-1.2, 3.0, 5.6], l: [-0.6, 2.4, -1.6] },
  ui: <Checklist at={F(26)} items={[{ t: "Slow?", at: F(27), ok: false }, { t: "Network issues?", at: F(31), ok: false }, { t: "Completely gone", at: F(33), ok: true }]} top={150} /> }));
// 6. A whole week: he slumps
add(34, () => ({ set: () => <Bedroom />, cast: [{ ...HERO, pos: [-0.6, 0, -1.6], rot: 0.2, play: [["Defeat", 0]], mouth: "sad" }], cam: { p: [-0.8, 3.6, 9], l: [-0.6, 2.0, -1.6], p2: [-0.8, 3.4, 7.8] },
  ui: <Week at={F(36)} top={170} /> }));
// 7. No panic yet: on the couch, scrolling, smiling
add(43, () => ({ set: () => <Living />, cast: [seated(0, -2.95, 1.4, { ...HERO, ...PHONE, mouth: "smile" })], cam: { p: [1.4, 3.3, 7.2], l: [0, 2.0, -3.0], p2: [1.0, 3.1, 6.2] } }));
// 8-10. Restart, data off/on, SIM out and back in: he does each one
const fixList = <Checklist at={F(50)} title="TRYING TO FIX IT" items={[{ t: "Restart phone", at: F(51) + 12, ok: false }, { t: "Data off and on", at: F(57) + 10, ok: false }, { t: "SIM out and back in", at: F(69), ok: false }]} top={150} />;
add(50, () => ({ set: () => <Living />, cast: [seated(0, -2.95, 1.4, { ...HERO, ...PHONE, mouth: "flat" })], cam: { p: [0.6, 3.1, 4.2], l: [0, 2.7, -3.0] }, ui: fixList }));
add(54, () => ({ set: () => <Living />, cast: [seated(0, -2.95, 1.4, { ...HERO, ...PHONE, shake: true, mouth: "flat" })], cam: { p: [-1.6, 3.2, 5.2], l: [0, 2.5, -3.0] }, ui: fixList }));
add(60, () => ({ set: () => <Living />, cast: [seated(0, -2.95, 1.4, { ...HERO, upper: "PickUp", hold: "phone", mouth: "flat" })], cam: { p: [1.8, 3.0, 5.4], l: [0, 2.3, -3.0] }, ui: fixList }));
// 11. It's not the network: he gets up and walks off, mouth open
add(70, (s, r) => ({ set: () => <Living />, cast: [{ ...HERO, hold: "phone", pos: [0, 0, -2.2], rot: -1.2, play: [["Walk", 0]], to: [-5.5, 0, -1.0], move: [0, r(78)], mouth: "o" }], cam: { p: [0, 3.4, 9], l: [-2.4, 2.0, -1.6] } }));
// 12. The whole world is offline: a street of people holding phones up for signal
add(78, (s, r) => ({ set: () => <Street lamps />, cast: ([
  ["Casual_Female", SKIN.tan, -2.4, 1.5, 0.3], ["Suit_Male", SKIN.warm, 0, 0, 0], ["Worker_Male", SKIN.deep, 2.4, 1.0, -0.3], ["Casual2_Female", SKIN.brown, -1.2, -3, 0.15], ["OldClassy_Male", SKIN.deep, 1.4, -3.4, -0.1]] as [string, string, number, number, number][]).map(([m, sk, x, z, ro], i) => (
  { model: m, skin: sk, pos: [x, 0, z] as V3, rot: ro, play: [["Shoot_OneHanded", -8 + i * 3]], hold: "phone" as const, mouth: (i % 2 ? "o" : "sad") as Cast["mouth"] })),
  cam: { p: [0, 3.6, 13], l: [0, 2.4, -1], p2: [0, 3.4, 11] }, ui: <Stamp text="WORLD: OFFLINE" at={F(82)} top={1430} /> }));
// 13. Things get interesting: back at the mic, day one
add(83, () => ({ narrate: true, set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]], mouth: "talk" }], cam: { p: [0, 3.2, 13], l: [0, 1.9, 0], p2: [0, 3.0, 11] }, ui: <Pill text="DAY 1" at={F(83)} top={220} /> }));
// 14. The family chat goes silent: everyone on their phones, then shaking their heads
add(90, (s, r) => ({ set: () => <Living />, cast: [
  seated(-1.5, -2.95, 1.4, { model: "OldClassy_Female", skin: SKIN.warm, ...PHONE, mouth: "flat", shake: true }),
  seated(1.5, -2.95, 1.4, { model: "OldClassy_Male", skin: SKIN.deep, ...PHONE, mouth: "sad" }),
  { model: "Casual2_Female", skin: SKIN.tan, pos: [-2.1, 0, 0.6], rot: 0.35, play: [["Idle", 0]], ...PHONE, mouth: "o" },
  { model: "Casual_Bald", skin: SKIN.brown, pos: [2.1, 0, 0.9], rot: -0.35, play: [["Idle", 10]], ...PHONE, mouth: "flat", shake: true }],
  cam: { p: [0, 4.4, 15.5], l: [0, 1.9, -2.2], p2: [0, 4.0, 13.5] }, ui: <Pill text="0 NEW MESSAGES" at={F(95)} bg="#ffffff" color="#0b0b10" top={230} size={44} /> }));

const Shot3DTalk: React.FC<{ shot: Shot & { narrate?: boolean }; len: number; start: number }> = ({ shot, len, start }) => {
  const f = useCurrentFrame();
  const open = VOICE_ENV[Math.min(VOICE_ENV.length - 1, start + f)] ?? 0;
  const cast = (shot.cast ?? []).map((c) => (shot.narrate && c.mouth === "talk" ? { ...c, mouthOpen: open } : c));
  return <Shot3D shot={{ ...shot, cast }} len={len} />;
};

const MODELS = Array.from(new Set(SHOTS.flatMap((s) => (s.cast ?? []).map((c) => c.model))));

export const Film30: React.FC = () => {
  const f = useCurrentFrame();
  if (!usePreload(MODELS)) return null;
  return (
    <AbsoluteFill style={{ background: "#0f4d3a" }}>
      {SHOTS.map((s, i) => {
        const a = s.w === 0 ? 0 : F(s.w) - 2, b = i + 1 < SHOTS.length ? F(SHOTS[i + 1].w) - 2 : CUT_FRAMES;
        return <Sequence key={i} from={a} durationInFrames={b - a} layout="none"><AbsoluteFill><Shot3DTalk shot={s} len={b - a} start={a} /></AbsoluteFill></Sequence>;
      })}
      <TopShade />
      {SHOTS.map((s, i) => { const a = F(s.w) - 2, b = i + 1 < SHOTS.length ? F(SHOTS[i + 1].w) - 2 : CUT_FRAMES; return f >= a && f < b ? <React.Fragment key={i}>{s.ui}</React.Fragment> : null; })}
      <BigWords until={F(10) - 2} lines={[{ idx: [0, 1], color: "#FFE23B", top: 90, size: 118 }, { idx: [2, 3], color: "#ffffff", top: 210, size: 118 },
        { idx: [4, 5, 6], color: "#ffffff", top: 1330, size: 124 }, { idx: [7, 8, 9], color: "#7CFF6B", top: 1452, size: 124 }]} />
      <Phrases from={F(10) - 2} to={CUT_END} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [CUT_END, CUT_FRAMES], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <Audio src={staticFile("media/voice.mp3")} endAt={CUT_END} />
      <Audio src={staticFile("music_ponpon.wav")} volume={(x) => (x < 6 ? x / 6 : 1) * (x > CUT_END ? Math.max(0, 1 - (x - CUT_END) / 18) : 1) * 0.24 * 1.275} />
    </AbsoluteFill>
  );
};
