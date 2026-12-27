// 2-minute samples for the new channel (27 Dec 2026): the opening + chapter 1 (Harrison Okene) of
// "People Who Should Be Dead But Aren't", in the owner's chosen "B" look (ink drawings).
// SampleB = pure drawings. SampleBD = the same with short diagrams in place of some drawings.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ANTON, Bubble, Guy, Head, INK, Ink, Label, PAPER, SKIN, Water, clamp, ease, ramp } from "./ink";
import { S, VOICE_LEN } from "./timing";

export const FPS = 24;
export const T0 = 0.5;                      // voice starts half a second in (the thumbnail sits on the first frames)
const END = VOICE_LEN + 2.5;
export const SAMPLE_FRAMES = Math.ceil((T0 + END) * FPS);
const st = (i: number) => S[i][0];
const en = (i: number) => S[i][1];

const HARRISON = { skin: SKIN.dark, shirt: "#e9e4da", pants: "#2b3550" };
const H_HEAD = { skin: SKIN.dark, hair: INK, hairStyle: "short" as const };
const NAVY = "#1d3557", GOLD = "#ffcc33";

// ---------------- hook ----------------
const Fall: React.FC<{ t: number }> = ({ t }) => {
  const rise = (t * 420) % 1400;
  return <><Ink bg="#dde8f2">
    {[[200, 300], [1500, 700], [600, 1100], [1300, 1250], [300, 1500]].map(([x, y], i) =>
      <path key={i} transform={`translate(${x} ${((y - rise + 1400 * 3) % 1400) - 200})`} d="M-140 40 q-10 -70 60 -70 q20 -60 90 -40 q60 -40 100 20 q70 0 60 70 z" fill="#ffffff" />)}
    {[[520, 0], [1380, 300], [760, 600], [1160, 900]].map(([x, y], i) => <path key={i} d={`M${x} ${((y - rise * 1.6 + 4200) % 1200) - 100} v120`} stroke="#8e9bab" strokeWidth={6} />)}
    <g transform={`translate(960 700) rotate(${-14 + 6 * Math.sin(t * 2)})`}>
      <path d="M-150 -300 q0 -40 40 -40 h220 q40 0 40 40 v330 h-300 z" fill="#3f6fd1" />
      <rect x="-175" y="20" width="350" height="80" rx="24" fill="#3f6fd1" /><rect x="-125" y="-340" width="250" height="56" rx="14" fill="#f2f2f2" />
      <path d={`M-40 90 q-70 30 -140 ${-40 + 20 * Math.sin(t * 9)}`} fill="none" strokeWidth={34} stroke="#3e5da0" />
      <path d={`M40 90 q90 10 140 ${-70 - 20 * Math.sin(t * 9)}`} fill="none" strokeWidth={34} stroke="#3e5da0" />
      <path d="M-85 -130 q85 -34 170 0 v160 h-170 z" fill="#e9f1fa" /><path d="M-105 10 h210" strokeWidth={16} stroke="#c9a23a" />
      <path d={`M-80 -110 q-100 -60 -120 ${-190 + 15 * Math.sin(t * 8)}`} fill="none" strokeWidth={28} stroke={SKIN.light} />
      <path d={`M80 -110 q100 -60 110 ${-195 - 15 * Math.sin(t * 8)}`} fill="none" strokeWidth={28} stroke={SKIN.light} />
      {[-1, 1].map((s) => <path key={s} d={`M${s * 60} -320 q${s * 60} -60 ${s * (90 + 20 * Math.sin(t * 12 + s))} -140`} fill="none" strokeWidth={14} stroke="#caa060" />)}
      <g transform="translate(0 -250)"><Head skin={SKIN.light} hair="#caa060" hairStyle="bun" mouth="scream" brows="worried" look={[0, 1]} /></g>
    </g>
  </Ink><Label t={t} at={st(1)} x={960} y={130} text="10,000 FT" size={150} /></>;
};
const Pocket: React.FC<{ t: number; a: number; zoom?: number; dark?: boolean }> = ({ t, a, zoom = 1, dark }) => {
  const u = t - a; const z = zoom + 0.04 * u;
  return <Ink bg={dark ? "#20313a" : PAPER} zoom={z} cy={520}>
    <path d="M40 250 h1840" /><path d="M200 250 v-50 M520 250 v-50 M840 250 v-50 M1160 250 v-50 M1480 250 v-50 M1800 250 v-50" strokeWidth={6} />
    <rect x="420" y="275" width="1080" height="40" rx="20" fill="#c9cfd4" />
    <path d={`M1060 640 q36 -170 24 ${-330 + 6 * Math.sin(u * 3)}`} fill="none" strokeWidth={38} stroke={SKIN.dark} /><circle cx="1082" cy="300" r="32" fill={SKIN.dark} />
    <g transform={`translate(960 ${555 + 6 * Math.sin(u * 2.2)})`}><Head {...H_HEAD} mouth="frown" brows="worried" look={[0.3, -1]} blink={(u % 3.2) > 3.05 ? 1 : 0} sweat /></g>
    <Water y={640} t={u} color="#3d8fd6" amp={14} />
    {[0, 1, 2, 3, 4].map((i) => <Bubble key={i} x={620 + i * 170} y={1050 - ((u * 90 + i * 150) % 400)} r={10 + (i % 3) * 6} />)}
  </Ink>;
};
const Sand: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a;
  return <><Ink bg="#f2c27a">
    <path d="M-20 820 q300 -60 600 0 t600 0 t760 -20 V1100 H-20 z" fill="#e2a95c" />
    {Array.from({ length: 18 }, (_, i) => { const x = ((i * 233 - u * 900) % 2200 + 2200) % 2200 - 140; const y = 120 + (i * 97) % 760;
      return <path key={i} d={`M${x} ${y} h${120 + (i % 4) * 40}`} stroke="#b9772c" strokeWidth={7} />; })}
    <g transform="translate(860 820)"><Guy skin={SKIN.light} shirt="#ffffff" pants="#3a3a46" armL={150} elbowL={60} armR={-30} legL={22} legR={-18} rot={8}
      head={{ skin: SKIN.light, hairStyle: "runcap", capColor: "#e85d3a", mouth: "frown", brows: "worried", look: [-1, 0] }} /></g>
    {u > 2.2 ? <g transform={`translate(1500 820) rotate(${-4 + 2 * Math.sin(u * 5)})`}><path d="M0 0 v-300" strokeWidth={16} />
      <path d="M-40 -330 h260 l40 50 l-40 50 h-260 z" fill="#ffffff" /></g> : null}
  </Ink>{u > 2.2 ? <div style={{ position: "absolute", left: 1470, top: 470, fontFamily: ANTON, fontSize: 52, color: INK }}>ALGERIA</div> : null}</>;
};
const Raft: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const bob = 10 * Math.sin(u * 2);
  return <><Ink bg="#f6efd9">
    <circle cx="1540" cy="230" r="100" fill="#ffd34d" />
    <g transform={`translate(960 ${700 + bob}) rotate(${3 * Math.sin(u * 1.6)})`}>
      <path d="M-260 0 h520 v44 h-520 z" fill="#b9874e" /><path d="M-260 0 v44 M-130 0 v44 M0 0 v44 M130 0 v44 M260 0 v44" strokeWidth={6} />
      <path d="M-90 -10 q90 -50 180 0 v14 h-180 z" fill="#5c6b7a" />
      <Guy x={0} y={110} s={0.7} noLegs skin={SKIN.tan} shirt="#f0e6d2" pants="#5c6b7a" armL={30} armR={60} elbowR={70}
        head={{ skin: SKIN.tan, hairStyle: "short", mouth: "frown", brows: "worried", look: [1, 0] }} />
    </g>
    <Water y={760} t={u} color="#4aa3d8" amp={16} />
  </Ink><Label t={t} at={a + 1.6} x={960} y={150} text="133 DAYS" size={130} /></>;
};
const Flash: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const u = t - a; const f1 = interpolate(t, [a + 1.0, a + 1.15, a + 1.9], [0, 1, 0], clamp); const f2 = interpolate(t, [b + 1.2, b + 1.35, b + 2.2], [0, 1, 0], clamp);
  return <><Ink bg="#efe7d6" zoom={1 + 0.02 * u}>
    <path d="M-20 860 H1940 V1100 H-20 z" fill="#d6c7a8" />
    {[[200, 560], [420, 600], [1420, 580], [1660, 540]].map(([x, h], i) => <rect key={i} x={x} y={860 - h + 300} width={170} height={h - 300} fill="#cbb99a" />)}
    <Guy x={960} y={880} skin="#e8c39a" shirt="#3a4252" pants="#3a4252" armL={t > a + 1.1 ? 150 : 15} elbowL={t > a + 1.1 ? 70 : 0} armR={15}
      head={{ skin: "#e8c39a", hairStyle: "short", mouth: t > a + 1.1 ? "scream" : "flat", brows: t > a + 1.1 ? "worried" : "up", look: [0, -1] }} />
  </Ink>
  <Label t={t} at={a + 0.1} x={960} y={140} text="HIROSHIMA · 6 AUGUST 1945" size={84} />
  <Label t={t} at={b + 0.1} x={960} y={250} text="3 DAYS LATER: NAGASAKI" size={84} color="#b3261e" />
  <AbsoluteFill style={{ background: "#fff", opacity: Math.max(f1, f2) }} /></>;
};
const LINE = [
  { skin: SKIN.light, shirt: "#e9f1fa", pants: "#3e5da0", head: { skin: SKIN.light, hair: "#caa060", hairStyle: "bun" as const } },
  { ...HARRISON, head: H_HEAD },
  { skin: SKIN.light, shirt: "#ffffff", pants: "#3a3a46", head: { skin: SKIN.light, hairStyle: "runcap" as const, capColor: "#e85d3a" } },
  { skin: SKIN.tan, shirt: "#f0e6d2", pants: "#5c6b7a", head: { skin: SKIN.tan, hairStyle: "short" as const } },
  { skin: "#e8c39a", shirt: "#3a4252", pants: "#3a4252", head: { skin: "#e8c39a", hairStyle: "short" as const } },
];
const Lineup: React.FC<{ t: number; a: number; happyAt: number; title?: boolean }> = ({ t, a, happyAt, title }) => {
  const happy = t >= happyAt;
  return <><Ink zoom={title ? 0.82 : 1} cy={900}>
    <path d="M-20 900 H1940" />
    {LINE.map((p, i) => { const k = ramp(t, a + i * 0.12, a + i * 0.12 + 0.3);
      return <g key={i} opacity={k}><Guy x={360 + i * 300} y={900 + (1 - k) * 60} s={0.78} skin={p.skin} shirt={p.shirt} pants={p.pants} armR={happy ? 150 : 8} elbowR={happy ? 40 : 0}
        head={{ ...p.head, mouth: happy ? "smile" : "frown", brows: happy ? "up" : "worried" }} /></g>; })}
  </Ink>{title ? <div style={{ position: "absolute", top: 90, width: 1920, textAlign: "center", fontFamily: ANTON, fontSize: 118, lineHeight: 1.05, color: INK,
    opacity: ramp(t, a + 0.2, a + 0.6), transform: `scale(${0.9 + 0.1 * ramp(t, a + 0.2, a + 0.6)})` }}>PEOPLE WHO SHOULD BE DEAD<br /><span style={{ color: "#c0392b" }}>BUT AREN'T</span></div> : null}</>;
};
const Chapter: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a;
  return <><Ink bg="#cfe8f7">{[0, 1, 2, 3, 4, 5].map((i) => <Bubble key={i} x={300 + i * 260} y={1150 - ((u * 220 + i * 180) % 1300)} r={20 + (i % 3) * 14} />)}</Ink>
    <Label t={t} at={a} x={960} y={400} text="#1" size={260} color="#c0392b" />
    <Label t={t} at={st(12)} x={960} y={680} text="THE BUBBLE AT THE BOTTOM OF THE SEA" size={96} bg="#ffffff" /></>;
};

