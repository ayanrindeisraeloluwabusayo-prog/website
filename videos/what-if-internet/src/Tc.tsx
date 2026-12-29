// YouTube Short (1080x1920, 24 fps): "Here's Why Being Tall Is Actually a Curse", the owner's script word for word,
// in the funny list style (seven named items, each acted out, a "Small problem:" twist). Aj is "you", drawn 1.35x
// taller than everyone; Kaya the stranger with the last line (her own voice), Ty, Big_Vegas Dad, Elizabeth Mum.
// Owner's rules: wide shots, title on screen from frame 0 (the cover), small captions and tags, no end card.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { TC_WORDS } from "./tcWords";
import { YEL } from "./onePctSets";
import { LondonStreet } from "./bfSets";
import { ShopAisle } from "./btSets";
import { Bedroom, Plane, Court, Ball, arc, HOOP, SEAT_ROWS } from "./tcSets";
import { Garden } from "./ysSets";
import { FamilyHome, WBoard, SOFA_X, SOFA_Z, DOOR_IN } from "./ysSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = TC_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const TC_VOICE_END = WD[WD.length - 1].end + 2;
export const TC_FRAMES = TC_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const STRANGER = "Kaya", FRIEND = "Ty", DAD = "Big_Vegas", MUM = "Elizabeth";
const T = 1.35; // how much taller Aj is
const sofa = (i: number, clip = "Sitting_Idle", o: Record<string, unknown> = {}, rot = 0): ActFn => seq([SOFA_X[i], 0, SOFA_Z + 0.1], rot, [[clip, -i * 9, { face: "flat", ...o }]]);
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);
const home = (o: Partial<React.ComponentProps<typeof FamilyHome>> = {}) => (s: number) => <FamilyHome s={s} {...o} />;
const SOFACAM = { p: [-2.6, 4.0, 3.8] as V3, l: [-2.6, 2.0, -4.4] as V3, p2: [-2.6, 3.9, 3.2] as V3, fov: 58 };
const BOARDCAM = { p: [-2.6, 3.95, 2.6] as V3, l: [-2.6, 3.95, -5.86] as V3, p2: [-2.6, 3.95, 1.9] as V3, fov: 50, hand: 0.01 };
const item = (n: number, l2: string, l3: string) => (at: number) => add({ at, set: home({ board: { lines: [`#${n}`, l2, l3], at, per: 0.5 } as WBoard }), cam: BOARDCAM });

