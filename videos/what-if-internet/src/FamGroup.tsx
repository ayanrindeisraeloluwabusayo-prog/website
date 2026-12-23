// YouTube Short (1080x1920, 24 fps): "How to Stop the Family WhatsApp Group From Flooding Your Phone", the owner's script
// word for word. Owner's rules: wide shots, roommate-size title on screen from frame 0 for about 1.5 s (the cover), small
// captions and tags, no end card, Voice E at 1.32 then 1.1x. The chat app on screen is a generic green messenger (no logo).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { FG_WORDS } from "./fgWords";
import { NgRoom, YEL } from "./onePctSets";
import { Compound } from "./onePctSets2";
import { LondonFlat, NetShop } from "./bfSets";
import { StateHall, NewsScreen } from "./xbSets";
import { Sea, Splash, WantedBoard } from "./fgSets";
import { B } from "./lawSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = FG_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const FG_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 44, BLACK = 10;
export const FG_FRAMES = FG_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ---------------- the chat on the phone (small, top right) ----------------
type Msg = [number, string, string, string?]; // at frame, from, text, kind: "sys" | "pic" | "vid" | "stamp"
const NAMES: Record<string, string> = { aunty: "#c2185b", uncle: "#1565c0", grandma: "#6a1b9a", dad: "#2e7d32", mum: "#ef6c00", you: "#111" };
const Chat: React.FC<{ s: number; title?: string; count?: [number, number, number]; msgs?: Msg[]; muted?: number; call?: string; stamps?: number[] }> = ({ s, title = "THE FAMILY ❤️", count, msgs = [], muted, call, stamps }) => {
  const g = useCurrentFrame() + s; const k = ease((g - s) / 10);
  const n = count ? Math.round(count[0] * ramp(g, count[1], count[2])) : 0;
  const shown = msgs.filter(([at]) => g >= at).slice(-6);
  return <div style={{ position: "absolute", right: 40, top: 210, width: 340, height: 650, borderRadius: 46, background: "#121318", padding: 14, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", background: "#e9ddd0", fontFamily: FONT, position: "relative" }}>
      <div style={{ background: "#1f6b4a", color: "#fff", padding: "40px 16px 12px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 34, height: 34, borderRadius: 20, background: "#c8e6c9", color: "#1f6b4a", fontWeight: 900, textAlign: "center", lineHeight: "34px" }}>F</div>
        <div style={{ fontSize: 17, fontWeight: 900, flex: 1, lineHeight: 1.1 }}>{title}</div>
        {muted !== undefined && g >= muted && <div style={{ fontSize: 15, background: "#e5484d", borderRadius: 8, padding: "2px 6px", ...pop(g - muted, 0, 5) }}>🔕 MUTED</div>}</div>
      {count && <div style={{ position: "absolute", right: 14, top: 92, background: "#2fb37a", color: "#fff", fontWeight: 900, fontSize: 26, borderRadius: 20, padding: "4px 14px", zIndex: 2 }}>{n}</div>}
      <div style={{ padding: 10 }}>{shown.map(([at, from, text, kind], i) => kind === "sys"
        ? <div key={i + text} style={{ margin: "8px auto", width: "fit-content", background: "#d7ecf7", color: "#334", borderRadius: 10, padding: "5px 12px", fontSize: 16, fontWeight: 800, ...pop(g - at, 0, 5) }}>{text}</div>
        : <div key={at + text + i} style={{ marginBottom: 8, marginLeft: from === "you" ? "auto" : 0, width: 230, background: from === "you" ? "#d4f5c4" : "#fff", borderRadius: 12, padding: "6px 10px", ...pop(g - at, 0, 5) }}>
          {from !== "you" && <div style={{ fontSize: 13, fontWeight: 900, color: NAMES[from] ?? "#333" }}>{from.toUpperCase()}</div>}
          {kind === "pic" ? <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 3 }}>{Array.from({ length: 6 }, (_, j) => <div key={j} style={{ height: 34, borderRadius: 4, background: ["#f5d0a9", "#cfe3f7", "#f7c6d9", "#d9f2c6", "#efe3b0", "#e0d0f7"][j] }} />)}<div style={{ gridColumn: "span 3", fontSize: 13, color: "#555" }}>{text}</div></div>
            : kind === "vid" ? <div><div style={{ height: 66, borderRadius: 6, background: "linear-gradient(135deg,#5c6bc0,#ec407a)", color: "#fff", fontSize: 30, textAlign: "center", lineHeight: "66px" }}>▶</div><div style={{ fontSize: 14, color: "#333" }}>{text}</div></div>
            : <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2230" }}>{text}</div>}</div>)}</div>
      {stamps && stamps.map((at, i) => g >= at ? <div key={i} style={{ position: "absolute", left: 30 + (i % 2) * 120, top: 150 + i * 62, border: "5px solid #e5484d", color: "#e5484d", fontWeight: 900, fontSize: 30, padding: "2px 12px", borderRadius: 10, background: "rgba(233,221,208,0.9)", transform: `rotate(-12deg) scale(${1 + 0.5 * Math.max(0, 1 - (g - at) / 5)})` }}>BLOCKED</div> : null)}
      {call && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#1f6b4a,#0f3a28)", color: "#fff", textAlign: "center", paddingTop: 120 }}>
        <div style={{ fontSize: 20, opacity: 0.8 }}>incoming call…</div><div style={{ width: 120, height: 120, borderRadius: 70, background: "#c8e6c9", color: "#1f6b4a", fontSize: 60, fontWeight: 900, lineHeight: "120px", margin: "26px auto" }}>{call[0]}</div>
        <div style={{ fontSize: 38, fontWeight: 900, transform: `rotate(${3 * Math.sin(g * 2.4)}deg)` }}>{call}</div></div>}
    </div></div>; };

// ---------------- places and people ----------------
const UNCLE = "The_Boss", AUNTY = "Elizabeth", GRANDMA = "Kaya", DAD = "Big_Vegas", MUM = "Elizabeth", COP = "Ty";
const LIE: V3 = [-1.8, 1.2, -2.9], SIT: V3 = [-0.2, 0.95, -1.4], STAND: V3 = [0.3, 0, -2.6];
const ROOM = { p: [4.6, 4.0, 6.6] as V3, l: [-0.4, 2.2, -2.4] as V3, p2: [3.9, 3.8, 5.6] as V3, fov: 50 };
const ROOM_BED = { p: [3.8, 4.6, 4.6] as V3, l: [-1.4, 1.6, -2.8] as V3, p2: [3.4, 4.4, 4.0] as V3, fov: 50 };
const COMP = { p: [0.5, 4.6, 14] as V3, l: [0.5, 2.4, -1] as V3, p2: [0.4, 4.4, 13] as V3, fov: 52 };
const FLAT = { p: [3.6, 5.0, 11.0] as V3, l: [0.6, 1.8, -1.8] as V3, p2: [3.3, 4.8, 10.0] as V3, fov: 52 };
const room = () => <NgRoom light="on" fan />;
const flat = (s: number) => <LondonFlat s={s} phone={false}><B p={[0, 8.5, -5]} s={[14, 5.2, 0.2]} c="#cdd3c8" /><B p={[-5.5, 8.5, 0]} s={[0.2, 5.2, 12]} c="#c4cabf" /><B p={[0, -0.05, 9.5]} s={[14, 0.1, 7.2]} c="#7a5a40" /></LondonFlat>;
const texting = (m: string, p: V3, rot: number, o: Record<string, unknown> = {}) => c(m, seq(p, rot, [["Texting", 0, { face: "smile", hold: "phone", ...o }]]));
const MSG_FLOOD: Msg[] = [[W(5), "aunty", "Good morning family 🌅🙏"], [W(8), "uncle", "FORWARDED: Breaking news!!"], [W(10), "grandma", "Cat plays piano 😂", "vid"], [W(12), "mum", "Wedding pics (46)", "pic"], [W(14), "aunty", "God bless this family 🙏🙏🙏"]];

// ======================================================================================
// shots
// ======================================================================================
// "Every morning you wake up and discover that your family WhatsApp group has sent 347 messages overnight." (title = cover)
add({ at: 0, set: room, cam: ROOM_BED, aj: (g, s) => g < W(5) ? seq(LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "flat" }]])(g, s) : seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "shock", phone: 0.8, screen: "#2fb37a" }]])(g, s),
  ui: (s) => <Live s={s} r={(g) => g < W(5) ? null : <Chat s={W(5)} count={[347, W(5), W(16)]} msgs={MSG_FLOOD} />} /> });