// ---------------- chapter 1 ----------------
const Tug: React.FC<{ x: number; y: number; s?: number; rot?: number; lit?: boolean; name?: boolean }> = ({ x, y, s = 1, rot = 0, lit, name }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <path d="M-330 0 L-290 120 Q0 160 300 120 L350 0 Z" fill="#c0392b" />
    <path d="M-330 0 h680" strokeWidth={12} />
    <rect x="-150" y="-170" width="260" height="170" rx="10" fill="#f2f2f2" />
    <rect x="-110" y="-130" width="70" height="56" rx="6" fill={lit ? "#ffd34d" : "#9fc8e8"} /><rect x="0" y="-130" width="70" height="56" rx="6" fill={lit ? "#ffd34d" : "#9fc8e8"} />
    <rect x="130" y="-260" width="50" height="260" fill="#444" /><path d="M120 -260 h70" strokeWidth={14} />
    {name ? <text x={-210} y={80} fontFamily="Anton" fontSize={54} fill="#fff" stroke="none">JASCON-4</text> : null}
  </g>
);
const NightSea: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a;
  return <Ink bg="#22304a" zoom={1 + 0.03 * u}>
    <circle cx="1560" cy="220" r="70" fill="#f4f1dc" />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={(i * 157) % 1900} cy={80 + (i * 61) % 380} r={4} fill="#f4f1dc" strokeWidth={0} />)}
    <Tug x={960} y={640 + 12 * Math.sin(u * 1.8)} rot={3 * Math.sin(u * 1.4)} lit />
    <Water y={700} t={u} color="#2e5c8a" amp={22} />
  </Ink>;
};
const Toilet: React.FC<{ t: number; a: number; flipAt?: number }> = ({ t, a, flipAt }) => {
  const u = t - a; const fl = flipAt ? ramp(t, flipAt, flipAt + 1.3) : 0; const shake = flipAt && t > flipAt && t < flipAt + 1.6 ? 10 * Math.sin(t * 60) : 0;
  return <><Ink bg="#e9e3d3">
    <g transform={`translate(${960 + shake} 540) rotate(${180 * fl}) translate(-960 -540)`}>
      <rect x="260" y="120" width="1400" height="840" fill="#d9e2e6" /><path d="M260 960 H1660" strokeWidth={12} />
      <rect x="1220" y="250" width="170" height="220" rx="12" fill="#ffffff" />
      <path d="M1240 760 h220 v-60 h-220 z M1260 760 q0 160 100 160 h40 v-160 z" fill="#ffffff" />
      <rect x="1430" y="540" width="60" height="160" rx="10" fill="#ffffff" />
      <circle cx="560" cy="250" r="34" fill={fl > 0.2 ? "#777" : "#ffe680"} />
      <Guy x={760 + fl * 200} y={960} rot={fl * 60} skin={SKIN.dark} shirt="#ffffff" pants="#2b3550" armL={fl > 0.1 ? 130 : 20} armR={fl > 0.1 ? 140 : 40} elbowR={fl > 0.1 ? 20 : 90}
        head={{ ...H_HEAD, mouth: fl > 0.1 ? "scream" : "o", brows: fl > 0.1 ? "worried" : "up", blink: fl > 0.1 ? 0 : 0.55 }} />
    </g>
    {flipAt && t > flipAt + 1.0 ? <Water y={1040 - 200 * ramp(t, flipAt + 1.0, flipAt + 2.5)} t={u} color="#3d8fd6" /> : null}
  </Ink>{flipAt ? null : <Label t={t} at={a + 0.5} x={960} y={90} text="BEFORE SUNRISE" size={70} />}</>;
};
const Meet: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a;
  return <><Ink zoom={1 + 0.02 * u}>
    <Tug x={1350} y={690} s={0.95} name />
    <Water y={820} t={u} color="#4aa3d8" amp={10} />
    <Guy x={560} y={930} skin={SKIN.dark} shirt="#ffffff" pants="#2b3550" apron armR={130} elbowR={40} head={{ ...H_HEAD, hairStyle: "cap", capColor: "#ffffff", mouth: "smile" }} />
  </Ink>
  <Label t={t} at={a - 0.6} x={960} y={110} text="MAY 2013" size={110} />
  <Label t={t} at={st(17) + 0.3} x={560} y={1010} text="HARRISON OKENE · THE COOK" size={56} bg="#ffcc33" />
  <Label t={t} at={st(17) + 4.2} x={1350} y={300} text="OFF THE COAST OF NIGERIA" size={60} bg="#ffffff" /></>;
};
const Sink: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const roll = ramp(t, a + 0.6, a + 2.6); const down = ramp(t, a + 2.6, a + 6.5);
  const camY = -down * 900;                             // the camera follows the boat down
  return <><Ink bg="#cfe3ef">
    <g transform={`translate(0 ${camY * -1 * 0 + camY})`}>
      {down < 0.02 ? <Tug x={960} y={560} rot={180 * roll + 6 * Math.sin(u * 3) * (1 - roll)} /> : null}
      <Water y={600} t={u} color="#2f7fc1" amp={34 * (1 - down) + 8} bottom={2400} />
      {down >= 0.02 ? <Tug x={960} y={560 + down * 1180} rot={180} /> : null}
      <path d="M-40 1900 q300 -40 600 0 t600 0 t780 0 V2400 H-40 z" fill="#c9a86a" />
      {[0, 1, 2, 3, 4, 5].map((i) => <Bubble key={i} x={800 + i * 60} y={560 + down * 1100 - 120 - ((u * 160 + i * 90) % 500)} r={8 + (i % 3) * 5} />)}
    </g>
  </Ink><Label t={t} at={a + 5.6} x={1500} y={200} text="30 METRES DOWN" size={70} bg="#ffffff" /></>;
};
const DarkRise: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const lvl = 1080 - 520 * ramp(t, a + 0.5, a + 5);
  return <Ink bg="#0e1418">
    <g opacity={0.95}><Guy x={960} y={1000} s={1} skin="#3b2a22" shirt="#3b2a22" pants="#1d2433" armL={60} elbowL={50} armR={60} elbowR={50}
      head={{ skin: "#3b2a22", hair: "#0b0b0b", mouth: "o", brows: "worried", look: [Math.sin(u * 2), -0.3], eyes: 1.15 }} /></g>
    <Water y={lvl} t={u} color="#1f4f6b" amp={12} />
  </Ink>;
};
const Walls: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const x = 360 + u * 120;
  return <Ink bg="#18242b">
    {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 560 - (u * 60) % 560} y={200} width={540} height={720} fill="#22343d" />)}
    <Guy x={x} y={1010} s={0.95} skin={SKIN.dark} shirt="#3b2a22" pants="#1d2433" armL={95} elbowL={-10} armR={70} elbowR={10}
      head={{ ...H_HEAD, mouth: "frown", brows: "worried", look: [1, 0] }} />
    <Water y={740} t={u} color="#24617f" amp={10} />
  </Ink>;
};
const Cold: React.FC<{ t: number }> = ({ t }) => {
  const k = t < st(23) ? 0 : t < st(24) ? 1 : t < st(25) ? 2 : 3;
  const shiver = k === 0 ? 6 * Math.sin(t * 70) : 0; const u = t - st(22);
  return <><Ink bg={k === 3 ? "#20313a" : "#e4eef3"}>
    {k < 3 ? <>
      <g transform={`translate(${960 + shiver} 600)`}><Head {...H_HEAD} mouth={k === 0 ? "teeth" : k === 1 ? "frown" : "o"} brows="worried" look={k === 2 ? [1, 0.6] : [0, 0]} sweat={k === 1} /></g>
      <Water y={720} t={u} color="#3d8fd6" amp={12} />
      {k === 0 ? [0, 1, 2].map((i) => <path key={i} d={`M${700 - i * 30} ${420 + i * 60} l-40 0 M${1220 + i * 30} ${420 + i * 60} l40 0`} strokeWidth={7} />) : null}
      {k === 1 ? <path d="M820 820 q20 -20 40 0 t40 0 t40 0 t40 0" fill="none" strokeWidth={7} /> : null}
      {k === 2 ? <g transform="translate(1180 560) rotate(-20)"><path d="M-30 -150 h60 v40 q40 30 40 80 v170 h-140 v-170 q0 -50 40 -80 z" fill="#5a2d1a" /><rect x="-40" y="-10" width="80" height="70" fill="#ffffff" /></g> : null}
    </> : <>
      <circle cx="960" cy="520" r={260 - 90 * ramp(t, st(25) + 1.5, en(25))} fill="#dff3ff" />
      <g transform="translate(960 520)"><circle r="150" fill="#ffffff" />{[0, 1].map((h) => <path key={h} d={`M0 0 L0 ${h ? -110 : -70}`} strokeWidth={h ? 8 : 12}
        transform={`rotate(${(t - st(25)) * (h ? 720 : 60)})`} />)}</g>
    </>}
  </Ink>{k === 0 ? <Label t={t} at={st(22) + 0.1} x={960} y={140} text="FREEZING" size={90} color="#2b6cb0" /> : null}
    {k === 1 ? <Label t={t} at={st(23) + 0.05} x={960} y={140} text="HUNGRY" size={90} /> : null}
    {k === 3 ? <Label t={t} at={st(25) + 2.2} x={960} y={140} text="THE AIR IS RUNNING OUT" size={84} color="#ffffff" /> : null}</>;
};
const Surface: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const lost = t >= st(27);
  return <><Ink bg="#e6f1f7">
    <Water y={720} t={u} color="#4aa3d8" amp={10} />
    {lost ? Array.from({ length: 11 }, (_, i) => <g key={i} opacity={1 - 0.75 * ramp(t, st(27) + 0.3 + i * 0.1, st(27) + 0.8 + i * 0.1)}>
      <Guy x={260 + i * 140} y={700} s={0.36} skin="#d5d5d5" shirt="#e8e8e8" pants="#cfcfcf" head={{ skin: "#d5d5d5", hair: "#bdbdbd", mouth: "flat" }} /></g>)
      : <><Tug x={600} y={700} s={0.6} /><Tug x={1360} y={700} s={0.5} /></>}
  </Ink>{lost ? <Label t={t} at={st(27) + 0.2} x={960} y={150} text="11 CREW LOST" size={110} color="#7a7a7a" /> : null}</>;
};
const Diver: React.FC<{ x: number; y: number; s?: number; rot?: number; torch?: boolean }> = ({ x, y, s = 1, rot = 0, torch }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    {torch ? <path d="M90 -10 L760 -220 L760 220 Z" fill="#fff6c8" opacity={0.35} strokeWidth={0} /> : null}
    <path d="M-260 -40 h240 v80 h-240 z" fill="#222" /><path d="M-260 -40 l-120 -30 v140 l120 -30" fill="#f2c230" />
    <path d="M-20 -50 q80 -10 90 50 q-10 60 -90 50 z" fill="#333" />
    <circle cx="70" cy="-10" r="56" fill="#f2c230" /><rect x="70" y="-36" width="50" height="46" rx="10" fill="#9fd8ff" />
    <rect x="-200" y="-90" width="150" height="50" rx="20" fill="#9aa2b4" />
    <path d="M-40 40 l60 70" strokeWidth={22} /><circle cx="30" cy="118" r="18" fill="#222" />
  </g>
);
const Divers: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const dive = ramp(t, st(29) - 0.2, st(29) + 1.2);
  return <><Ink bg="#e6f1f7">
    <Tug x={700} y={700} s={0.8} />
    <Diver x={1200 + dive * 200} y={520 + dive * 420} s={0.7} rot={-30 + dive * 120} />
    <Water y={720} t={u} color="#4aa3d8" amp={10} />
    {dive > 0.8 ? [0, 1, 2].map((i) => <Bubble key={i} x={1380 + i * 30} y={760 - ((u * 200 + i * 60) % 200)} r={10} />) : null}
  </Ink><Label t={t} at={st(28) + 1.4} x={960} y={140} text="NOT A RESCUE TEAM" size={96} color="#c0392b" /></>;
};
const Twist: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <AbsoluteFill style={{ background: "#0b0b0b" }}><Label t={t} at={a + 0.05} x={960} y={540} text="BUT HERE'S THE TWIST" size={150} color={GOLD} /></AbsoluteFill>
);
const Grab: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const sx = 200 + Math.min(1, u / 4) * 500; const grab = ramp(t, a + 5.0, a + 5.6);
  return <><Ink bg="#060b0e">
    <Diver x={sx} y={560} s={0.9} torch />
    <g opacity={grab}><path d={`M1700 ${700 - grab * 40} Q1300 ${640 - grab * 60} ${980 + (1 - grab) * 300} 600`} fill="none" strokeWidth={50} stroke={INK} />
      <path d={`M1700 ${700 - grab * 40} Q1300 ${640 - grab * 60} ${980 + (1 - grab) * 300} 600`} fill="none" strokeWidth={32} stroke={SKIN.dark} />
      <circle cx={980 + (1 - grab) * 300} cy={600} r={32} fill={SKIN.dark} /></g>
    {grab > 0.9 ? <text x={sx + 60} y={420} fontFamily="Anton" fontSize={150} fill="#ffcc33" stroke={INK} strokeWidth={6}>!</text> : null}
  </Ink></>;
};
const Alive: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a;
  return <><Ink bg="#0e1a20" zoom={1 + 0.04 * u}>
    <circle cx="960" cy="520" r="360" fill="#fff6c8" opacity={0.25} strokeWidth={0} />
    <g transform="translate(960 520)"><Head {...H_HEAD} mouth={t > st(33) ? "smile" : "o"} brows="up" look={[-0.6, 0]} eyes={1.1} /></g>
    <Water y={640} t={u} color="#24617f" amp={10} />
  </Ink><Label t={t} at={st(33)} x={960} y={160} text="HE'S ALIVE" size={140} color="#1e9e52" /></>;
};
const Chamber: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const u = t - a; const lift = ramp(t, a + 0.5, a + 3.5); const deck = t > a + 4.2;
  return <><Ink bg="#e6f1f7">
    {!deck ? <>
      <path d={`M1100 -20 V${720 - 460 * lift - 120}`} strokeWidth={8} />
      <g transform={`translate(1100 ${720 - 460 * lift + 120})`}><rect x="-120" y="-200" width="240" height="260" rx="110" fill="#f2c230" /><circle cx="0" cy="-80" r="50" fill="#9fd8ff" />
        <g transform="translate(0 -80) scale(0.4)"><Head {...H_HEAD} mouth="flat" brows="worried" /></g></g>
      <Water y={720} t={u} color="#4aa3d8" amp={10} />
    </> : <>
      <path d="M-20 880 H1940 V1100 H-20 z" fill="#b8c2c8" />
      <rect x="560" y="480" width="800" height="380" rx="190" fill="#e0e4e7" /><path d="M560 860 h800" strokeWidth={12} />
      <circle cx="960" cy="660" r="110" fill="#9fd8ff" />
      <g transform="translate(960 670) scale(0.85)"><Head {...H_HEAD} mouth="smile" brows="up" blink={(u % 3) > 2.85 ? 1 : 0} /></g>
      <rect x="1380" y="560" width="120" height="200" rx="14" fill="#555" /><circle cx="1440" cy="620" r="30" fill="#c0392b" />
    </>}
  </Ink>{deck ? <Label t={t} at={a + 4.4} x={960} y={170} text="2½ DAYS IN A PRESSURE CHAMBER" size={88} bg="#ffffff" /> : <Label t={t} at={st(35) + 0.2} x={960} y={150} text="TOO FAST = DEADLY" size={96} color="#c0392b" />}</>;
};
const Twelve: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <><Ink zoom={1.0 + 0.02 * (t - a)} cy={800}>
    <path d="M-20 860 H1940" />
    {Array.from({ length: 12 }, (_, i) => { const me = i === 6; const g = me ? 0 : ramp(t, a + 1.0 + (i < 6 ? i : i - 1) * 0.15, a + 1.4 + (i < 6 ? i : i - 1) * 0.15);
      return <g key={i} opacity={1 - g * 0.7}><Guy x={180 + i * 142} y={860} s={0.42} skin={me ? SKIN.dark : g > 0.5 ? "#d5d5d5" : SKIN.dark}
        shirt={me ? "#ffffff" : g > 0.5 ? "#e8e8e8" : "#7a8fa6"} pants={g > 0.5 ? "#cfcfcf" : "#2b3550"} armR={me && t > a + 3 ? 150 : 8} elbowR={me && t > a + 3 ? 40 : 0}
        head={{ skin: me ? SKIN.dark : g > 0.5 ? "#d5d5d5" : SKIN.dark, hair: g > 0.5 && !me ? "#bdbdbd" : INK, mouth: me && t > a + 3 ? "smile" : "flat" }} /></g>; })}
  </Ink><Label t={t} at={a + 2.8} x={960} y={180} text="1 OF 12 CAME HOME" size={120} /></>
);