// ---------------- small screens ----------------
const Album: React.FC<{ s: number; tree?: number }> = ({ s, tree }) => { const g = useCurrentFrame() + s; const k = ease((g - s) / 8);
  const pics: [string, string][] = [["NURSERY", "#f6d6c4"], ["AGE 10", "#d9f2c6"], ["GRADUATION", "#cfe3f7"]];
  return <div style={{ position: "absolute", right: 40, top: 210, width: 400, borderRadius: 18, background: "#5a3a22", padding: 16, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", fontFamily: FONT, opacity: k, transform: `translateY(${(1 - k) * 30}px) rotate(-2deg)` }}>
    <div style={{ color: "#f1e2bd", fontWeight: 900, fontSize: 22, textAlign: "center", marginBottom: 8, letterSpacing: 2 }}>FAMILY ALBUM</div>
    {pics.map(([t, col], i) => <div key={t} style={{ background: "#fbfaf4", padding: "8px 8px 4px", marginBottom: 10, borderRadius: 4, ...pop(g - s - 4 - i * 5, 0, 6) }}>
      <div style={{ height: 92, background: col, borderRadius: 3, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -10, left: 0, right: 0, textAlign: "center", fontSize: 34 }}>{tree !== undefined && g >= tree ? "🌳" : "🧢"}</div>
        <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontSize: 40, letterSpacing: -4 }}>🙂🙂🙂🙂</div></div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#555", textAlign: "center" }}>{t}{tree !== undefined && g >= tree ? " (+ tree?)" : ""}</div></div>)}
  </div>; };
const Badge: React.FC<{ s: number; at: number }> = ({ s, at }) => { const g = useCurrentFrame() + s; if (g < at) return null;
  return <div style={{ position: "absolute", right: 60, top: 220, width: 320, borderRadius: 16, background: "#1d4f91", color: "#fff", fontFamily: FONT, textAlign: "center", padding: "14px 10px", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", ...pop(g - at, 0, 7) }}>
    <div style={{ fontSize: 22, fontWeight: 800, opacity: 0.8 }}>SHOP STAFF</div><div style={{ fontSize: 44, fontWeight: 900 }}>🏷️ YOU</div>
    <div style={{ fontSize: 22, fontWeight: 900, background: YEL, color: "#111", borderRadius: 8, marginTop: 6 }}>SALARY: £0</div></div>; };
const Flash: React.FC<{ s: number; at: number }> = ({ s, at }) => { const g = useCurrentFrame() + s; const a = Math.max(0, 1 - Math.abs(g - at) / 3); return a > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: a * 0.9 }} /> : null; };
const Stars: React.FC<{ s: number; at: number }> = ({ s, at }) => { const g = useCurrentFrame() + s; if (g < at || g > at + 30) return null;
  return <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", fontSize: 70, transform: `rotate(${(g - at) * 12}deg)` }}>⭐💫⭐</div>; };

// ======================================================================================
// shots
// ======================================================================================
const tall = (f: ActFn): ActFn => (g, s) => ({ ...f(g, s), tall: T });
const MID: V3 = [0.2, 0, -0.6];
const DOORVIEW = { p: [-1.2, 5.2, 6.0] as V3, l: [3.6, 2.8, -5.0] as V3, p2: [-0.9, 5.0, 5.4] as V3, fov: 54 };
const STREET = { p: [2.4, 4.4, 9.0] as V3, l: [0.0, 2.6, 0.0] as V3, p2: [2.2, 4.2, 8.2] as V3, fov: 52 };
const COURT = { p: [0.6, 5.6, 11.0] as V3, l: [0.4, 3.6, -2.6] as V3, p2: [0.6, 5.4, 10.2] as V3, fov: 56 };
const AJC: V3 = [0.6, 0, 1.6]; // Aj's spot on the court
const HAND = (p: V3): V3 => [p[0] - 0.2, 3.3, p[2] - 0.6];
// "Here's why being tall is actually a curse." (title = cover): tall Aj in the living room, everyone else looking up
add({ at: 0, set: home(), cam: { p: [0.6, 4.6, 7.0], l: [0.0, 2.8, -1.4], p2: [0.5, 4.5, 6.4], fov: 54 }, aj: tall(stand(MID, 0.1, "Neutral_Idle", { face: "flat" })),
  cast: [c(FRIEND, stand([-1.6, 0, -0.2], 1.0, "Happy_Idle")), c(MUM, stand([1.9, 0, -0.4], -1.0, "Happy_Idle"))] });
// "First is the doorway ambush."
item(1, "THE DOORWAY", "AMBUSH")(W(8));
// "Every house has one low doorway."
add({ at: W(13), set: home({ door: 1 }), cam: DOORVIEW, ui: (s) => <TagAt s={s} at={W(17)} text="LOW DOORWAY ⚠️" /> });
// "You remember it on the way in."
add({ at: W(19), set: home({ door: 1 }), cam: DOORVIEW, aj: tall(walk(DOOR_IN, [3.8, 0, -3.0], 40, { face: "smile" }, "Sneak_Walk", "Neutral_Idle")), ui: (s) => <TagAt s={s} at={W(22)} text="DUCK ✅" /> });
// "You forget it on the way out. Bang."
add({ at: W(26), set: home({ door: 1 }), cam: { p: [-0.6, 4.6, 3.0], l: [4.4, 3.6, -5.6], fov: 52 },
  aj: tall((g, s) => g < W(33) ? walk([3.8, 0, -2.6], [4.5, 0, -5.4], W(33) - s, { face: "smile" })(g, s) : stand([4.5, 0, -5.3], Math.PI, "Stunned", { face: "shock", once: true }, W(33) - s)(g, s)),
  ui: (s) => <><TagAt s={s} at={W(33)} text="BANG! 💥" bg={RED} fg="#fff" /><Stars s={s} at={W(33) + 2} /></> });
// "Same doorway, every single time."
add({ at: W(34), set: home({ door: 1 }), cam: { p: [1.2, 4.2, 2.4], l: [4.0, 3.2, -4.4], fov: 52 }, aj: tall(stand([4.2, 0, -4.4], 2.8, "Defeated", { face: "sad", once: true })),
  ui: (s) => <TagAt s={s} at={W(35)} text="DOOR 847 – HEAD 0" /> });
// "Next is the blanket problem."
item(2, "THE BLANKET", "PROBLEM")(W(39));
// "Every blanket in the world was made for normal-sized people."
const LIEP: V3 = [-1.6, 1.05, -1.6];
const BEDCAM = { p: [1.6, 6.0, 6.0] as V3, l: [-1.4, 1.2, -1.6] as V3, p2: [1.4, 5.8, 5.4] as V3, fov: 50 };
const lie = (face: string): ActFn => tall(seq(LIEP, -Math.PI / 2, [["Sleeping_Idle", -20, { face: face as "flat" }]]));
add({ at: W(44), set: () => <Bedroom cover={0} night />, cam: BEDCAM, aj: lie("flat"), ui: (s) => <TagAt s={s} at={W(52)} text="NORMAL SIZE ONLY 📏" /> });
// "You have to choose: warm shoulders or warm feet."
add({ at: W(55), set: (s) => <Live s={s} r={(g) => <Bedroom cover={g < W(61) ? 0 : ramp(g, W(61), W(61) + 8)} night />} />, cam: BEDCAM, aj: (g, s) => lie(g < W(61) ? "smile" : "angry")(g, s),
  ui: (s) => <Live s={s} r={(g) => g < W(61) ? <TagAt s={s} at={W(59)} text="WARM SHOULDERS ✅  FEET ❄️" /> : <TagAt s={s} at={W(61)} text="WARM FEET ✅  SHOULDERS ❄️" />} /> });
// "There is no third option."
add({ at: W(64), set: () => <Bedroom cover={0.5} night />, cam: { p: [-1.6, 5.8, 3.4], l: [-1.6, 1.2, -1.6], fov: 50 }, aj: lie("sad"), ui: (s) => <TagAt s={s} at={W(66)} text="NO THIRD OPTION ❌" bg={RED} fg="#fff" /> });
// "Then there's the plane torture."
item(3, "THE PLANE", "TORTURE")(W(69));
// "Your knees are pressed against the seat in front of you for nine hours."
const PLANECAM = { p: [0.6, 3.6, 5.6] as V3, l: [-1.2, 2.0, -1.2] as V3, p2: [0.4, 3.5, 5.0] as V3, fov: 52 };
const ajSeat: V3 = [SEAT_ROWS[1], -0.12, -1.2];
add({ at: W(74), set: () => <Plane />, cam: PLANECAM, aj: tall(stand(ajSeat, -Math.PI / 2, "Sitting_Idle", { face: "sad" })), cast: [c(FRIEND, stand([SEAT_ROWS[0], 0, -1.2], -Math.PI / 2, "Sitting_Idle"))],
  ui: (s) => <TagAt s={s} at={W(86)} text="9 HOURS ✈️" /> });
// "Then the person in front leans back, and your legs fold up like a deckchair."
add({ at: W(88), set: (s) => <Live s={s} r={(g) => <Plane recline={ramp(g, W(93), W(93) + 10)} />} />, cam: { p: [-0.6, 3.4, 4.6], l: [-1.4, 2.0, -1.2], fov: 50 },
  aj: tall(stand(ajSeat, -Math.PI / 2, "Sitting_Idle", { face: "shock" })), cast: [c(FRIEND, stand([SEAT_ROWS[0] + 0.3, -0.1, -1.2], -Math.PI / 2, "Sitting_Idle"))],
  ui: (s) => <><TagAt s={s} at={W(93)} text="RECLINE 😴" /><TagAt s={s} at={W(100)} text="🪑 DECKCHAIR MODE" top={340} bg={RED} fg="#fff" /></> });
// "Next up is the shelf job."
item(4, "THE SHELF", "JOB")(W(104));
// "You walk into a shop, and a total stranger points at the top shelf and says, "Can you get that for me?""
add({ at: W(110), set: (s) => <ShopAisle s={s} music={false} />, cam: { p: [1.4, 4.6, 7.4], l: [0, 3.0, -2.4], p2: [1.2, 4.4, 6.6], fov: 54 },
  aj: tall((g, s) => g < W(118) ? walk([0, 0, 4.0], [0.6, 0, 0.6], W(118) - s, { face: "smile", hold: "bag" })(g, s) : stand([0.6, 0, 0.6], -0.6, "Neutral_Idle", { face: "flat", hold: "bag" }, W(118) - s)(g, s)),
  cast: [c(STRANGER, stand([-1.0, 0, -0.6], 0.9, "Pointing", { face: "talk" }))], ui: (s) => <TagAt s={s} at={W(126)} text={'"CAN YOU GET THAT FOR ME?" 🙏'} /> });
// "Congratulations. You are now unpaid staff."
add({ at: W(132), set: (s) => <ShopAisle s={s} music={false} />, cam: { p: [2.0, 4.8, 8.4], l: [0, 3.0, -1.6], p2: [1.8, 4.6, 7.6], fov: 56 }, aj: tall(stand([0.6, 0, 0.6], -2.6, "Standing_Thumbs_Up", { face: "flat", hold: "box", once: true })),
  cast: [c(STRANGER, stand([-1.0, 0, -0.6], 0.9, "Happy_Idle")), c(FRIEND, stand([-1.2, 0, 2.6], 2.4, "Pointing")), c(DAD, stand([2.2, 0, 1.6], -2.2, "Pointing"))], ui: (s) => <Badge s={s} at={W(133)} /> });
// "There's also the hug problem."
item(5, "THE HUG", "PROBLEM")(W(138));
// "Hug anyone shorter than you, and your chin lands on their head."
add({ at: W(143), set: home(), cam: { p: [0.3, 4.4, 4.4], l: [0.3, 3.4, -0.9], p2: [0.3, 4.3, 3.8], fov: 46 }, aj: tall(stand([0.6, 0, -0.9], -1.57, "Happy_Idle", { face: "smile" })),
  cast: [c(MUM, stand([-0.1, 0, -0.9], 1.57, "Happy_Idle"))], ui: (s) => <TagAt s={s} at={W(150)} text="CHIN ➡️ HEAD" /> });
// "You get a mouthful of hair, every time."
add({ at: W(155), set: home(), cam: { p: [0.5, 4.8, 3.2], l: [0.3, 3.8, -0.9], fov: 48 }, aj: tall(stand([0.6, 0, -0.9], -1.57, "Shaking_Head_No", { face: "angry" })),
  cast: [c(MUM, stand([-0.1, 0, -0.9], 1.57, "Happy_Idle"))], ui: (s) => <TagAt s={s} at={W(158)} text="PTUI! 😖 HAIR" bg={RED} fg="#fff" /> });
// "After that comes the photo exile."
item(6, "THE PHOTO", "EXILE")(W(163));
// "Every group picture, someone shouts, "Tall people at the back!""
const ROW: [string, V3][] = [[FRIEND, [-2.4, 0, -1.0]], [MUM, [-0.8, 0, -1.0]], [STRANGER, [0.8, 0, -1.0]], [DAD, [2.4, 0, -1.0]]];
add({ at: W(169), set: () => <Garden />, cam: { p: [0.2, 4.2, 8.6], l: [0.0, 2.8, -1.6], p2: [0.2, 4.1, 7.8], fov: 54 },
  aj: tall((g, s) => g < W(176) ? stand([0.2, 0, -0.4], 0.0, "Happy_Idle", { face: "smile" })(g, s) : walk([0.2, 0, -0.4], [0.2, 0, -3.2], 22, { face: "sad" }, "Walking", "Neutral_Idle")(g - (W(176) - s), s)),
  cast: ROW.map(([m, p], i) => c(m, stand(p, 0, i === 3 ? "Pointing" : "Happy_Idle", {}, -i * 7))), ui: (s) => <><TagAt s={s} at={W(174)} text={'"TALL PEOPLE AT THE BACK!" 📸'} /><Flash s={s} at={W(178) + 8} /></> });
// "You've been at the back of every photo since nursery."
add({ at: W(179), set: home(), cam: SOFACAM, aj: tall(sofa(1, "Sitting_Idle", { face: "sad", hold: "book", look: 0.3 })), ui: (s) => <Album s={s} /> });
// "Your family album thinks you're a tree."
add({ at: W(189), set: home(), cam: { p: [-2.6, 3.8, 1.6], l: [-2.6, 2.6, -4.4], fov: 48 }, aj: tall(sofa(1, "Sitting_Idle", { face: "confused", hold: "book", look: 0.3 })), ui: (s) => <Album s={s - 30} tree={W(194)} /> });
// "But the ultimate curse is the basketball question."
add({ at: W(196), set: home({ board: { lines: ["#7", "THE BASKETBALL", "QUESTION"], at: W(196), per: 0.5 } as WBoard }), cam: BOARDCAM });
// "Every week, someone looks up at you, amazed, and asks, "Do you play basketball?""
add({ at: W(204), set: (s) => <LondonStreet s={s} rain={false} busX={40} />, cam: STREET, aj: tall(stand([0.6, 0, 0.0], -0.9, "Neutral_Idle", { face: "flat", hold: "bag" })),
  cast: [c(FRIEND, stand([-1.0, 0, 0.6], 2.0, "Talking", { face: "talk" }))],
  ui: (s) => <Live s={s} r={(g) => <><TagAt s={s} at={s + 2} text={g < W(207) ? "WEEK 1" : g < W(211) ? "WEEK 12" : "WEEK 300"} /><TagAt s={s} at={W(214)} text={'"DO YOU PLAY BASKETBALL?" 🏀'} top={340} /></>} /> });
// "You don't. You never have. You just came to buy bread."
add({ at: W(218), set: (s) => <LondonStreet s={s} rain={false} busX={40} />, cam: { p: [1.6, 4.6, 5.6], l: [0.4, 3.6, 0.0], fov: 48 }, aj: tall(stand([0.6, 0, 0.0], -0.6, "Shaking_Head_No", { face: "flat", hold: "bag" })),
  ui: (s) => <TagAt s={s} at={W(227)} text="🍞 JUST BREAD" /> });
// "Small problem: one day, someone finally hands you a basketball."
add({ at: W(229), set: (s) => <Court><Live s={s} r={(g) => <Ball p={g < W(236) ? [AJC[0] - 1.3, 2.8, AJC[2] - 0.4] : HAND(AJC)} />} /></Court>, cam: COURT, aj: tall(stand(AJC, Math.PI, "Neutral_Idle", { face: "shock" })),
  cast: [c(DAD, stand([AJC[0] - 1.6, 0, AJC[2] - 0.4], 1.3, "Talking"))], ui: (s) => <TagAt s={s} at={s + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /> });
// "Everyone gathers around."
const CROWD: [string, V3][] = [[DAD, [-3.2, 0, 1.0]], [MUM, [-2.6, 0, 3.2]], [FRIEND, [3.0, 0, 3.2]], [STRANGER, [3.6, 0, 1.0]]];
const crowd = (clip: string, from = 0): CastM[] => CROWD.map(([m, p], i) => c(m, stand(p, Math.atan2(AJC[0] - p[0], AJC[2] - p[2]) + Math.PI * 0, clip, {}, from - i * 6)));
add({ at: W(239), set: (s) => <Court><Ball p={HAND(AJC)} /></Court>, cam: COURT, aj: tall(stand(AJC, Math.PI, "Neutral_Idle", { face: "flat" })), cast: crowd("Clapping"), ui: (s) => <TagAt s={s} at={W(240)} text="👀👀👀" /> });
// "You take your shot. You miss."
const SHOT_LEN = 26;
add({ at: W(242), set: (s) => <Court><Live s={s} r={(g) => <Ball p={g < W(244) ? HAND(AJC) : arc(g, W(244), SHOT_LEN, HAND(AJC), [HOOP[0] + 0.5, HOOP[1] + 0.1, HOOP[2] + 0.3], 2.6)} />} /></Court>,
  cam: { p: [1.2, 4.4, 8.4], l: [0.2, 4.4, -3.6], p2: [1.1, 4.6, 7.8], fov: 56 }, aj: tall(stand(AJC, Math.PI, "Push", { face: "flat", once: true }, W(244) - W(242) - 6)), cast: crowd("Neutral_Idle"),
  ui: (s) => <TagAt s={s} at={W(247)} text="MISS ❌" bg={RED} fg="#fff" /> });
// "You try again. You miss again."
add({ at: W(248), set: (s) => <Court><Live s={s} r={(g) => <Ball p={g < W(250) ? HAND(AJC) : arc(g, W(250), SHOT_LEN, HAND(AJC), [HOOP[0] - 1.4, HOOP[1] - 0.8, HOOP[2] + 0.6], 2.2)} />} /></Court>,
  cam: COURT, aj: tall(stand(AJC, Math.PI, "Push", { face: "angry", once: true }, W(250) - W(248) - 6)), cast: crowd("Shaking_Head_No"),
  ui: (s) => <TagAt s={s} at={W(252)} text="MISS AGAIN ❌❌" bg={RED} fg="#fff" /> });
// "By the third attempt, someone takes the ball away and says:"
add({ at: W(254), set: (s) => <Court><Live s={s} r={(g) => <Ball p={g < W(260) ? HAND(AJC) : [AJC[0] + 0.9, 2.6, AJC[2] + 0.6]} />} /></Court>, cam: { p: [3.4, 4.4, 7.0], l: [1.0, 2.8, 1.0], fov: 52 },
  aj: tall(stand(AJC, 0.6, "Neutral_Idle", { face: "sad" })), cast: [c(STRANGER, walk([3.6, 0, 1.0], [AJC[0] + 1.2, 0, AJC[2] + 0.8], 20, {}, "Walking", "Neutral_Idle"))], ui: (s) => <TagAt s={s} at={W(256)} text="ATTEMPT #3" /> });
// "Never mind. Can you help me reach that shelf?"
add({ at: W(265), set: () => <Court><Ball p={[AJC[0] + 0.9, 2.6, AJC[2] + 0.6]} /></Court>, cam: { p: [3.4, 4.6, 8.8], l: [1.2, 3.2, 2.0], fov: 50 }, cast: [c(STRANGER, stand([AJC[0] + 1.2, 0, AJC[2] + 0.8], 0.54, "Talking", { face: "talk" }))] });
// silent stare (no end card)
add({ at: TC_VOICE_END - 2, set: () => <Court><Ball p={[AJC[0] + 0.9, 2.6, AJC[2] + 0.6]} /></Court>, cam: { p: [1.4, 4.8, 5.0], l: [0.8, 4.2, 1.6], fov: 44 }, aj: tall(stand(AJC, 0.3, "Neutral_Idle", { face: "flat" })) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : TC_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 33: "Bang.", 52: "normal-sized", 53: "", 58: "choose:", 86: "nine", 102: "deckchair.", 103: "", 125: "says,", 126: '"Can', 131: 'me?"', 173: "shouts,", 174: '"Tall', 178: 'back!"', 214: '"Do', 217: 'basketball?"', 230: "problem:", 232: "day,", 264: "says:", 265: '"Never mind.', 272: 'shelf?"' };
const KEY = /^(tall|curse|doorway|ambush|low|bang|blanket|problem|shoulders|feet|option|plane|torture|knees|nine|deckchair|shelf|job|stranger|unpaid|staff|hug|chin|hair|photo|exile|back|nursery|tree|basketball|question|bread|small|miss|third|never)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!"]$/.test(SHOW[i] ?? WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w;
      return show ? <span key={j} style={{ color: KEY.test(show.replace(/^"/, "")) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover) ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HERE'S WHY BEING</div>
      <div style={{ fontSize: 72, color: YEL }}>TALL</div>
      <div style={{ fontSize: 46 }}>IS ACTUALLY A CURSE</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const MARKER = "bs:233049_Chalk_wav", POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", CRICKET = "ys:822935_cricket_chirping_slow_", SHOP = "bs:806511_School_Ambience_Kampot_Cambodia_May_10_2", WHOOSH = "fs:802465_Stick_Whoosh_7_Soft_", DOOR = "bs:471923_66_PuertaAbri_ndose2_wav", CLAP = "op:777709_Synced_applause_edited_1", BIRDS = "fs:689573_Birds_in_the_forest_2_wav", SHUTTER = "op:337226_pentax_me_shutter_01_wav";
const ITEMS = [8, 39, 69, 104, 138, 163, 196];
export const TC_SFX: Sfx[] = [
  ...ITEMS.map((i) => [W(i) + 1, MARKER, 0.7] as Sfx),
  [W(17), POP, 0.5], [W(19), DOOR, 0.6], [W(22), POP, 0.5], [W(33), STAMP, 1.0], [W(35), POP, 0.5],
  [W(44), CRICKET, 0.25, W(69) - W(44)], [W(52), POP, 0.5], [W(59), POP, 0.5], [W(61), WHOOSH, 0.5], [W(66), POP, 0.5],
  [W(86), POP, 0.5], [W(93), WHOOSH, 0.6], [W(100), STAMP, 0.7],
  [W(110), SHOP, 0.22, W(138) - W(110)], [W(126), POP, 0.5], [W(133), POP, 0.6], [W(150), POP, 0.5], [W(158), STAMP, 0.6],
  [W(169), BIRDS, 0.3, W(179) - W(169)], [W(174), POP, 0.5], [W(178) + 8, SHUTTER, 0.8], [W(194), POP, 0.6],
  [W(214), POP, 0.5], [W(227), POP, 0.5], [W(229), BIRDS, 0.3, TC_FRAMES - W(229)], [W(239) + 4, CLAP, 0.25, 24],
  [W(244), WHOOSH, 0.6], [W(244) + 26, STAMP, 0.6], [W(247), POP, 0.5], [W(250), WHOOSH, 0.6], [W(252), POP, 0.5], [W(256), POP, 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && TC_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/tallcurse/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={TC_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, TC_FRAMES - 16, TC_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const TallCurseShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < TC_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [TC_FRAMES - BLACK - 6, TC_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const TallCurseSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const TallCurseVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const TallCurseMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const TC_SHEET = SHOTS.length;
export const TallCurseSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