// "Your aunties are sharing good morning prayers,"
add({ at: W(17), set: () => <Compound table={false} gens={0} morning />, cam: COMP, cast: [texting(AUNTY, [-1.2, 0, 1.0], 0.4), texting(GRANDMA, [1.4, 0, 1.4], -0.4)],
  ui: (s) => <Chat s={s} msgs={[[s + 4, "aunty", "GOOD MORNING 🌅 May your day be blessed 🙏"], [s + 14, "aunty", "Amen? Type AMEN 🙏🙏"]]} /> });
// "your uncle is forwarding news from 2009,"
add({ at: W(24), set: (s) => flat(s), cam: FLAT, cast: [c(UNCLE, seq([-0.4, 0.95, -3.0], 0, [["Sitting_Idle", -30, { face: "smile", phone: 0.8 }]]))],
  ui: (s) => <Chat s={s} msgs={[[s + 4, "uncle", "FORWARDED MANY TIMES ⏩"], [s + 10, "uncle", "BREAKING: New phone has a camera!! (2009)"]]} /> });
// "your grandmother is spamming the group with AI videos,"
add({ at: W(31), set: room, cam: ROOM, cast: [c(GRANDMA, seq(SIT, 0.9, [["Sitting_Laughing", 0, { face: "smile" }]]))],
  ui: (s) => <Chat s={s} msgs={[[s + 4, "grandma", "Talking baby (AI) 😂", "vid"], [s + 12, "grandma", "Cat plays piano 😂", "vid"], [s + 20, "grandma", "Is this real??", "vid"]]} /> });
