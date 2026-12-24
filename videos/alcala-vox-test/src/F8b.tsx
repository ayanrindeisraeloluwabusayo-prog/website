// The 8-minute video, part B: chapters 4 to 9 and the close.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { Bars, BlueGrade, Board, CREAM, Card, Clip, GOLD, INK, NARROW, Polaroid, RED, RedString, SANS, SERIF, Silhouette, Small, TYPE, Typed, Vig, W, cam, on, pop, ramp, words } from "./Mix";
import { Box, Fig, P, Pin } from "./Styles";
import { Kid, OnAir, Vid, isoCam } from "./T2";
import { at, kw } from "./F8cue";
import { Big, Court, Line, NameCard, Stamp } from "./F8a";

const Dark: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#08070B" }) => <AbsoluteFill style={{ background: bg }}>{children}<Vig o={0.6} /></AbsoluteFill>;
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center", ...style }}>{children}</AbsoluteFill>;
const NAVY = "radial-gradient(ellipse at 50% 40%, #142050, #05081C 80%)";

// ================= CHAPTER 4: the photographer =================
// "Back in Los Angeles, a registered sex offender got a job as a typesetter at the Los Angeles Times. Nobody checked."
export const C4a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const rso = at("registered sex offender", a), job = at("typesetter", a), nob = at("nobody checked", a);
  const [x, y, z] = cam(t, [[a, 1150, 650, 0.82], [nob - 0.3, 1150, 650, 0.86], [nob + 0.2, 1150, 700, 0.92], [b, 1150, 700, 0.95]]);
  return (
    <AbsoluteFill>
      <Board w={2300} h={1400} x={x} y={y} z={z}>
        <div style={{ position: "absolute", left: 300, top: 260, width: 900, background: "#FBF8EF", padding: 44, transform: `rotate(-1.5deg) scale(${pop(t, a, 0.4)})`, boxShadow: "10px 18px 34px rgba(0,0,0,0.5)" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 44, color: INK, borderBottom: "3px solid #16130F", paddingBottom: 10 }}>EMPLOYEE RECORD · LOS ANGELES</div>
          <div style={{ fontFamily: TYPE, fontSize: 42, color: INK, marginTop: 26, lineHeight: "60px" }}>NAME: R. ALCALA<br /><Typed t={t} a={job} text={"JOB: TYPESETTER, NEWSPAPER"} cps={26} /><br />
            BACKGROUND CHECK: <span style={{ display: "inline-block", width: 44, height: 44, border: "4px solid #16130F", verticalAlign: "middle", background: t > nob ? "rgba(198,43,30,0.18)" : "transparent" }} /></div>
        </div>
        <div style={{ position: "absolute", left: 1280, top: 300 }}><Stamp t={t} a={rso} text="REGISTERED SEX OFFENDER" size={60} rot={4} /></div>
        {t > nob && <div style={{ position: "absolute", left: 760, top: 840, fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: CREAM, textShadow: "0 10px 40px rgba(0,0,0,0.7)", transform: `scale(${pop(t, nob)})` }}>Nobody checked.</div>}
        <Pin x={750} y={275} />
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
// "In his spare time, he walked up to young women with his camera and told them he was a fashion photographer."
export const C4b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const ph = at("fashion photographer", a);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [a, b], [1.0, 1.15])} side={0.85}><Clip src="media/camera.mp4" from={2} /></BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 200 }}>
        <Small style={{ color: GOLD, opacity: ramp(t, a, a + 0.3) }}>In his spare time</Small>
        <Line t={t} text="he walked up to young women with his camera" after={a} style={{ fontFamily: SERIF, fontSize: 60, color: "#fff", marginTop: 16, maxWidth: 1300 }} />
        <Line t={t} text="and told them he was a" after={a} style={{ fontFamily: SANS, fontSize: 56, color: "#C9D6FF", marginTop: 26 }} />
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: GOLD, lineHeight: 1 }}>{words(t, [["fashion", ph], ["photographer.", ph + 0.35]])}</div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
// "Between November 1977 and June 1978, three women were killed around Los Angeles: Jill Barcomb, Georgia Wixted, and Charlotte Lamb."
export const C4c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const g = at("Georgia", a), c = at("Charlotte", a), j = g - 0.9;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <div style={{ position: "absolute", left: 140, top: 110 }}>
        <div style={{ fontFamily: NARROW, fontSize: 120, color: GOLD, lineHeight: 1, opacity: ramp(t, a, a + 0.4) }}>Nov 1977 <span style={{ color: "#5D6AA8" }}>→</span> June 1978</div>
        <Line t={t} text="three women were killed around Los Angeles" after={a} style={{ fontFamily: SANS, fontSize: 48, color: "#C9D6FF", marginTop: 20 }} />
      </div>
      <NameCard t={t} a={j} name="Jill Barcomb" sub="Hollywood Hills · November 1977" x={140} y={520} w={560} />
      <NameCard t={t} a={g} name="Georgia Wixted" sub="Malibu · December 1977" x={720} y={520} w={560} />
      <NameCard t={t} a={c} name="Charlotte Lamb" sub="El Segundo · June 1978" x={1300} y={520} w={560} />
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
// "That's five. Three months later, he walked into a television studio."
export const C4d: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const three = at("three months later", a), tv = at("television studio", a);
  const studio = ramp(t, tv - 0.2, tv + 0.4);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      {studio > 0 && <AbsoluteFill style={{ opacity: studio }}><Vid name="t2wide" from={0.5} /></AbsoluteFill>}
      <Center style={{ opacity: 1 - studio }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
          <div style={{ fontFamily: SANS, fontSize: 60, color: "#fff", opacity: ramp(t, a, a + 0.2) }}>That's</div>
          <Big t={t} a={a + 0.25}><div style={{ fontFamily: NARROW, fontSize: 480, color: GOLD, lineHeight: 0.9 }}>5</div></Big>
        </div>
      </Center>
      {t > three - 0.1 && <div style={{ position: "absolute", left: 150, bottom: 170, fontFamily: SERIF, fontSize: 64, color: CREAM, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>
        <Small style={{ color: GOLD, opacity: ramp(t, three, three + 0.3) }}>Three months later</Small>{words(t, kw("he walked into a television studio.", three))}</div>}
      {studio > 0 && <Bars />}
      <Vig o={0.4} />
    </AbsoluteFill>
  );
};

// ================= CHAPTER 5: Bachelor Number One =================
// "On The Dating Game, the bachelorette was Cheryl Bradshaw. She picked Bachelor Number One."
export const C5a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const ch = at("Cheryl Bradshaw", a), pk = at("she picked", a);
  return (
    <AbsoluteFill>
      <Vid name="t2push" from={0} />
      <OnAir t={t} a={a} />
      <div style={{ position: "absolute", left: 150, bottom: 170, overflow: "hidden" }}>
        <div style={{ transform: `translateX(${(1 - ramp(t, ch - 0.2, ch + 0.2)) * -110}%)`, background: CREAM, padding: "14px 26px", display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: RED, letterSpacing: "0.08em" }}>THE BACHELORETTE</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: INK }}>Cheryl Bradshaw</div>
        </div>
      </div>
      {t > pk && <div style={{ position: "absolute", left: 150, top: 200, fontFamily: NARROW, fontSize: 120, color: GOLD, opacity: ramp(t, pk, pk + 0.3) }}>She picked No. 1</div>}
      <Bars /><Vig o={0.45} />
    </AbsoluteFill>
  );
};
// "And then the cameras stopped. And off camera, Cheryl did something that may have saved her life."
export const C5b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Vid name="t2lightsoff" from={0.2} />
    <div style={{ position: "absolute", left: 150, top: 220 }}>
      <Small style={{ color: "#E7C9A9", opacity: ramp(t, at("off camera", a), at("off camera", a) + 0.3) }}>Off camera</Small>
      <Line t={t} text="that may have saved her life." after={a} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 100, color: CREAM, marginTop: 14 }} />
    </div>
    <Bars /><Vig o={0.45} />
  </AbsoluteFill>
);
// "She said no. Something about him felt off. Reports say she found him creepy. No evidence. Just a feeling, and she listened to it."
export const C5c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const no = at("no", a), off = at("felt off", a), cr = at("creepy", a), ev = at("no evidence", a), fe = at("just a feeling", a);
  return (
    <Dark>
      {t < off - 0.3 ? (
        <Center><div style={{ fontFamily: SANS, fontSize: 56, color: "#fff", opacity: ramp(t, a, a + 0.2) }}>She said</div><Big t={t} a={no}><div style={{ fontFamily: NARROW, fontSize: 520, color: RED, lineHeight: 0.85 }}>no.</div></Big></Center>
      ) : (
        <div style={{ position: "absolute", left: 160, top: 220 }}>
          <div style={{ fontFamily: SERIF, fontSize: 64, color: "#fff", opacity: ramp(t, off - 0.2, off + 0.1) }}>Something about him felt <span style={{ color: RED, fontStyle: "italic" }}>off.</span></div>
          <div style={{ fontFamily: SERIF, fontSize: 64, color: "#C9D6FF", marginTop: 20, opacity: ramp(t, cr - 0.3, cr) }}>She found him <span style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 90, color: CREAM }}>creepy.</span></div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", color: "#8C93B8", marginTop: 70, opacity: ramp(t, ev, ev + 0.3) }}>NO EVIDENCE.</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 180, color: GOLD, lineHeight: 1, marginTop: 10, opacity: ramp(t, fe, fe + 0.4) }}>Just a feeling.</div>
        </div>
      )}
    </Dark>
  );
};
// "In 2024, that one decision became the Netflix film Woman of the Hour."
export const C5d: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const w = at("woman of the hour", a), p = ramp(t, a, a + 0.5);
  return (
    <Dark bg="#0A0A0C">
      <Center>
        <div style={{ position: "relative", width: 1100, height: 560, background: "#141418", border: "3px solid #2A2A30", transform: `scale(${0.94 + 0.06 * p})`, opacity: p, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          {[0, 1].map((r) => <div key={r} style={{ position: "absolute", left: 0, [r ? "bottom" : "top"]: 16, width: "100%", display: "flex", justifyContent: "space-around" }}>{Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ width: 34, height: 22, borderRadius: 4, background: "#2E2E36" }} />)}</div>)}
          <Small style={{ color: GOLD }}>{t > a + 0.1 ? "2024 · a feature film" : ""}</Small>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 150, color: "#fff", marginTop: 20, opacity: ramp(t, w, w + 0.4) }}>Woman of the Hour</div>
          <div style={{ fontFamily: SANS, fontSize: 30, color: "#9AA3C8", marginTop: 16, opacity: ramp(t, w + 0.4, w + 0.8) }}>her story, on screen</div>
        </div>
      </Center>
    </Dark>
  );
};
// "Think about it. A wanted poster. Prison, twice. Five women dead. And his face was beamed into homes all over America, and nothing happened. Because nobody was looking."
export const C5e: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const items: [string, string][] = [["A wanted poster.", "a wanted poster"], ["Prison, twice.", "prison twice"], ["Five women dead.", "five women dead"]];
  const beam = at("beamed into homes", a), look = at("nobody was looking", a);
  const tv = ramp(t, beam - 0.4, beam + 0.2);
  return (
    <Dark bg="#07060A">
      {tv < 1 && <div style={{ position: "absolute", left: 160, top: 220, opacity: 1 - tv }}>
        {items.map(([s, k], i) => { const q = at(k, a), p = ramp(t, q, q + 0.25); return <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, marginBottom: 26 }}>
          <div style={{ width: 54, height: 54, border: `5px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GOLD }}>✓</div>
          <div style={{ fontFamily: SERIF, fontSize: 84, color: CREAM }}>{s}</div></div>; })}
      </div>}
      {tv > 0 && (
        <AbsoluteFill style={{ opacity: tv }}>
          <div style={{ position: "absolute", left: 560, top: 150, width: 800, height: 600, borderRadius: 40, background: "linear-gradient(160deg,#4A3020,#241509)", boxShadow: "0 0 160px rgba(120,150,255,0.35)" }}>
            <div style={{ position: "absolute", left: 40, top: 40, width: 560, height: 420, borderRadius: 50, overflow: "hidden", background: "#0B0C10" }}><Vid name="t2push" from={2} rate={0.8} />
              <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 5px)" }} /></div>
            {[120, 240].map((y) => <div key={y} style={{ position: "absolute", left: 650, top: y, width: 90, height: 90, borderRadius: 45, background: "#1C1008", boxShadow: "inset 0 0 0 8px #6E5033" }} />)}
          </div>
          <Line t={t} text="and nothing happened." after={beam} style={{ position: "absolute", left: 0, top: 800, width: 1920, textAlign: "center", fontFamily: SERIF, fontSize: 60, color: "#C9D6FF" }} />
          {t > look - 0.2 && <div style={{ position: "absolute", left: 0, top: 880, width: 1920, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 120, color: GOLD, opacity: ramp(t, look - 0.2, look + 0.2) }}>Nobody was looking.</div>}
        </AbsoluteFill>
      )}
    </Dark>
  );
};
export const C5f: React.FC<{ t: number; a: number; b: number }> = ({ t, a }) => (
  <Dark><Center><Line t={t} text="And he wasn't finished." after={a - 0.2} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 150, color: CREAM }} /></Center></Dark>
);

// ================= CHAPTER 6: the girl with the borrowed bike =================
// "June 1979. In Burbank, Jill Parenteau was killed in her apartment. Her killer climbed in through a window, cut himself, and left his blood behind."
export const C6a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const win = at("through a window", a), bl = at("his blood", a);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0A1030,#05081C)" }}>
      <div style={{ position: "absolute", left: 1180, top: 180, width: 520, height: 640, border: "14px solid #2A3050", background: `linear-gradient(180deg, rgba(160,180,255,${0.12 + 0.1 * ramp(t, win, win + 0.6)}), rgba(40,50,90,0.2))` }}>
        <div style={{ position: "absolute", left: 246, top: 0, width: 14, height: "100%", background: "#2A3050" }} /><div style={{ position: "absolute", left: 0, top: 300, width: "100%", height: 14, background: "#2A3050" }} />
        <div style={{ position: "absolute", right: 30, top: 40, width: 70, height: 70, borderRadius: 35, background: "#DDE4FF", boxShadow: "0 0 60px rgba(220,228,255,0.6)" }} />
      </div>
      <NameCard t={t} a={at("Parenteau", a) - 0.5} name="Jill Parenteau" sub="Burbank · June 1979 · 21" x={160} y={300} w={900} />
      {t > bl && (
        <div style={{ position: "absolute", left: 160, top: 640, display: "flex", alignItems: "center", gap: 24, background: "#F4EEDF", padding: "16px 28px", transform: `rotate(-2deg) scale(${pop(t, bl)})`, boxShadow: "8px 14px 26px rgba(0,0,0,0.5)" }}>
          <svg width={40} height={56} viewBox="-20 -30 40 56"><path d="M0,-28 C10,-10 18,2 18,10 A18,18 0 0 1 -18,10 C-18,2 -10,-10 0,-28 Z" fill={RED} /></svg>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 38, color: INK }}>EVIDENCE: HIS BLOOD</div>
        </div>
      )}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
// the beach miniature: "Six days later, in Huntington Beach, a man with a camera asked twelve-year-old Robin Samsoe and her friend… That afternoon, Robin borrowed a friend's bike…"
export const C6b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const man = at("a man with a camera", a), robin = at("Robin", a), bike = at("borrowed a friend's bike", a), ballet = at("ballet class", a);
  const mx = interpolate(t, [man - 0.3, man + 1.6], [6, 1.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bx = interpolate(t, [bike, b], [-0.5, -8.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [fx, fy, z] = cam(t, [[a, 960, 520, 2.0], [man, 1000, 570, 2.1], [bike - 0.3, 990, 570, 2.1], [bike + 1.2, 620, 650, 1.7], [b, 360, 520, 1.6]]);
  const kidS = P(-0.5, 0.6, 0.6);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#FBD9A8,#F1B884 60%,#E3A070)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={isoCam(fx, fy, z)}>
          <Box x={-12} y={-6} w={24} d={5} h={0.05} c={["#4E8EB8", "#3A6E96", "#447EA8"]} />
          {[0, 1, 2, 3].map((i) => { const a1 = P(-12, -1 - 0.4 * Math.sin(t * 1.5 + i), 0.08), b1 = P(12, -1 - 0.4 * Math.sin(t * 1.5 + i), 0.08); return <line key={i} x1={a1[0]} y1={a1[1] - i * 8} x2={b1[0]} y2={b1[1] - i * 8} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={3} />; })}
          <Box x={-12} y={-1} w={24} d={6} h={0.12} c={["#EED7A8", "#C8AE7E", "#DCC294"]} />
          <Box x={-12} y={5} w={24} d={1.6} h={0.2} c={["#C9B898", "#9E8E72", "#B0A082"]} />
          <Box x={3} y={-6} z={0.6} w={1.0} d={5.0} h={0.2} c={["#8A6440", "#5C4028", "#6E5032"]} />
          {[[3.1, -5.8], [3.1, -3.6], [3.1, -1.4], [3.9, -5.8], [3.9, -3.6], [3.9, -1.4]].map(([x, y], i) => { const [p1, q1] = P(x, y, 0), [p2, q2] = P(x, y, 0.6); return <line key={i} x1={p1} y1={q1} x2={p2} y2={q2} stroke="#4A3420" strokeWidth={5} />; })}
          {t < bike && <><Kid x={-0.5} y={0.6} walk={0} /><Kid x={0.3} y={1.0} walk={0} /></>}
          {t >= bike && <Kid x={0.3} y={1.0} walk={0} />}
          {t >= bike && (() => { const [px, py] = P(bx, 5.6, 0.2); return <g><circle cx={px - 16} cy={py} r={12} fill="none" stroke="#2A241E" strokeWidth={4} /><circle cx={px + 16} cy={py} r={12} fill="none" stroke="#2A241E" strokeWidth={4} /><path d={`M${px - 16},${py} L${px},${py - 14} L${px + 16},${py} M${px},${py - 14} L${px - 2},${py - 34}`} stroke={RED} strokeWidth={4} fill="none" /><circle cx={px - 2} cy={py - 44} r={8} fill="#E8D9B8" /></g>; })()}
          {t > man - 0.3 && <g opacity={t < bike ? 1 : 1 - ramp(t, bike, bike + 0.5)}><Fig x={mx} y={0.8} z={0.12} c="#0E0F1A" />{(() => { const [px, py] = P(mx, 0.8, 1.0); return <rect x={px - 18} y={py - 22} width={20} height={14} fill="#444" />; })()}</g>}
        </g>
        {on(t, robin, bike) && (() => { const sx = 960 + (kidS[0] - fx) * z, sy = 540 + (kidS[1] - fy) * z; return <g opacity={ramp(t, robin, robin + 0.3)}><line x1={sx + 10} y1={sy - 50} x2={sx + 230} y2={sy - 200} stroke="#2A241E" strokeWidth={2} /><text x={sx + 240} y={sy - 208} textAnchor="start" fontFamily={SANS} fontWeight={800} fontSize={27} letterSpacing="2" fill={INK}>ROBIN SAMSOE, 12</text></g>; })()}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 80 }}>
        <Small style={{ color: "#6E3A1E" }}>Huntington Beach · June 1979</Small>
        <div style={{ fontFamily: SERIF, fontSize: 60, color: INK, marginTop: 12, height: 80 }}>
          {t < bike - 0.3 ? words(t, kw("a man with a camera", a)) : words(t, kw("Robin borrowed a friend's bike", a))}
        </div>
        {t > ballet && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 90, color: RED, opacity: ramp(t, ballet, ballet + 0.3) }}>to get to her ballet class.</div>}
      </div>
      <Vig o={0.3} />
    </AbsoluteFill>
  );
};
export const C6c: React.FC<{ t: number; a: number; b: number }> = ({ t, a }) => (
  <Dark bg="#06070E">
    <Center>
      <Line t={t} text="She never got there." after={a - 0.2} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 170, color: CREAM }} />
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", color: "#8C93B8", marginTop: 30, opacity: ramp(t, a + 1.0, a + 1.6) }}>ROBIN SAMSOE · 12</div>
    </Center>
  </Dark>
);
// "A police sketch went out, and someone recognised it: Alcala's own parole officer. In a storage locker in Seattle… hundreds of photographs, and a pair of gold ball earrings. Robin's mother said they were her daughter's."
export const C6d: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const po = at("parole officer", a), lock = at("storage locker", a), ph = at("hundreds of photographs", a), ear = at("gold ball earrings", a), mom = at("Robin's mother", a);
  const [x, y, z] = cam(t, [[a, 700, 700, 0.95], [po + 0.6, 700, 700, 0.95], [lock, 1700, 700, 0.85], [ear - 0.2, 1800, 700, 0.9], [ear + 0.4, 2400, 900, 1.05], [b, 2420, 900, 1.08]]);
  const draw = ramp(t, a + 0.2, a + 2.2);
  return (
    <AbsoluteFill>
      <Board w={3000} h={1500} x={x} y={y} z={z}>
        <div style={{ position: "absolute", left: 320, top: 260, width: 560, height: 700, background: "#F4F1EA", transform: "rotate(-2deg)", boxShadow: "10px 18px 34px rgba(0,0,0,0.5)", padding: 24 }}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: INK }}>POLICE SKETCH · 1979</div>
          <svg width={500} height={560} viewBox="0 0 500 560" style={{ marginTop: 10 }}>
            <path d="M250,60 C150,60 120,140 125,230 C130,330 180,400 250,410 C320,400 370,330 375,230 C380,140 350,60 250,60 Z M150,130 C170,60 330,50 360,140 C330,110 200,100 150,130 Z M180,230 L220,228 M280,228 L320,230 M250,250 L240,320 L260,322 M210,360 C240,372 270,372 295,360 M250,410 L250,470 M150,560 C160,480 210,460 250,470 C290,460 340,480 350,560"
              fill="none" stroke="#3A3530" strokeWidth={4} strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - draw)} />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 620, top: 960 }}><Stamp t={t} a={po} text="HIS OWN PAROLE OFFICER" size={52} rot={-4} /></div>
        <Card x={1300} y={300} w={720} rot={1.5} t={t} a={lock} bg="#F4EEDF"><div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: INK, lineHeight: "58px" }}>STORAGE LOCKER<br /><Typed t={t} a={lock + 0.4} text={"SEATTLE"} cps={14} /></div></Card>
        {Array.from({ length: 16 }).map((_, i) => { const s = ph + i * 0.06; const p = ramp(t, s, s + 0.4); return p > 0 && (
          <div key={i} style={{ position: "absolute", left: 1250 + (i % 8) * 110, top: 620 + Math.floor(i / 8) * 150 + (1 - p) * -200, width: 100, height: 120, background: "#F4F1EA", padding: "8px 8px 22px", boxSizing: "border-box", transform: `rotate(${((i * 37) % 30) - 15}deg)`, opacity: p, boxShadow: "4px 8px 14px rgba(0,0,0,0.4)" }}>
            <div style={{ width: "100%", height: "100%", background: `linear-gradient(180deg, hsl(${(i * 47) % 360},18%,48%), #2A2420)`, filter: "blur(2px)" }} /></div>); })}
        {t > ear - 0.3 && (
          <div style={{ position: "absolute", left: 2150, top: 560, width: 520, height: 600, background: "rgba(255,255,255,0.35)", border: "3px solid rgba(255,255,255,0.7)", transform: `rotate(-3deg) scale(${pop(t, ear - 0.3)})`, boxShadow: "10px 18px 34px rgba(0,0,0,0.35)" }}>
            <div style={{ background: RED, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, padding: "8px 16px", letterSpacing: "0.1em" }}>EVIDENCE</div>
            <svg width={520} height={400} viewBox="0 0 520 400"><circle cx={190} cy={200} r={46} fill="none" stroke={GOLD} strokeWidth={14} /><circle cx={330} cy={200} r={46} fill="none" stroke={GOLD} strokeWidth={14} /><circle cx={176} cy={186} r={8} fill="#FFF3B0" /><circle cx={316} cy={186} r={8} fill="#FFF3B0" /></svg>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 32, color: INK, padding: "0 20px" }}>GOLD BALL EARRINGS</div>
          </div>
        )}
        {t > mom && <div style={{ position: "absolute", left: 2050, top: 1200, width: 760, fontFamily: NARROW, fontStyle: "italic", fontSize: 72, color: CREAM, textShadow: "0 6px 20px rgba(0,0,0,0.7)", opacity: ramp(t, mom, mom + 0.4) }}>Robin's mother: they were her daughter's.</div>}
        <Pin x={600} y={275} /><Pin x={1660} y={312} c="#2A57C9" />
        <svg width={3000} height={1500} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><RedString t={t} a={lock} from={[600, 275]} to={[1660, 312]} sag={90} /></svg>
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
export const C6e: React.FC<{ t: number; a: number; b: number }> = ({ t, a }) => (
  <Dark><Center><Stamp t={t} a={at("arrested for murder", a)} text="ARRESTED FOR MURDER" size={110} color="#E0503E" style={{ mixBlendMode: "normal" }} />
    <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 50, color: CREAM, marginTop: 40, opacity: ramp(t, a, a + 0.3) }}>JULY 1979</div></Center></Dark>
);

// ================= CHAPTER 7: three trials =================
export const C7a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const rows: [string, string, string, boolean][] = [["1980", "GUILTY · DEATH", "in 1980", false], ["1984", "THROWN OUT", "in 1984", true], ["1986", "GUILTY AGAIN", "in 1986", false], ["2003", "THROWN OUT", "in 2003", true]];
  const ag = at("thrown out again", a);
  return (
    <Dark bg="#0C0B12">
      <div style={{ position: "absolute", left: 160, top: 130 }}>
        {rows.map(([y, l, k, bad], i) => { const s = at(k, a) - 0.1, p = ramp(t, s, s + 0.3); return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 50, opacity: p * (t > ag ? 0.45 : 1), transform: `translateX(${(1 - p) * -40}px)`, marginBottom: 26 }}>
            <div style={{ width: 200, fontFamily: TYPE, fontWeight: 700, fontSize: 64, color: "#9AA3C8" }}>{y}</div>
            <div style={{ position: "relative", fontFamily: NARROW, fontSize: 120, color: bad ? "#FF8A75" : CREAM, lineHeight: 1 }}>{l}</div>
          </div>); })}
      </div>
      {t > ag && <div style={{ position: "absolute", right: 160, bottom: 140, fontFamily: NARROW, fontStyle: "italic", fontSize: 180, color: RED, transform: `scale(${pop(t, ag)})`, transformOrigin: "100% 100%" }}>Again.</div>}
    </Dark>
  );
};
export const C7b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const rules = at("those rules exist", a), even = at("even him", a);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [a, b], [1.1, 1.2])} blur={6} side={0.85}><Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 200 }}>
        <div style={{ fontFamily: SERIF, fontSize: 56, color: "#C9D6FF", opacity: ramp(t, a, a + 0.3) * (1 - ramp(t, rules - 0.3, rules)) }}>"Guilty", twice. Twice taken away.</div>
        {t > rules - 0.3 && <Line t={t} text="those rules exist to protect the innocent," after={rules - 0.1} style={{ fontFamily: SANS, fontSize: 58, color: "#fff", marginTop: -66 }} />}
        {t > rules + 1 && <Line t={t} text="so they apply to everyone." after={rules} style={{ fontFamily: SANS, fontSize: 58, color: "#C9D6FF", marginTop: 10 }} />}
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 220, color: GOLD, lineHeight: 1, marginTop: 20, opacity: ramp(t, even, even + 0.3) }}>Even him.</div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
export const C7c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const dna = at("DNA linked", a);
  const names: [string, string, number][] = [["Jill Barcomb", "Jill", 0], ["Georgia Wixted", "Georgia", 1], ["Charlotte Lamb", "Charlotte", 2], ["Jill Parenteau", "and Jill", 3]];
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {Array.from({ length: 40 }).map((_, i) => { const x = 160 + i * 41, ph = t * 2.4 + i * 0.45; const y1 = 260 + Math.sin(ph) * 70, y2 = 260 - Math.sin(ph) * 70; const vis = ramp(t, a + i * 0.02, a + i * 0.02 + 0.3);
          return <g key={i} opacity={vis}><line x1={x} y1={y1} x2={x} y2={y2} stroke="#6E86D8" strokeWidth={3} opacity={0.5} /><circle cx={x} cy={y1} r={9} fill={GOLD} /><circle cx={x} cy={y2} r={9} fill="#9DB4FF" /></g>; })}
        {names.map(([, , i]) => { const s = i === 3 ? at("and Jill", dna) : at(names[i][1], dna); const p = ramp(t, s, s + 0.4); return p > 0 && <line key={i} x1={160 + i * 440 + 200} y1={700} x2={960} y2={420} stroke={RED} strokeWidth={4} strokeDasharray={600} strokeDashoffset={600 * (1 - p)} />; })}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 60, width: 1920, textAlign: "center" }}><Line t={t} text="science caught up." after={a} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 90, color: CREAM }} /></div>
      <div style={{ position: "absolute", left: 760, top: 380, width: 400, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: "0.2em", color: "#fff", background: RED, padding: "10px 0", opacity: ramp(t, dna, dna + 0.3) }}>DNA MATCH</div>
      {names.map(([n, k, i]) => { const s = i === 3 ? at("and Jill", dna) : at(k, dna), p = ramp(t, s, s + 0.4); return <div key={i} style={{ position: "absolute", left: 160 + i * 440, top: 700, width: 400, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 20}px)`, fontFamily: NARROW, fontSize: 64, color: CREAM }}>{n}</div>; })}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
export const C7d: React.FC<{ t: number; a: number; b: number }> = ({ t, a }) => {
  const five = at("about five", a);
  return (
    <Dark><Center>
      <Line t={t} text="the third trial wasn't about one girl anymore." after={a - 0.2} style={{ fontFamily: SERIF, fontSize: 58, color: "#C9D6FF" }} />
      <div style={{ fontFamily: NARROW, fontSize: 260, color: GOLD, lineHeight: 1, marginTop: 20, transform: `scale(${pop(t, five + 0.3)})`, opacity: t > five + 0.3 ? 1 : 0 }}>It was about five.</div>
    </Center></Dark>
  );
};

// ================= CHAPTER 8: Mr. Alcala, meet Mr. Alcala =================
export const C8a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const law = at("his own lawyer", a), clip = at("dating game clip", a), stand = at("on the stand", a), asks = at("asks the questions", a), ans = at("answers them as himself", a), qa0 = at("question answer", a);
  const qa = [asks, ans, qa0, qa0 + 0.5, qa0 + 1.0, qa0 + 1.5, qa0 + 2.0, qa0 + 2.5].filter((x) => x < b - 0.3);
  return (
    <Court t={t} a={a} qa={qa} standUp={law} tv={clip} cams={[[a, 1000, 520, 0.88], [law, 1100, 500, 1.05], [clip, 900, 470, 1.25], [stand - 0.2, 900, 470, 1.25], [stand + 0.4, 1180, 470, 1.4], [b, 1190, 470, 1.5]]}
      label={<>
        <div style={{ position: "absolute", left: 90, top: 90 }}>
          <Small style={{ color: "#D8B98A" }}>Santa Ana, California</Small>
          <div style={{ fontFamily: NARROW, fontSize: 170, color: GOLD, lineHeight: 1 }}>2010</div>
        </div>
        {on(t, law, stand) && <div style={{ position: "absolute", right: 110, top: 120, textAlign: "right", opacity: ramp(t, law, law + 0.3) }}><Small style={{ color: CREAM }}>The defendant, age 66</Small><Small style={{ color: "#FF6A55", marginTop: 8 }}>…and his own lawyer</Small></div>}
        {on(t, clip, stand) && <div style={{ position: "absolute", left: 90, top: 880, fontFamily: SERIF, fontSize: 56, color: CREAM, opacity: ramp(t, clip, clip + 0.3) }}>He plays the jury his <span style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 80 }}>Dating Game</span> clip.</div>}
        {t > asks && <div style={{ position: "absolute", left: 90, top: 860, fontFamily: TYPE, fontSize: 64, color: CREAM, opacity: ramp(t, asks, asks + 0.3) }}><Typed t={t} a={asks + 0.4} text={"\u201CMr. Alcala\u2026\u201D"} cps={14} /></div>}
      </>} />
  );
};
export const C8b: React.FC<{ t: number; a: number; b: number }> = ({ t, a }) => {
  const g = at("guilty of all five", a);
  return (
    <Dark><Center>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 48, color: "#9AA3C8", opacity: ramp(t, a, a + 0.3) }}>FEBRUARY 25, 2010</div>
      <div style={{ marginTop: 30 }}><Stamp t={t} a={g} text="GUILTY" size={170} color="#E0503E" style={{ mixBlendMode: "normal" }} /></div>
      <div style={{ display: "flex", gap: 30, marginTop: 50 }}>{Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ width: 22, height: 120, background: CREAM, transform: `scaleY(${ramp(t, g + 0.5 + i * 0.12, g + 0.7 + i * 0.12)})` }} />)}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "0.3em", color: CREAM, marginTop: 24, opacity: ramp(t, g + 1.1, g + 1.4) }}>ALL FIVE MURDERS</div>
    </Center></Dark>
  );
};
export const C8c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const st = at("stood up to speak", a), yrs = at("42 years", a), tali = at("Tali Shapiro", a);
  return (
    <Court t={t} a={a - 2} rise={st} cams={[[a, 1000, 560, 0.95], [st, 1060, 640, 1.25], [b, 1070, 650, 1.35]]}
      label={<>
        {t > yrs && <div style={{ position: "absolute", left: 90, top: 90, opacity: ramp(t, yrs, yrs + 0.3) }}><Small style={{ color: "#D8B98A" }}>At sentencing</Small><div style={{ fontFamily: NARROW, fontSize: 150, color: GOLD, lineHeight: 1 }}>42 years later</div></div>}
        {t > tali && <div style={{ position: "absolute", left: 90, top: 860, fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: CREAM, opacity: ramp(t, tali, tali + 0.3) }}>Tali Shapiro.</div>}
      </>} />
  );
};
export const C8d: React.FC<{ t: number; a: number; b: number }> = ({ t, a }) => {
  const d = at("death", a), th = at("the third time", a);
  return (
    <Dark><Center>
      <Line t={t} text="He was sentenced to" after={a - 0.2} style={{ fontFamily: SANS, fontSize: 58, color: "#fff" }} />
      <Big t={t} a={d}><div style={{ fontFamily: NARROW, fontSize: 300, color: RED, lineHeight: 1 }}>death.</div></Big>
      <div style={{ display: "flex", gap: 34, marginTop: 30 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 24, height: 110, background: i === 2 ? GOLD : CREAM, transform: `scaleY(${ramp(t, th + i * 0.2, th + i * 0.2 + 0.2)})` }} />)}</div>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 70, color: GOLD, marginTop: 16, opacity: ramp(t, th, th + 0.4) }}>for the third time</div>
    </Center></Dark>
  );
};

// ================= CHAPTER 9: the photographs =================
export const C9a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const rel = at("more than 100", a), id = at("21 women", a), alive = at("alive", id);
  const n = Math.round(interpolate(t, [rel, rel + 1.2], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const z = interpolate(t, [a, b], [1.0, 1.08]);
  const hi = (i: number) => (i * 53) % 120 < 21;
  return (
    <AbsoluteFill style={{ background: "#14110E" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        {Array.from({ length: 120 }).map((_, i) => { const s = rel - 0.4 + (i % 40) * 0.03 + Math.floor(i / 40) * 0.15, p = ramp(t, s, s + 0.3); const glow = hi(i) && t > id;
          return <div key={i} style={{ position: "absolute", left: 40 + (i % 15) * 124, top: 40 + Math.floor(i / 15) * 128, width: 108, height: 116, background: "#EDE8DC", padding: "8px 8px 20px", boxSizing: "border-box", opacity: p * (t > id && !glow ? 0.35 : 1), transform: `rotate(${((i * 37) % 10) - 5}deg) scale(${0.9 + 0.1 * p})`, boxShadow: glow ? `0 0 0 5px ${GOLD}, 0 0 30px rgba(243,194,29,0.6)` : "3px 6px 12px rgba(0,0,0,0.5)" }}>
            <div style={{ width: "100%", height: "100%", background: `linear-gradient(180deg, hsl(${(i * 47) % 360},14%,50%), #2A2420)`, filter: "blur(3px)" }} /></div>; })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.7) 20%, rgba(0,0,0,0.2) 70%)" }} />
      <Center>
        {t < id - 0.2 ? <><div style={{ fontFamily: NARROW, fontSize: 280, color: CREAM, lineHeight: 1 }}>{t > rel ? `${n}${n >= 100 ? "+" : ""}` : ""}</div><div style={{ fontFamily: SANS, fontSize: 48, color: "#fff", opacity: ramp(t, rel, rel + 0.3) }}>photos released, March 2010</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 80, color: GOLD, marginTop: 16, opacity: ramp(t, rel + 1.4, rel + 1.8) }}>Do you know her?</div></>
          : <><div style={{ fontFamily: NARROW, fontSize: 280, color: GOLD, lineHeight: 1 }}>21</div><div style={{ fontFamily: SANS, fontSize: 48, color: "#fff" }}>women identified themselves</div>
            <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 140, color: CREAM, opacity: ramp(t, alive, alive + 0.3) }}>Alive.</div></>}
      </Center>
    </AbsoluteFill>
  );
};
export const C9b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const y13 = at("in 2013", a), wy = at("Wyoming charged", a), nev = at("never stood trial", a);
  const [x, y, z] = cam(t, [[a, 1250, 650, 0.76], [b, 1300, 680, 0.82]]);
  return (
    <AbsoluteFill>
      <Board w={2600} h={1300} x={x} y={y} z={z}>
        <Card x={220} y={330} w={840} rot={-1.5} t={t} a={a} bg="#F4EEDF"><div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "56px" }}>2012 · NEW YORK<br /><Typed t={t} a={a + 0.5} text={"PLEADED GUILTY:"} cps={22} /><br /><Typed t={t} a={at("Cornelia", a)} text={"CORNELIA CRILLEY"} cps={22} /><br /><Typed t={t} a={at("Ellen Hover", a)} text={"ELLEN HOVER"} cps={22} /></div></Card>
        <Card x={1300} y={300} w={900} rot={1.5} t={t} a={y13} bg="#F4EEDF"><div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "56px" }}>2013 · A SISTER KNOWS HER<br /><Typed t={t} a={at("Christine", a)} text={"CHRISTINE THORNTON"} cps={22} style={{ background: t > at("Christine", a) + 1 ? GOLD : "transparent" }} /><br /><Typed t={t} a={at("disappeared in 1977", a)} text={"missing since 1977"} cps={22} style={{ fontWeight: 400 }} /></div></Card>
        <div style={{ position: "absolute", left: 1380, top: 820 }}><Stamp t={t} a={wy} text="CHARGED · WYOMING" size={60} rot={-3} /></div>
        <div style={{ position: "absolute", left: 1500, top: 1000 }}><Stamp t={t} a={nev} text="NEVER TRIED" size={70} rot={4} color="#2A2A2A" /></div>
        <Pin x={640} y={345} /><Pin x={1750} y={315} c="#2A57C9" />
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
export const C9c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const died = at("died of natural causes", a), sev = at("seven murders", a), more = at("there were more", a);
  return (
    <Dark bg="#09080C">
      <div style={{ position: "absolute", left: 160, top: 180 }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 50, color: "#9AA3C8", opacity: ramp(t, a, a + 0.3) }}>JULY 24, 2021</div>
        <div style={{ fontFamily: SERIF, fontSize: 70, color: CREAM, marginTop: 20, opacity: ramp(t, died, died + 0.3) }}>Died on death row, at 77. Never executed.</div>
        <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 70, opacity: ramp(t, sev - 0.4, sev) }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: "0.25em", color: "#fff" }}>CONVICTED</div>
          {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ width: 18, height: 100, background: CREAM, transform: `scaleY(${ramp(t, sev + i * 0.08, sev + i * 0.08 + 0.15)})` }} />)}
          <div style={{ fontFamily: NARROW, fontSize: 120, color: GOLD, marginLeft: 10 }}>{t > sev ? "7" : ""}</div>
        </div>
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 110, color: RED, marginTop: 50, opacity: ramp(t, more - 0.6, more) }}>Investigators believe there were more.</div>
      </div>
    </Dark>
  );
};