// ---------------- diagrams (SampleBD only) ----------------
const Blue: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Ink bg="#f4f1e6"><g stroke={NAVY}>{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${i * 100} 0 V1080`} strokeWidth={1.5} opacity={0.25} />)}
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M0 ${i * 100} H1920`} strokeWidth={1.5} opacity={0.25} />)}{children}</g></Ink>
);
const DLabel: React.FC<{ x: number; y: number; text: string; size?: number; color?: string }> = ({ x, y, text, size = 46, color = NAVY }) => (
  <text x={x} y={y} fontFamily="Anton" fontSize={size} fill={color} stroke="none" textAnchor="middle">{text}</text>
);
const DMap: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = ramp(t, a, a + 0.8);
  return <Blue>
    <path d="M200 -20 L260 300 Q420 420 700 470 Q1000 520 1180 600 Q1300 650 1420 560 Q1560 450 1760 520 L1960 500 V-20 Z" fill="#e6d9b8" strokeWidth={7} />
    <DLabel x={1000} y={260} text="NIGERIA" size={90} /><DLabel x={900} y={900} text="ATLANTIC OCEAN" size={60} color="#2b6cb0" />
    <g transform={`translate(1060 ${720}) scale(${k})`}><circle r={26} fill={GOLD} strokeWidth={6} /><circle r={60} fill="none" stroke={GOLD} strokeWidth={5} opacity={0.7} /></g>
    {k > 0.9 ? <DLabel x={1060} y={820} text="JASCON-4 SANK OFF THE COAST · 26 MAY 2013" size={44} color="#b3261e" /> : null}
  </Blue>;
};
const DDepth: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = ramp(t, a, a + 2.4); const d = Math.round(30 * k);
  return <Blue>
    <path d="M0 220 H1920" strokeWidth={8} stroke="#2b6cb0" /><DLabel x={300} y={200} text="SURFACE" size={40} color="#2b6cb0" />
    <path d="M0 900 H1920 V1080 H0 Z" fill="#e6d9b8" strokeWidth={7} />
    <path d="M300 220 V900" strokeWidth={6} />{Array.from({ length: 7 }, (_, i) => <g key={i}><path d={`M300 ${220 + i * 113} h40`} strokeWidth={6} /><DLabel x={250} y={232 + i * 113} text={`${i * 5} m`} size={34} /></g>)}
    <Tug x={1100} y={260 + 560 * k} s={0.7} rot={180} />
    <DLabel x={1600} y={560} text={`${d} m`} size={180} color="#b3261e" />
    <DLabel x={1600} y={650} text="ABOUT 10 FLOORS OF A BUILDING" size={38} />
  </Blue>;
};
const DCut: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = ramp(t, a + 0.2, a + 2.6);
  return <Blue>
    <path d="M0 960 H1920 V1080 H0 Z" fill="#e6d9b8" strokeWidth={7} />
    <path d="M300 640 L380 280 Q960 160 1540 280 L1620 640 Z" fill="#dfe9f0" strokeWidth={8} />
    <path d="M300 640 H1620" strokeWidth={10} />
    {[640, 960, 1280].map((x) => <path key={x} d={`M${x} 250 V640`} strokeWidth={6} />)}
    <path d="M300 380 H1620" strokeWidth={4} opacity={0.5} />
    <path d="M380 350 Q600 330 640 360" fill="none" />
    <path d="M380 380 H1280 V640" fill="none" stroke="#3d8fd6" strokeWidth={0} />
    <rect x="1290" y="250" width="240" height="90" fill="#ffffff" stroke={GOLD} strokeWidth={8} />
    <path d={`M460 600 L${460 + 900 * k} ${600 - 260 * Math.max(0, k - 0.6) / 0.4}`} fill="none" stroke="#b3261e" strokeWidth={7} strokeDasharray="20 16" />
    <path d="M320 380 H1600 V640 H320 Z" fill="#3d8fd6" opacity={0.35} strokeWidth={0} />
    <DLabel x={960} y={150} text="THE BOAT, UPSIDE DOWN" size={60} />
    {k > 0.95 ? <DLabel x={1410} y={225} text="AIR POCKET · ABOUT 1.2 m" size={40} color="#b3261e" /> : null}
    <DLabel x={460} y={700} text="TOILET" size={34} />
  </Blue>;
};
const DTimer: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const k = interpolate(t, [a, b], [0, 1], clamp); const h = Math.round(60 * ease(k));
  return <Blue>
    <DLabel x={960} y={260} text="HOURS TRAPPED" size={70} />
    <DLabel x={960} y={560} text={`${h}`} size={300} color="#b3261e" />
    <rect x="460" y="700" width="1000" height="70" rx="35" fill="#ffffff" strokeWidth={7} />
    <rect x="470" y="710" width={980 * (1 - 0.7 * k)} height="50" rx="25" fill="#3d8fd6" strokeWidth={0} />
    <DLabel x={960} y={850} text="GOOD AIR LEFT" size={44} />
  </Blue>;
};
const DPressure: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = ramp(t, a, a + 1.5);
  return <Blue>
    <path d="M0 200 H1920" strokeWidth={8} stroke="#2b6cb0" /><path d="M0 900 H1920 V1080 H0 Z" fill="#e6d9b8" strokeWidth={7} />
    <path d={`M560 880 V${880 - 640 * k}`} strokeWidth={14} stroke="#b3261e" /><path d={`M520 ${300 - 0} l40 -70 l40 70`} fill="none" strokeWidth={14} stroke="#b3261e" opacity={k > 0.9 ? 1 : 0} />
    <DLabel x={560} y={960} text="30 m" size={48} />
    <DLabel x={1250} y={470} text="STRAIGHT UP = DEADLY" size={80} color="#b3261e" />
    <DLabel x={1250} y={560} text="(DECOMPRESSION SICKNESS)" size={44} />
    {k > 0.9 ? <DLabel x={1250} y={700} text="SAFE WAY: A SEALED CHAMBER, BROUGHT UP SLOWLY" size={40} /> : null}
  </Blue>;
};