// "your dad and mum just sent 46 pictures of a wedding you didn't attend."
add({ at: W(40), set: () => <Compound table={false} gens={0} />, cam: COMP, cast: [texting(DAD, [-1.0, 0, 1.2], 0.3), texting(MUM, [1.2, 0, 1.2], -0.3)],
  ui: (s) => <Chat s={s} count={[46, s + 4, W(47)]} msgs={[[s + 4, "dad", "Wedding 💍", "pic"], [s + 12, "mum", "More wedding 💃", "pic"]]} /> });
// "So you mute the group."
add({ at: W(54), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Texting", 0, { face: "flat", hold: "phone" }]]), ui: (s) => <Chat s={s} count={[347, s, s]} msgs={MSG_FLOOD.map(([a, b, cc, d]) => [s, b, cc, d] as Msg)} muted={W(56)} /> });
// "Small wahala: your uncle calls to ask why you didn't reply to his good morning message on the group."
add({ at: W(59), set: () => <Compound table={false} gens={0} />, cam: COMP, cast: [c(UNCLE, seq([0.4, 0, 1.4], 0, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]]))], ui: (s) => <TagAt s={s} at={W(72)} text="WHY DIDN'T YOU REPLY?" /> });
// "You explain that you've muted the group,"
add({ at: W(78), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]]) });
// "but he insists that family messages are important so you should unmute it."
add({ at: W(85), set: () => <Compound table={false} gens={0} />, cam: COMP, cast: [c(UNCLE, seq([0.4, 0, 1.4], 0, [["Pointing", 0, { face: "talk", phoneEar: true }]]))], ui: (s) => <TagAt s={s} at={W(96)} text="UNMUTE IT!" bg="#e5484d" fg="#fff" /> });
// "So you leave the group." / "Your aunty adds you back." / "You leave again." / "Your grandmother adds you back." / "You leave again."
const LEAVES: [number, string, string | null][] = [[98, "You left", null], [103, "Aunty added you", AUNTY], [108, "You left", null], [111, "Grandma added you", GRANDMA], [116, "You left", null]];
LEAVES.forEach(([wi, line, who], i) => add({ at: W(wi), set: who ? () => <Compound table={false} gens={0} /> : room, cam: who ? COMP : ROOM,
  aj: who ? undefined : seq(STAND, 0.6, [["Texting", 0, { face: i > 2 ? "sad" : "flat", hold: "phone" }]]), cast: who ? [texting(who, [0.4, 0, 1.4], 0, { face: "smile" })] : undefined,
  ui: (s) => <Chat s={s} msgs={LEAVES.slice(0, i + 1).map(([, l2], j) => [j === i ? s + 4 : s, "sys", l2, "sys"] as Msg)} /> }));