// ================= CLOSE =================
export const K1: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const three = at("three chairs", a), items: [string, string][] = [["A wanted poster", "a wanted poster didn't"], ["Prison", "prison didn't"], ["National television", "national television didn't"]];
  const list = at("a wanted poster didn't", a);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `brightness(${1 - 0.5 * ramp(t, list - 0.3, list + 0.3)})` }}><Vid name="t2wide" rate={0.5} /></AbsoluteFill>
      {t < list - 0.2 && <div style={{ position: "absolute", left: 150, bottom: 170, fontFamily: NARROW, fontStyle: "italic", fontSize: 110, color: CREAM, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>{words(t, [["Three chairs.", three], ["A wall.", at("a wall", three)], ["Bright lights.", at("bright lights", three)]])}</div>}
      {t > list - 0.2 && <div style={{ position: "absolute", left: 150, top: 260 }}>
        {items.map(([s, k], i) => { const q = at(k, a), p = ramp(t, q, q + 0.25), x = ramp(t, q + 0.6, q + 0.9); return <div key={i} style={{ position: "relative", display: "table", fontFamily: SERIF, fontSize: 90, color: CREAM, opacity: p, marginBottom: 20 }}>{s}
          <div style={{ position: "absolute", left: -10, top: "52%", height: 8, width: `${108 * x}%`, background: RED }} /></div>; })}
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 80, color: GOLD, opacity: ramp(t, list + 0.8, list + 1.2) }}>didn't stop him.</div>
      </div>}
      <Bars /><Vig o={0.45} />
    </AbsoluteFill>
  );
};
export const K2: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const drv = at("a driver who saw", a), wom = at("and a woman who", a), no = at("said no", wom);
  return (
    <AbsoluteFill>
      <Board w={2000} h={1200} x={1000} y={600} z={interpolate(t, [a, b], [0.88, 0.95])}>
        <div style={{ position: "absolute", left: 0, top: 120, width: 2000, textAlign: "center" }}><Line t={t} text="two people did the one thing that mattered." after={a} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 76, color: CREAM, textShadow: "0 6px 20px rgba(0,0,0,0.6)" }} /></div>
        <Polaroid x={300} y={300} w={620} h={660} rot={-2.5} t={t} a={drv} caption="the driver · 1968"><Clip src="media/headlights.mp4" from={2} style={{ filter: "sepia(0.25) contrast(1.1)" }} /></Polaroid>
        <Polaroid x={1080} y={290} w={620} h={660} rot={2} t={t} a={wom} caption="Cheryl · 1978"><Silhouette woman /></Polaroid>
        <Pin x={610} y={315} /><Pin x={1390} y={305} />
        {t > no && <div style={{ position: "absolute", left: 1140, top: 820 }}><Stamp t={t} a={no} text="SAID NO" size={80} rot={-6} /></div>}
      </Board>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(243,194,29,${0.12 * ramp(t, wom, wom + 1)}), rgba(0,0,0,0) 60%)` }} />
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
export const K3: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const dont = at("don't argue", a);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [a, b], [1.0, 1.1])} blur={5} side={0.8}><Vid name="t2wide" from={1} rate={0.6} /></BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 260 }}>
        <Line t={t} text="if someone ever gives you that feeling," after={a} style={{ fontFamily: SANS, fontSize: 58, color: "#fff" }} />
        <Line t={t} text="however charming they are," after={a} style={{ fontFamily: SANS, fontSize: 58, color: "#C9D6FF", marginTop: 10 }} />
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: GOLD, lineHeight: 1, marginTop: 20, opacity: ramp(t, dont, dont + 0.3) }}>don't argue with it.</div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
// end card: the question, typed into a comment box; a big cursor clicks "Comment"
export const K4: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const gut = at("trusted your gut", a), date = at("gone on the date", a), end = date + 0.3;
  const box = pop(t, a + 0.1, 0.5);
  const cx = interpolate(t, [end, end + 0.8], [1700, 1235], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) }), cy = interpolate(t, [end, end + 0.8], [1000, 742], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const click = ramp(t, end + 0.85, end + 0.95) * (1 - ramp(t, end + 0.95, end + 1.1));
  const sent = t > end + 0.95;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #142050, #05081C 80%)" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1.5px, transparent 1.5px)", backgroundSize: "36px 36px" }} />
      <div style={{ position: "absolute", left: 0, top: 120, width: 1920, textAlign: "center" }}><Line t={t} text="tell me in the comments:" after={a - 0.2} style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: "0.2em", color: GOLD, textTransform: "uppercase" }} /></div>
      <div style={{ position: "absolute", left: 460, top: 300, width: 1000, background: "#fff", borderRadius: 24, padding: "40px 46px", boxSizing: "border-box", transform: `scale(${box}) perspective(1400px) rotateX(${8 * (1 - ramp(t, a, a + 0.8))}deg)`, boxShadow: "0 60px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: "linear-gradient(135deg,#F3C21D,#C62B1E)", flexShrink: 0 }} />
          <div style={{ fontFamily: SERIF, fontSize: 50, color: INK, lineHeight: 1.25, minHeight: 190 }}>
            {words(t, kw("in Cheryl's place, would you have", a))}<W t={t} a={gut} style={{ fontFamily: NARROW, fontStyle: "italic", color: RED, fontSize: 64 }}>trusted your gut,</W>{words(t, kw("or gone on the date?", gut))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#fff", background: sent ? "#2E7D4A" : BLUE_BTN, padding: "14px 34px", borderRadius: 40, transform: `scale(${1 - 0.08 * click})` }}>{sent ? "Posted ✓" : "Comment"}</div>
        </div>
      </div>
      {t > end - 0.1 && <svg width={80} height={100} viewBox="0 0 80 100" style={{ position: "absolute", left: cx, top: cy, transform: `scale(${1 - 0.12 * click})`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.5))" }}><path d="M6,4 L6,80 L26,62 L40,94 L54,88 L40,57 L68,57 Z" fill="#fff" stroke="#111" strokeWidth={5} strokeLinejoin="round" /></svg>}
      <AbsoluteFill style={{ background: "#000", opacity: ramp(t, b - 1.0, b) }} />
    </AbsoluteFill>
  );
};
const BLUE_BTN = "#0243F1";