// ---------------- timeline ----------------
type Shot = { a: number; b: number; el: (t: number) => React.ReactNode };
const shots = (diagrams: boolean): Shot[] => {
  const L: Shot[] = [
    { a: -T0, b: st(3), el: (t) => <Fall t={t} /> },
    { a: st(3), b: st(4), el: (t) => <Pocket t={t} a={st(3)} /> },
    { a: st(4), b: st(5), el: (t) => <Sand t={t} a={st(4)} /> },
    { a: st(5), b: st(6), el: (t) => <Raft t={t} a={st(5)} /> },
    { a: st(6), b: st(8), el: (t) => <Flash t={t} a={st(6)} b={st(7)} /> },
    { a: st(8), b: st(10), el: (t) => <Lineup t={t} a={st(8)} happyAt={st(9) + 0.3} /> },
    { a: st(10), b: st(11), el: (t) => <Lineup t={t} a={st(10)} happyAt={st(10)} title /> },
    { a: st(11), b: st(13), el: (t) => <Chapter t={t} a={st(11)} /> },
    { a: st(13), b: st(14), el: (t) => <NightSea t={t} a={st(13)} /> },
    { a: st(14), b: st(15), el: (t) => <Toilet t={t} a={st(14)} /> },
    { a: st(15), b: st(16), el: (t) => <Toilet t={t} a={st(14)} flipAt={st(15) + 0.9} /> },
    { a: st(16), b: st(18), el: (t) => <Meet t={t} a={st(16) + 0.6} /> },
    { a: st(18), b: st(19), el: (t) => <Sink t={t} a={st(18)} /> },
    { a: st(19), b: st(20), el: (t) => <DarkRise t={t} a={st(19)} /> },
    { a: st(20), b: st(20) + 5.2, el: (t) => <Walls t={t} a={st(20)} /> },
    { a: st(20) + 5.2, b: st(22), el: (t) => <Pocket t={t} a={st(20) + 5.2} zoom={1.0} dark /> },
    { a: st(22), b: st(26), el: (t) => <Cold t={t} /> },
    { a: st(26), b: st(28), el: (t) => <Surface t={t} a={st(26)} /> },
    { a: st(28), b: st(30), el: (t) => <Divers t={t} a={st(28)} /> },
    { a: st(30), b: st(31), el: (t) => <Twist t={t} a={st(30)} /> },
    { a: st(31), b: st(32), el: (t) => <Grab t={t} a={st(31)} /> },
    { a: st(32), b: st(34), el: (t) => <Alive t={t} a={st(32)} /> },
    { a: st(34), b: st(37), el: (t) => <Chamber t={t} a={st(34)} /> },
    { a: st(37), b: END, el: (t) => <Twelve t={t} a={st(37)} /> },
  ];
  if (!diagrams) return L;
  // short diagrams (3-5 s each) laid over the drawings at the "how it happened" moments
  return [...L,
    { a: st(17) + 3.2, b: st(18), el: (t) => <DMap t={t} a={st(17) + 3.2} /> },
    { a: st(18) + 4.6, b: st(19), el: (t) => <DDepth t={t} a={st(18) + 4.6} /> },
    { a: st(20) + 2.0, b: st(20) + 5.2, el: (t) => <DCut t={t} a={st(20) + 2.0} /> },
    { a: st(25), b: st(26), el: (t) => <DTimer t={t} a={st(25)} b={en(25)} /> },
    { a: st(35), b: st(36) + 0.6, el: (t) => <DPressure t={t} a={st(35)} /> },
  ];
};