// "Your uncle creates another group, specifically for people who have left the first one and added you again."
add({ at: W(119), set: (s) => flat(s), cam: FLAT, cast: [c(UNCLE, seq([-0.4, 0.95, -3.0], 0, [["Sitting_Idle", -30, { face: "smile", phone: 0.8 }]]))],
  ui: (s) => <Chat s={s} title={"FAMILY 2: PEOPLE WHO LEFT GROUP 1"} msgs={[[s + 6, "sys", "Uncle created this group", "sys"], [W(134), "sys", "Uncle added you", "sys"], [W(134) + 8, "uncle", "Welcome back 😊"]]} /> });
// "At this point you decide the problem is your phone number."
add({ at: W(137), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Thinking", 0, { face: "flat" }]]) });
// "So you change your number, buy a new SIM card and get a new phone."
add({ at: W(148), set: () => <NetShop pct={100} />, cam: { p: [5.4, 4.2, 5.6], l: [0.4, 2.0, -1.8], p2: [4.8, 4.0, 4.8], fov: 50 },
  aj: seq([0.3, 0, -0.5], Math.PI, [["Picking_Up", 0, { face: "flat", once: true }], ["Standing_Thumbs_Up", W(158) - W(148), { face: "smile", once: true, hold: "phone" }]]),
  cast: [c(AUNTY, seq([0.6, 0, -3.0], 0, [["Happy_Idle", 0, { face: "smile" }]]))], ui: (s) => <TagAt s={s} at={W(152)} text="NEW NUMBER + NEW PHONE" /> });
// "For three peaceful days, nobody disturbs you."
add({ at: W(163), set: room, cam: ROOM_BED, aj: seq(LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "smile" }]]), ui: (s) => <TagAt s={s} at={s + 4} text="3 PEACEFUL DAYS" /> });
// "Then your phone rings."
add({ at: W(170), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Surprised", 0, { face: "shock", once: true, hold: "phone" }]]), ui: (s) => <Chat s={s} call="GRANDMA" /> });
// "It's your grandmother."
add({ at: W(174), set: () => <Compound table={false} gens={0} />, cam: COMP, cast: [c(GRANDMA, seq([0.4, 0, 1.4], 0, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]]))] });
// "Somehow they've found your new number and added you to another family group to discuss the cloth you all will be wearing on Christmas day."
add({ at: W(177), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Stunned", 0, { face: "shock" }]]),
  ui: (s) => <Chat s={s} title="CHRISTMAS CLOTH 👗🎄" msgs={[[W(184), "sys", "Grandma added you", "sys"], [W(193), "aunty", "Fabric options!!", "pic"], [W(198), "grandma", "Everyone wears GREEN 💚"], [W(200) + 4, "uncle", "Pay ₦ by Friday"]]} /> });
// "So you block everyone."
add({ at: W(202), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Texting", 0, { face: "flat", hold: "phone" }]]), ui: (s) => <Chat s={s} title="CHRISTMAS CLOTH 👗🎄" stamps={[0, 1, 2, 3].map((i) => W(204) + i * 4)} /> });
// "And you throw your phone into the sea."
const PHONE_FROM: V3 = [0.2, 2.6, -5.6], PHONE_TO: V3 = [0.6, -0.5, -14];
add({ at: W(206), set: (s) => <Live s={s} r={(g) => { const t = (g - W(208)) / 26; return <Sea s={s} pier>
    {t >= 0 && t <= 1 && <mesh position={[PHONE_FROM[0] + (PHONE_TO[0] - PHONE_FROM[0]) * t, PHONE_FROM[1] + (PHONE_TO[1] - PHONE_FROM[1]) * t + 5 * Math.sin(t * Math.PI), PHONE_FROM[2] + (PHONE_TO[2] - PHONE_FROM[2]) * t]} rotation={[t * 12, t * 7, 0]}><boxGeometry args={[0.25, 0.5, 0.04]} /><meshStandardMaterial color="#16171a" /></mesh>}
    <Splash p={PHONE_TO} at={W(208) + 26} s={s} /></Sea>; }} />,
  cam: { p: [3.6, 3.6, 6.0], l: [0.4, 1.4, -8], p2: [3.2, 3.4, 5.0], fov: 52 }, aj: seq([0.0, 0.4, -5.2], Math.PI, [["Neutral_Idle", 0, { face: "flat", hold: "phone" }], ["Lifting", W(208) - W(206) - 8, { face: "flat", once: true }]]) });
// "Three days later your family member notices you have no phone."
const FAM: [string, V3][] = [[UNCLE, [-2.4, 0, 0.6]], [AUNTY, [-0.8, 0, 0.0]], [GRANDMA, [0.8, 0, 0.0]], [DAD, [2.4, 0, 0.6]]];
add({ at: W(214), set: () => <Compound table={false} gens={0} />, cam: COMP, cast: FAM.map(([m, p], i) => c(m, seq(p, 0, [[i % 2 ? "Thinking" : "Shaking_Head_No", -i * 8, { face: "flat" }]]))), ui: (s) => <TagAt s={s} at={s + 2} text="3 DAYS LATER" /> });
// "So they contribute money to get you a phone with an automatic WhatsApp family group."
add({ at: W(225), set: () => <Compound table={false} gens={0} />, cam: COMP, aj: seq([0.0, 0, 3.0], Math.PI, [["Neutral_Idle", 0, { face: "flat" }], ["Stunned", W(233) - W(225), { face: "shock", hold: "phone" }]]),
  cast: FAM.map(([m, p], i) => c(m, seq(p, Math.atan2(-p[0], 3 - p[2]), [[i === 2 ? "Happy_Idle" : "Clapping", -i * 7, { face: "smile", ...(i === 2 ? { hold: "gift" as const } : {}) }]]))),
  ui: (s) => <Live s={s} r={(g) => g < W(233) ? <TagAt s={s} at={s + 4} text="FAMILY CONTRIBUTION 🎁" /> : <Chat s={W(233)} msgs={[[W(233) + 6, "sys", "Phone set up ✓", "sys"], [W(236), "sys", "Auto-added to THE FAMILY ❤️", "sys"], [W(238) + 4, "aunty", "Welcome back!! 🙏"]]} />} /> });
// "You realise there's nowhere left to hide."
add({ at: W(240), set: room, cam: ROOM, aj: seq(STAND, 0.6, [["Defeated", 0, { face: "sad", once: true }]]) });
// "So you move to a desert island with no network, no wifi, and no human contact."
add({ at: W(247), set: (s) => <Sea s={s} island />, cam: { p: [4, 6, 26], l: [0, 1, 0], p2: [3, 5, 20], fov: 48 }, aj: walk([2.8, 0.2, 4.6], [0.4, 0.5, 0.6], 50, { face: "smile", hold: "case" }, "Walking", "Happy_Idle"),
  ui: (s) => <>{[[W(255), "NO NETWORK", 260], [W(257), "NO WI-FI", 330], [W(260), "NO HUMANS", 400]].map(([at, t, top]) => <TagAt key={t as string} s={s} at={at as number} text={t as string} top={top as number} />)}</> });
// "Finally peace."
add({ at: W(263), set: (s) => <Sea s={s} island />, cam: { p: [3.2, 4.2, 9.0], l: [0, 0.8, 0], p2: [2.8, 4.0, 8.0], fov: 48 }, aj: seq([0.4, 0.55, 0.8], Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "smile" }]]) });
// "Then your family member went to the police station to declare you wanted for leaving the family group."
add({ at: W(265), set: () => <StateHall committee sign="POLICE STATION" />, cam: { p: [1.4, 4.6, 10], l: [0, 2.2, -3.6], p2: [1.2, 4.4, 9], fov: 50 },
  cast: [c(COP, seq([0, 0, -5.0], 0, [["Texting", 0, { face: "flat", hat: "police", hold: "book" }]])), c(UNCLE, seq([-1.2, 0, -2.4], Math.PI, [["Pointing", 0, { face: "talk" }]])), c(GRANDMA, seq([1.2, 0, -2.4], Math.PI, [["Talking", 0, { face: "talk" }]]))],
  ui: (s) => <Live s={s} r={(g) => { return g < W(276) ? null : <div style={{ position: "absolute", right: 60, top: 250, width: 240, height: 338, borderRadius: 8, background: "#f1e2bd", border: "6px solid #5a3a22", fontFamily: "Georgia, serif", textAlign: "center", color: "#3a2414", ...pop(g - W(276), 0, 7) }}>
    <div style={{ fontSize: 46, fontWeight: 900, marginTop: 10 }}>WANTED</div><div style={{ width: 110, height: 110, borderRadius: 60, background: "#c98c5a", margin: "8px auto", borderTop: "28px solid #d4202a" }} />
    <div style={{ fontSize: 19, fontWeight: 800 }}>FOR LEAVING<br />THE FAMILY GROUP</div></div>; }} /> });