// ---------------- thumbnail (first frames) ----------------
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: i * 640, top: 0, width: 640, height: 1080, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -640, top: 0, width: 1920, height: 1080, transform: "scale(1)" }}>
        {i === 0 ? <Fall t={1.2} /> : i === 1 ? <Pocket t={0} a={0} zoom={1.35} /> : <Raft t={0.6} a={0} />}</div>
      <div style={{ position: "absolute", top: 26, width: 640, textAlign: "center", fontFamily: ANTON, fontSize: 118, color: i === 1 ? "#ffffff" : INK,
        WebkitTextStroke: i === 1 ? `12px ${INK}` : undefined, paintOrder: "stroke fill" }}>{["10,000 FT", "60 HOURS", "133 DAYS"][i]}</div>
    </div>)}
    {[640, 1280].map((x) => <div key={x} style={{ position: "absolute", left: x - 5, top: 0, width: 10, height: 1080, background: INK }} />)}
  </AbsoluteFill>
);

const Film: React.FC<{ diagrams: boolean }> = ({ diagrams }) => {
  const f = useCurrentFrame(); const t = f / FPS - T0;
  if (f < 2) return <Thumb />;
  const list = shots(diagrams); const top = [...list].reverse().find((s) => t >= s.a && t < s.b) ?? list[list.length - 1];
  const fade = ramp(t, END - 0.6, END);
  return <AbsoluteFill style={{ background: PAPER }}>
    {top.el(t)}
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Sequence from={Math.round(T0 * FPS)}><Audio src={staticFile("voice.wav")} /></Sequence>
  </AbsoluteFill>;
};
export const SampleB: React.FC = () => <Film diagrams={false} />;
export const SampleBD: React.FC = () => <Film diagrams />;
export const SAMPLE_END = END;
export { st, en };
void interpolate;