// "Your face was on the news, blogs,"
add({ at: W(283), set: (s) => <LondonFlat s={s} phone={false}><B p={[0, 8.5, -5]} s={[14, 5.2, 0.2]} c="#cdd3c8" /><B p={[-5.5, 8.5, 0]} s={[0.2, 5.2, 12]} c="#c4cabf" /><B p={[0, -0.05, 9.5]} s={[14, 0.1, 7.2]} c="#7a5a40" /><NewsScreen s={s} head="WANTED: LEFT THE FAMILY GROUP" sub="BREAKING" house={false} p={[1.8, 3.2, -4.8]} k={1.3} /></LondonFlat>, cam: FLAT,
  cast: [c(AUNTY, seq([-0.4, 0.95, -3.0], 0, [["Sitting_Idle", -30, { face: "smile" }]]))], ui: (s) => <Live s={s} r={(g) => g < W(289) ? null : <Chat s={W(289)} title="BLOG: FAMILY NEWS 📰" msgs={[[W(289) + 4, "sys", "MAN LEAVES FAMILY GROUP, STILL MISSING", "sys"], [W(289) + 10, "grandma", "Share this!! 🙏"]]} />} /> });
// "and billboards."
add({ at: W(290), set: () => <><Compound table={false} gens={0} /><WantedBoard p={[2.4, 0, -2.4]} rot={-0.15} /></>, cam: { p: [0.4, 4.8, 15], l: [1.4, 4.2, -2], p2: [0.4, 4.6, 13.6], fov: 52 } });
// "And you're not even aware because you are busy gooning on desert island." then a silent beat (no end card)
add({ at: W(292), set: (s) => <Sea s={s} island />, cam: { p: [4, 4.2, 11], l: [0, 1, 0], p2: [3.4, 3.8, 9], fov: 48 }, aj: seq([0.4, 0.55, 0.8], Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "smile" }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : FG_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 38: "ai", 43: "mum", 60: "wahala:", 104: "aunty", 153: "buy", 241: "realise", 258: "Wi-Fi," };
const KEY = /^(morning|family|whatsapp|group|347|messages|aunties|prayers|uncle|2009|grandmother|ai|videos|46|wedding|mute|wahala|reply|unmute|leave|aunty|back|another|number|sim|phone|peaceful|rings|cloth|christmas|block|sea|contribute|automatic|hide|island|network|wi-fi|human|peace|police|wanted|news|blogs|billboards|gooning)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w;
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover): roommate size, on screen from frame 0, about 1.5 s ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HOW TO STOP THE</div>
      <div style={{ fontSize: 72, color: YEL }}>FAMILY GROUP</div>
      <div style={{ fontSize: 46 }}>FROM FLOODING YOUR PHONE</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const PING = "fs:530480_Notification_Sound", TAP = "bf:378083_mechanical_key_soft_wav", VIB = "op:384485_cell_phone_vibrate_wood_table_loopable_w";
export const FG_SFX: Sfx[] = [
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [W(5) + i * 7, PING, 0.6] as Sfx), [W(17), "fs:817016_Morning_Birds_from_Balcony", 0.3, W(24) - W(17)], [W(31) + 4, "op:267246_BerlinGameScene_com_Crowd_Cheer_4", 0.0],
  [W(40) + 4, "op:337226_pentax_me_shutter_01_wav", 0.5], [W(40) + 10, "op:337229_pentax_me_shutter_04_wav", 0.5], [W(56), TAP, 0.7], [W(59), VIB, 0.5, W(72) - W(59)],
  ...[98, 103, 108, 111, 116, 134].map((wi) => [W(wi) + 4, PING, 0.6] as Sfx), [W(150), "op:726253_Shop_Door_Opens_with_Bell_Rings_SFX", 0.4], [W(163), "fs:817016_Morning_Birds_from_Balcony", 0.4, W(170) - W(163)],
  [W(170), "bf:773757_ring_tone", 0.6, W(174) - W(170)], [W(184), PING, 0.6], [W(193), PING, 0.6], [W(198), PING, 0.6], ...[0, 1, 2, 3].map((i) => [W(204) + i * 4, "bf:470710_traditional_stamp_wav", 0.8] as Sfx),
  [W(206), "bf:544837_RIVER_4", 0.4, W(214) - W(206)], [W(208), "fs:802465_Stick_Whoosh_7_Soft_", 0.7], [W(208) + 26, "fs:476318_Quarry_Tunnel_Ambience_1_Large_Splash", 0.0],
  [W(225) + 6, "op:777709_Synced_applause_edited_1", 0.35, 30], [W(236), PING, 0.6], [W(247), "bf:544837_RIVER_4", 0.4, W(265) - W(247)], [W(247), "fs:689573_Birds_in_the_forest_2_wav", 0.3, W(265) - W(247)],
  [W(265), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.3, W(283) - W(265)], [W(276), "bf:470710_traditional_stamp_wav", 0.8], [W(283), "fs:279004_Channel_Switch_wav", 0.6], [W(289), PING, 0.5],
  [W(292), "bf:544837_RIVER_4", 0.45, FG_FRAMES - W(292)], [W(292), "fs:689573_Birds_in_the_forest_2_wav", 0.3, FG_FRAMES - W(292)],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && FG_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/famgroup/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={FG_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, FG_FRAMES - 16, FG_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const FamGroupShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < FG_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [FG_FRAMES - BLACK - 6, FG_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const FamGroupSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const FamGroupVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const FamGroupMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const FG_SHEET = SHOTS.length;
export const FamGroupSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
