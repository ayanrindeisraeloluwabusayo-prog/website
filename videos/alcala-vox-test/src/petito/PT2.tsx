// Missed Signs, episode 2 (Gabby Petito): sign two to the end card. Same look as PT.tsx (night stage, real photos in depth,
// 3D map, phones on a lit stage, marker loops, the sign counter), plus a big SaaS-style cursor whose clicks cause the next
// thing, count-up numbers, and a performed end card. Every scene starts on a spoken sentence; pieces land on spoken words.
// Wording on screen is either the narrator's own words or a sourced quote (sources: videos/missed-signs-petito/SCRIPT.md).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CREAM, NARROW, RED, SANS, SERIF, TYPE, clamp, inout, pop, ramp } from "../Mix";
import { A, Bars, Big, Black, Flash, Foot, Glitch, ICONS, Icon, Leak, Loop, P, PINK, Phone, Photo3D, Say, StageBg, Tag, Vig, ph, shakeAt } from "./blocks";
import { CK, Map3D, PL, uAt } from "./Map3D";

// a spoken word inside [a, b), else a fallback share of the scene (never crashes a render on a mis-heard word)
const AF = (w: string, a: number, b: number, frac = 0.3) => {
  try { const x = A(w, a); if (x < b + 0.05) return x; } catch { /* fall back */ }
  return a + (b - a) * frac;
};
const X = (n: string) => PL(n)[0], Z = (n: string) => PL(n)[2];

// ---------- new pieces ----------
// a large cursor that glides between points and clicks (SaaS signature): keys [time, x, y]
const Cursor: React.FC<{ t: number; keys: [number, number, number][]; clicks?: number[]; show?: number; hide?: number }> = ({ t, keys, clicks = [], show = -1e9, hide = 1e9 }) => {
  if (t < show || t > hide) return null;
  let x = keys[0][1], y = keys[0][2];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, x0, y0] = keys[i], [t1, x1, y1] = keys[i + 1];
    if (t >= t0) { const k = inout(clamp((t - t0) / (t1 - t0))); x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k; }
  }
  const c = clicks.find((ck) => t >= ck && t < ck + 0.45);
  const press = c !== undefined && t < c + 0.12 ? 0.86 : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: ramp(t, show, show + 0.25) * (1 - ramp(t, hide - 0.25, hide)) }}>
      {c !== undefined && <div style={{ position: "absolute", left: -40 - 60 * (t - c), top: -40 - 60 * (t - c), width: 80 + 120 * (t - c), height: 80 + 120 * (t - c), borderRadius: "50%", border: `4px solid rgba(246,240,226,${1 - (t - c) / 0.45})` }} />}
      <svg width={64} height={80} viewBox="0 0 32 40" style={{ transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.6))" }}>
        <path d="M2 2 L2 31 L9.5 24 L14.5 36 L19.5 34 L14.5 22.5 L25 22.5 Z" fill="#FFFFFF" stroke="#111" strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
// big "SIGN 0n" slam with the marker loop
const SignSlam: React.FC<{ t: number; a: number; n: string; title: string }> = ({ t, a, n, title }) => {
  const one = a + 0.25;
  return (
    <Glitch t={t} a={one} d={0.2}>
      <StageBg c="rgba(198,43,30,0.3)" />
      <AbsoluteFill style={{ transform: `translateX(${shakeAt(t, one + 0.25)}px)` }}>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 250, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.5em", color: PINK, opacity: ramp(t, one, one + 0.2) }}>SIGN</div>
        {t >= one && <Big style={{ top: 300, fontSize: 480, color: CREAM, transform: `scale(${pop(t, one + 0.1, 0.4)})` }}>{n}</Big>}
        <Loop t={t} a={one + 0.3} cx={960} cy={560} rx={300} ry={230} w={16} />
        <div style={{ position: "absolute", left: 0, width: 1920, top: 860, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: CREAM, opacity: ramp(t, one + 0.5, one + 0.8) }}>{title}</div>
      </AbsoluteFill>
    </Glitch>
  );
};
// a sheet of paper on the stage
const Paper: React.FC<{ t: number; a: number; x: number; y: number; w: number; h: number; rot?: number; children: React.ReactNode }> = ({ t, a, x, y, w, h, rot = -1.5, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#EEE9DD", transform: `rotate(${rot}deg) translateY(${(1 - inout(ramp(t, a, a + 0.6))) * 700}px)`, boxShadow: "0 50px 100px rgba(0,0,0,0.7)", padding: 56, boxSizing: "border-box", color: "#1A1A1A" }}>{children}</div>
);
const Stamp: React.FC<{ t: number; a: number; text: string; x: number; y: number; rot?: number; size?: number }> = ({ t, a, text, x, y, rot = -9, size = 70 }) =>
  t >= a ? <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.7 - 0.7 * ramp(t, a, a + 0.14)})`, opacity: ramp(t, a, a + 0.06), border: `9px solid ${RED}`, color: RED, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "0.04em", padding: "4px 26px", whiteSpace: "nowrap", mixBlendMode: "multiply" }}>{text}</div> : null;
const Quote: React.FC<{ t: number; a: number; text: React.ReactNode; by: string; top?: number; size?: number }> = ({ t, a, text, by, top = 380, size = 76 }) => (
  <div style={{ position: "absolute", left: 200, width: 1520, top, textAlign: "center", opacity: ramp(t, a, a + 0.4), transform: `translateY(${(1 - ramp(t, a, a + 0.5)) * 24}px)` }}>
    <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size, color: CREAM, lineHeight: 1.2 }}>{text}</div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.25em", color: PINK, marginTop: 28 }}>{by}</div>
  </div>
);
// the real Moab police bodycam frame (Moab City Police Department, released Sept 2021, as aired by NBC)
const Bodycam: React.FC<{ t: number; a: number; z0?: number; z1?: number; dur?: number; blur?: number; dim?: number }> = ({ t, a, z0 = 1.05, z1 = 1.35, dur = 8, blur = 0, dim = 0 }) => {
  const k = clamp((t - a) / dur), sh = Math.sin(t * 3.1) * 3 + Math.sin(t * 7.3) * 1.5;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(ph("nbc-bodycam-moab.jpg"))} style={{ width: 1920, height: 1080, objectFit: "cover", transform: `scale(${z0 + (z1 - z0) * k}) translate(${sh}px, ${sh * 0.6}px)`, transformOrigin: "22% 38%", filter: `contrast(1.08) saturate(0.9) blur(${blur}px) brightness(${1 - dim})` }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 2px, rgba(0,0,0,0) 2px 4px)" }} />
    </AbsoluteFill>
  );
};
const RecTag: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <div style={{ position: "absolute", left: 70, bottom: 70, opacity: ramp(t, a, a + 0.3), display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.16em", color: CREAM, background: "rgba(8,10,14,0.7)", padding: "10px 18px" }}>
    <div style={{ width: 20, height: 20, borderRadius: 10, background: Math.floor(t * 2) % 2 ? "#FF2A2A" : "rgba(255,42,42,0.3)" }} />MOAB POLICE BODYCAM · AUG 12, 2021
  </div>
);
// a phone message thread on the mother's phone
const Thread: React.FC<{ t: number; msgs: { a: number; text: React.ReactNode; date: string }[] }> = ({ t, msgs }) => (
  <AbsoluteFill style={{ background: "#0F1217" }}>
    <div style={{ position: "absolute", top: 66, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, overflow: "hidden", margin: "0 auto" }}><Img src={staticFile(ph("ig-6.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: CREAM, marginTop: 8 }}>Gabby</div>
    </div>
    {msgs.map((m, i) => t >= m.a ? (
      <div key={i} style={{ position: "absolute", left: 28, top: 240 + i * 250, width: 340 }}>
        <div style={{ fontFamily: SANS, fontSize: 17, color: "rgba(246,240,226,0.5)", textAlign: "center", marginBottom: 10 }}>{m.date}</div>
        <div style={{ padding: "18px 22px", borderRadius: 26, background: "#2A2E36", fontFamily: SANS, fontSize: 28, lineHeight: 1.3, color: CREAM, opacity: ramp(t, m.a, m.a + 0.25), transform: `scale(${0.85 + 0.15 * ramp(t, m.a, m.a + 0.25)})`, transformOrigin: "0 0" }}>{m.text}</div>
      </div>
    ) : null)}
  </AbsoluteFill>
);
const STAN = "Can you help Stan, I just keep getting his voicemails and missed calls";

// ================= SIGN 2: THE POLICE CAMERA =================
// "Minutes later, police pull the van over near the entrance to Arches National Park."
const F1: React.FC<P> = ({ t, a, b }) => {
  const x = X("ARCHES ENTRANCE, UT"), z = Z("ARCHES ENTRANCE, UT"), um = uAt("MOAB, UT"), pu = AF("pull", a, b, 0.15);
  const cams: CK[] = [[a, x + 0.9, 1.6, z + 1.7, x, 0, z], [b + 0.5, x + 0.5, 0.95, z + 1.05, x, 0, z]];
  const lt = Math.floor(t * 6) % 2;
  return (
    <AbsoluteFill>
      <Map3D t={t} cams={cams} route={[[a, um]]} van={[[a, um]]} hi={["Utah"]} hiA={1}
        pins={[{ name: "ARCHES ENTRANCE, UT", a: pu, label: "ARCHES NATIONAL PARK", sub: "THE TRAFFIC STOP" }]} />
      {t >= pu && <AbsoluteFill style={{ background: lt ? "radial-gradient(ellipse at 20% 50%, rgba(255,30,40,0.28), rgba(0,0,0,0) 60%)" : "radial-gradient(ellipse at 80% 50%, rgba(40,90,255,0.28), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />}
    </AbsoluteFill>
  );
};
// "The officers' cameras are rolling. Gabby is in the passenger seat, crying so hard she can barely get her words out."
const F2: React.FC<P> = ({ t, a, b }) => {
  const cr = AF("crying", a, b, 0.45);
  return (
    <AbsoluteFill>
      <Flash t={t} a={a} d={0.3} />
      <Bodycam t={t} a={a} z0={1.0} z1={1.45} dur={b - a + 1} />
      <RecTag t={t} a={a + 0.2} />
      <Say t={t} text="crying so hard she can barely get her words out." after={cr - 0.1} style={{ position: "absolute", left: 160, width: 1600, top: 900, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: CREAM, textShadow: "0 4px 24px #000" }} />
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};
// "She tells them they'd been arguing. She says she hit him first. Later she tells them he grabbed her, and she points to where his nail caught her."
const F3: React.FC<P> = ({ t, a, b }) => {
  const ar = AF("arguing", a, b, 0.1), hf = AF("first", a, b, 0.35), gr = AF("grabbed", a, b, 0.6), na = AF("nail", a, b, 0.85);
  const rows: [number, string][] = [[ar, "THEY'D BEEN ARGUING"], [hf, "SHE SAYS SHE HIT HIM FIRST"], [gr, "LATER: HE GRABBED HER"], [na, "HIS NAIL CAUGHT HER"]];
  return (
    <AbsoluteFill>
      <StageBg c="rgba(70,110,220,0.14)" />
      <div style={{ position: "absolute", left: 120, top: 190, width: 900, height: 640, overflow: "hidden", borderRadius: 10, boxShadow: "0 50px 100px rgba(0,0,0,0.7)", transform: `rotateY(${(1 - ramp(t, a, a + 0.7)) * 14}deg)` }}>
        <Img src={staticFile(ph("nbc-bodycam-moab.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "25% 40%", transform: `scale(${1.25 + 0.1 * clamp((t - a) / 8)})`, transformOrigin: "25% 40%" }} />
        <div style={{ position: "absolute", left: 18, top: 16, display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 800, fontSize: 20, color: CREAM, letterSpacing: "0.14em" }}><div style={{ width: 14, height: 14, borderRadius: 7, background: "#FF2A2A" }} />BODYCAM</div>
      </div>
      <div style={{ position: "absolute", left: 1090, top: 200, fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.3em", color: PINK }}>WHAT SHE TOLD THEM</div>
      {rows.map(([s, l], i) => t >= s ? (
        <div key={i} style={{ position: "absolute", left: 1090, top: 270 + i * 130, width: 720, padding: "22px 28px", background: "rgba(20,24,30,0.92)", borderLeft: `6px solid ${i === 1 ? PINK : RED}`, fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: CREAM, opacity: ramp(t, s, s + 0.3), transform: `translateX(${(1 - ramp(t, s, s + 0.35)) * 50}px)`, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
          {l.slice(0, Math.floor((t - s) * 40))}
        </div>
      ) : null)}
    </AbsoluteFill>
  );
};
// "Brian is calm. Polite. He laughs a little. He has scratches on his face and arm."
const F4: React.FC<P> = ({ t, a, b }) => {
  const po = AF("Polite", a, b, 0.2), la = AF("laughs", a, b, 0.4), sc = AF("scratches", a, b, 0.7);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(120,140,170,0.14)" />
      <Photo3D t={t} a={a - 0.1} src="nbc-brian-laundrie-alone-photo.jpg" x={240} y={170} w={620} h={760} rot={-2} bw pos="73% 30%" />
      {[[a + 0.1, "CALM"], [po, "POLITE"], [la, "LAUGHS A LITTLE"]].map(([s, l], i) => t >= (s as number) ? (
        <div key={i} style={{ position: "absolute", left: 1000, top: 250 + i * 150, fontFamily: NARROW, fontSize: 120, color: CREAM, opacity: ramp(t, s as number, (s as number) + 0.3), transform: `translateY(${(1 - ramp(t, s as number, (s as number) + 0.3)) * 30}px)` }}>{l}</div>
      ) : null)}
      <Tag t={t} a={sc} text="SCRATCHES ON HIS FACE AND ARM" x={1000} y={760} size={34} />
    </AbsoluteFill>
  );
};
// "The officers decide this is not a domestic assault. They call it a mental health crisis. No one is charged."
const F5: React.FC<P> = ({ t, a, b }) => {
  const da = AF("domestic assault", a, b, 0.2), mh = AF("mental health", a, b, 0.5), nc = AF("charged", a, b, 0.85);
  const opt = (label: string, y: number, on: boolean, off: boolean) => (
    <div style={{ position: "absolute", left: 560, top: y, width: 800, height: 120, borderRadius: 20, background: on ? "rgba(246,240,226,0.95)" : "rgba(20,24,30,0.9)", border: `3px solid ${on ? CREAM : "rgba(246,240,226,0.3)"}`, display: "flex", alignItems: "center", paddingLeft: 40, boxSizing: "border-box", gap: 30, boxShadow: on ? "0 30px 60px rgba(0,0,0,0.6)" : "none" }}>
      <div style={{ width: 48, height: 48, borderRadius: 24, border: `4px solid ${on ? "#111" : CREAM}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{on && <div style={{ width: 24, height: 24, borderRadius: 12, background: "#111" }} />}</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "0.06em", color: on ? "#111" : CREAM, textDecoration: off ? `line-through ${RED} 6px` : "none" }}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <StageBg />
      <div style={{ position: "absolute", left: 0, width: 1920, top: 190, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.4em", color: PINK, opacity: ramp(t, a, a + 0.4) }}>HOW THE STOP WAS CLASSED</div>
      {opt("DOMESTIC ASSAULT", 330, false, t >= da + 0.4)}
      {opt("MENTAL HEALTH CRISIS", 500, t >= mh + 0.35, false)}
      <Cursor t={t} show={a + 0.3} keys={[[a + 0.3, 1500, 900], [da, 1150, 400], [mh, 1200, 570], [nc, 1400, 820]]} clicks={[mh + 0.3]} />
      <Stamp t={t} a={nc} text="NO CHARGES" x={760} y={720} />
    </AbsoluteFill>
  );
};
// "Instead, they split the couple up for the night. Brian is driven to a hotel. Gabby keeps the van."
const F6: React.FC<P> = ({ t, a, b }) => {
  const sp = AF("split", a, b, 0.15), ho = AF("hotel", a, b, 0.55), kv = AF("keeps", a, b, 0.8);
  const w = 960 * ramp(t, sp, sp + 0.6);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 960 + (960 - w), height: 1080, overflow: "hidden" }}>
        <Foot t={t} a={a} src="hotel" z0={1.05} z1={1.18} dur={b - a + 1} grade="saturate(0.6) contrast(1.15) brightness(0.7)" />
      </div>
      {t >= sp && (
        <div style={{ position: "absolute", left: 1920 - w, top: 0, width: w, height: 1080, overflow: "hidden", borderLeft: `5px solid ${RED}` }}>
          <div style={{ position: "absolute", left: -480, top: 0, width: 1920, height: 1080 }}><Foot t={t} a={a} src="van_interior" z0={1.05} z1={1.12} dur={b - a + 1} grade="saturate(0.75) contrast(1.05) brightness(0.75)" /></div>
        </div>
      )}
      <Tag t={t} a={ho} text="BRIAN → A HOTEL" x={120} y={820} size={40} />
      <Tag t={t} a={kv} text="GABBY → THE VAN" x={1800} y={820} size={40} align="r" />
      <Say t={t} text="split the couple up for the night." after={sp - 0.1} style={{ position: "absolute", left: 0, width: 1920, top: 140, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 60, color: CREAM, textShadow: "0 4px 24px #000", opacity: 1 - ramp(t, ho - 0.3, ho) }} />
      <Vig o={0.55} />
    </AbsoluteFill>
  );
};
// "One officer tells Brian that a night apart could make a big difference for their next couple of weeks."
const F7: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Bodycam t={t} a={a} z0={1.3} z1={1.4} dur={8} blur={18} dim={0.55} />
    <Quote t={t} a={a + 0.3} text={<>“...make a <span style={{ color: RED }}>big difference</span> in your guys’ next couple weeks.”</>} by="MOAB OFFICER TO BRIAN · BODYCAM" top={380} />
    <Vig o={0.7} />
  </AbsoluteFill>
);
// "That's sign two."
const F8: React.FC<P> = ({ t, a }) => <SignSlam t={t} a={a} n="02" title="THE POLICE CAMERA" />;
// "A young woman sobbing on camera, and a story that got filed away as just a bad day."
const F9: React.FC<P> = ({ t, a, b }) => {
  const fi = AF("filed", a, b, 0.55);
  const slide = inout(ramp(t, fi + 0.3, fi + 1.3));
  return (
    <AbsoluteFill>
      {t < fi ? (
        <AbsoluteFill><Bodycam t={t} a={a} z0={1.4} z1={1.55} dur={4} /><Bars /></AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <StageBg c="rgba(140,120,90,0.14)" />
          {/* drawer */}
          <div style={{ position: "absolute", left: 560, top: 640, width: 800, height: 300, background: "linear-gradient(180deg,#3A3F48,#23272E)", borderRadius: 10, boxShadow: "0 40px 80px rgba(0,0,0,0.7)" }}>
            <div style={{ position: "absolute", left: 340, top: 30, width: 120, height: 26, borderRadius: 6, background: "#8C93A0" }} />
          </div>
          <div style={{ position: "absolute", left: 640, top: 200 + 420 * slide, width: 640, height: 440, transform: `rotate(${-3 + 3 * slide}deg)`, opacity: 1 - ramp(t, fi + 1.15, fi + 1.35) }}>
            <div style={{ position: "absolute", left: 40, top: -50, width: 260, height: 60, background: "#D9C79E", borderRadius: "10px 10px 0 0", fontFamily: TYPE, fontWeight: 700, fontSize: 24, color: "#3A2E18", display: "flex", alignItems: "center", justifyContent: "center" }}>AUG 12 · MOAB</div>
            <div style={{ width: "100%", height: "100%", background: "#E3D3AE", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 54, color: "#3A2E18" }}>“JUST A BAD DAY”</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
      <Say t={t} text="filed away as just a bad day." after={fi - 0.15} style={{ position: "absolute", left: 0, width: 1920, top: 110, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 60, color: CREAM, textShadow: "0 4px 24px #000" }} />
    </AbsoluteFill>
  );
};
// "Months later, an outside investigator reviewed that stop. He found the officers made several mistakes. Mistakes he called unintentional."
const F10: React.FC<P> = ({ t, a, b }) => {
  const sm = AF("several", a, b, 0.5), un = AF("unintentional", a, b, 0.85);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(200,180,140,0.12)" />
      <Paper t={t} a={a} x={520} y={110} w={880} h={900} rot={1.5}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.18em", borderBottom: "3px solid #222", paddingBottom: 14 }}>INDEPENDENT REVIEW</div>
        <div style={{ fontFamily: TYPE, fontSize: 26, marginTop: 14, color: "#555" }}>MOAB TRAFFIC STOP · AUG 12, 2021 · RELEASED JAN 2022</div>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ height: 18, background: "#CFC8B8", marginTop: 30, width: `${[92, 80, 88, 70, 85, 60][i]}%` }} />)}
        <div style={{ position: "relative", marginTop: 44, fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: "#111" }}>
          <span style={{ background: t >= sm ? `linear-gradient(90deg, rgba(255,214,0,0.75) ${100 * ramp(t, sm, sm + 0.5)}%, transparent 0)` : "none" }}>“several unintentional mistakes”</span>
        </div>
        {[0, 1, 2].map((i) => <div key={"b" + i} style={{ height: 18, background: "#CFC8B8", marginTop: 30, width: `${[90, 76, 50][i]}%` }} />)}
      </Paper>
      {t >= un && <Loop t={t} a={un} cx={1080} cy={660} rx={210} ry={50} w={9} />}
    </AbsoluteFill>
  );
};
// "They didn't properly record her injuries. They didn't follow the rules for domestic violence cases. They never got a statement from the man who called 911."
const F11: React.FC<P> = ({ t, a, b }) => {
  const r1 = AF("injuries", a, b, 0.15), r2 = AF("rules", a, b, 0.45), r3 = AF("statement", a, b, 0.75);
  const rows: [number, string][] = [[r1, "HER INJURIES: NOT PROPERLY RECORDED"], [r2, "DOMESTIC VIOLENCE RULES: NOT FOLLOWED"], [r3, "911 CALLER: NO STATEMENT"]];
  return (
    <AbsoluteFill>
      <StageBg />
      <div style={{ position: "absolute", left: 0, width: 1920, top: 180, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.4em", color: PINK }}>WHAT THE REVIEW FOUND</div>
      {rows.map(([s, l], i) => t >= s ? (
        <div key={i} style={{ position: "absolute", left: 330, top: 300 + i * 190, width: 1260, height: 140, borderRadius: 22, background: "rgba(20,24,30,0.92)", border: "2px solid rgba(246,240,226,0.2)", display: "flex", alignItems: "center", gap: 40, paddingLeft: 40, boxSizing: "border-box", opacity: ramp(t, s, s + 0.3), transform: `translateY(${(1 - ramp(t, s, s + 0.35)) * 40}px)`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
          <svg width={70} height={70} viewBox="0 0 70 70"><circle cx={35} cy={35} r={31} fill={RED} /><path d="M22 22 L48 48 M48 22 L22 48" stroke="#fff" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, s + 0.15, s + 0.45)} /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "0.03em", color: CREAM }}>{l}</div>
        </div>
      ) : null)}
    </AbsoluteFill>
  );
};
// "And he wrote that Gabby was very likely a long-term victim of domestic violence."
const F12: React.FC<P> = ({ t, a, b }) => {
  const vl = AF("very likely", a, b, 0.35);
  return (
    <AbsoluteFill>
      <Black />
      <Photo3D t={t} a={a} src="ig-5.jpg" x={150} y={250} w={460} h={580} rot={-3} bw />
      <div style={{ position: "absolute", left: 720, top: 330, width: 1080 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: CREAM, lineHeight: 1.2, opacity: ramp(t, a + 0.2, a + 0.6) }}>
          “<span style={{ color: t >= vl ? RED : CREAM }}>very likely</span>” a long-term victim of domestic violence
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.25em", color: PINK, marginTop: 28, opacity: ramp(t, a + 0.6, a + 1) }}>INDEPENDENT REVIEW · 2022</div>
      </div>
      {t >= vl && <Loop t={t} a={vl + 0.1} cx={925} cy={372} rx={175} ry={56} w={9} />}
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};
// "Then he asked the question nobody can answer: would Gabby be alive today if this case had been handled differently?"
const F13: React.FC<P> = ({ t, a, b }) => {
  const wo = AF("would", a, b, 0.4);
  const q = "Would Gabby be alive today if this case was handled differently?";
  const n = Math.floor(Math.max(0, t - wo) * 26);
  return (
    <AbsoluteFill>
      <Black />
      <div style={{ position: "absolute", left: 0, width: 1920, top: 260, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.4em", color: PINK, opacity: ramp(t, a, a + 0.4) }}>THE QUESTION NOBODY CAN ANSWER</div>
      <div style={{ position: "absolute", left: 240, width: 1440, top: 360, textAlign: "center", fontFamily: SERIF, fontSize: 92, color: CREAM, lineHeight: 1.18 }}>
        {t >= wo && <>“{q.slice(0, n)}{n < q.length && <span style={{ opacity: Math.floor(t * 3) % 2 }}>|</span>}{n >= q.length && "”"}</>}
      </div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 820, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.25em", color: PINK, opacity: n >= q.length ? 1 : 0 }}>FROM THE REVIEW · JANUARY 2022</div>
      <Vig o={0.7} />
    </AbsoluteFill>
  );
};

// ================= THE QUESTION NOBODY ASKED =================
// "Because there's one question that wasn't asked that day."
const G1: React.FC<P> = ({ t, a }) => (
  <AbsoluteFill>
    <StageBg c="rgba(198,43,30,0.16)" />
    <Say t={t} text="one question that wasn't asked" after={a} hi={["wasnt"]} style={{ position: "absolute", left: 160, width: 1600, top: 450, textAlign: "center", fontFamily: NARROW, fontSize: 130, color: CREAM, lineHeight: 1.0 }} />
  </AbsoluteFill>
);
// "In many police departments, officers at a domestic call go through a short list of questions. One of them is simple: has he ever tried to choke you?"
const Checklist: React.FC<{ t: number; a: number; hi: number; ticked?: number; red?: boolean }> = ({ t, a, hi, ticked, red }) => (
  <div style={{ position: "absolute", left: 520, top: 120, width: 880, height: 860, background: "#EEE9DD", transform: `rotate(-1deg) translateY(${(1 - inout(ramp(t, a, a + 0.6))) * 700}px)`, boxShadow: "0 50px 100px rgba(0,0,0,0.7)", padding: 56, boxSizing: "border-box" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.16em", color: "#222", borderBottom: "3px solid #222", paddingBottom: 12 }}>DANGER QUESTIONS · DOMESTIC CALLS</div>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const live = i === 2;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 34, opacity: live ? 1 : 1 - 0.6 * ramp(t, hi, hi + 0.4), filter: live ? "none" : `blur(${3 * ramp(t, hi, hi + 0.4)}px)` }}>
          <div style={{ width: 44, height: 44, border: "4px solid #222", borderRadius: 6, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {live && ticked !== undefined && t >= ticked && <svg width={36} height={36}><path d="M6 18 L15 27 L31 8" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, ticked, ticked + 0.3)} /></svg>}
          </div>
          {live ? <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 38, color: red ? RED : "#111", opacity: ramp(t, hi, hi + 0.3) }}>Has he ever tried to choke you?</div>
            : <div style={{ height: 18, background: "#BDB6A7", width: `${[70, 82, 0, 64, 76, 58, 72][i]}%` }} />}
        </div>
      );
    })}
  </div>
);
const G2: React.FC<P> = ({ t, a, b }) => {
  const ch = AF("choke", a, b, 0.8), si = AF("simple", a, b, 0.6);
  return (
    <AbsoluteFill>
      <StageBg />
      <Checklist t={t} a={a} hi={si} />
      {t >= ch && <Loop t={t} a={ch + 0.05} cx={1010} cy={430} rx={380} ry={60} w={9} rot={-2} />}
    </AbsoluteFill>
  );
};
// "It's on that list for a reason. A study of hundreds of women found that women who had been choked by a partner were about seven times more likely to later be killed by that partner."
const G3: React.FC<P> = ({ t, a, b }) => {
  const st = AF("study", a, b, 0.2), sv = AF("seven", a, b, 0.7);
  const n = Math.min(7, Math.max(1, 1 + Math.floor(ramp(t, sv - 0.2, sv + 0.8) * 6.999)));
  const h7 = 560 * inout(ramp(t, sv - 0.2, sv + 0.8));
  return (
    <AbsoluteFill>
      <StageBg c="rgba(198,43,30,0.18)" />
      <Tag t={t} a={st} text="A STUDY OF HUNDREDS OF WOMEN" x={160} y={160} size={34} sub="GLASS ET AL. · JOURNAL OF EMERGENCY MEDICINE · 2008" />
      {t >= st && (
        <>
          <div style={{ position: "absolute", left: 330, top: 880 - 80, width: 220, height: 80, background: "rgba(246,240,226,0.5)", borderRadius: "10px 10px 0 0", opacity: ramp(t, st + 0.4, st + 0.8) }} />
          <div style={{ position: "absolute", left: 270, top: 900, width: 340, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.1em", color: CREAM, opacity: ramp(t, st + 0.4, st + 0.8) }}>NEVER CHOKED</div>
          <div style={{ position: "absolute", left: 700, top: 880 - h7, width: 220, height: h7, background: RED, borderRadius: "10px 10px 0 0", boxShadow: "0 0 60px rgba(255,60,40,0.4)" }} />
          <div style={{ position: "absolute", left: 640, top: 900, width: 340, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.1em", color: CREAM, opacity: ramp(t, sv - 0.2, sv + 0.2) }}>CHOKED BEFORE</div>
        </>
      )}
      {t >= sv - 0.2 && (
        <div style={{ position: "absolute", left: 1080, top: 330 }}>
          <div style={{ fontFamily: NARROW, fontSize: 380, color: CREAM, lineHeight: 0.9 }}>{n}x</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: CREAM, marginTop: 20, opacity: ramp(t, sv + 0.6, sv + 1) }}>MORE LIKELY TO BE KILLED</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: PINK, marginTop: 10, opacity: ramp(t, sv + 0.9, sv + 1.3) }}>by that same partner</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
// "Nobody asked Gabby that question."
const G4: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Bodycam t={t} a={a} z0={1.5} z1={1.6} dur={4} dim={0.45} />
    <div style={{ position: "absolute", left: 900, top: 340, width: 940, padding: "40px 44px", whiteSpace: "nowrap", background: "#EEE9DD", transform: `rotate(2deg) translateX(${(1 - inout(ramp(t, a, a + 0.5))) * 900}px)`, boxShadow: "0 40px 80px rgba(0,0,0,0.7)", display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ width: 52, height: 52, border: "5px solid #222", borderRadius: 6, flexShrink: 0 }} />
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: "#111" }}>Has he ever tried to choke you?</div>
    </div>
    <Stamp t={t} a={AF("question", a, b, 0.75)} text="NEVER ASKED" x={1150} y={560} rot={-6} size={64} />
    <Vig o={0.6} />
  </AbsoluteFill>
);
// "We'll never know what she would have said. But keep it in mind. Because it comes back at the end of this story."
const G5: React.FC<P> = ({ t, a, b }) => {
  const km = AF("mind", a, b, 0.5), cb = AF("comes back", a, b, 0.75);
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="candle" z0={1.05} z1={1.15} dur={b - a + 1} grade="saturate(0.8) contrast(1.1) brightness(0.8)" />
      <Say t={t} text="We'll never know what she would have said." after={a} style={{ position: "absolute", left: 160, width: 1600, top: 160, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: CREAM, opacity: 1 - ramp(t, km - 0.4, km) }} />
      {t >= km && <Tag t={t} a={km} text="KEEP THIS QUESTION IN MIND" x={960 - 330} y={820} size={38} />}
      {t >= cb && <div style={{ position: "absolute", left: 0, width: 1920, top: 900, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.4em", color: PINK, opacity: ramp(t, cb, cb + 0.4) }}>IT COMES BACK</div>}
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};

// ================= SIGN 3: THE RESTAURANT =================
// "Two weeks later, the trip has moved on to Wyoming."
const H1: React.FC<P> = ({ t, a, b }) => {
  const um = uAt("MOAB, UT"), uj = uAt("JACKSON, WY"), wy = AF("Wyoming", a, b, 0.6);
  const cams: CK[] = [[a, -0.6, 2.2, 1.7, -0.92, 0, -0.15], [b + 0.6, -0.75, 1.5, 0.55, -1.0, 0, -0.42]];
  return <Map3D t={t} cams={cams} route={[[a, um], [b + 0.3, uj]]} van={[[a, um], [b + 0.3, uj]]} hi={["Wyoming"]} hiA={ramp(t, wy, wy + 0.8)} pins={[{ name: "MOAB, UT", a: a - 5, label: "MOAB" }]} />;
};
// "August 27th. Jackson Hole. A small restaurant called Merry Piglets. A couple from Louisiana is having a late lunch when they notice the table near them."
const H2: React.FC<P> = ({ t, a, b }) => {
  const x = X("JACKSON, WY"), z = Z("JACKSON, WY"), mp = AF("Piglets|Merry", a, b, 0.35), lo = AF("Louisiana", a, b, 0.6);
  const cams: CK[] = [[a, x + 0.6, 1.2, z + 1.2, x, 0, z], [mp, x + 0.3, 0.6, z + 0.6, x, 0, z]];
  return t < mp ? (
    <Map3D t={t} cams={cams} route={[[a, uAt("JACKSON, WY")]]} van={[[a, uAt("JACKSON, WY")]]} hi={["Wyoming"]} hiA={1}
      pins={[{ name: "JACKSON, WY", a: a + 0.3, label: "JACKSON HOLE, WYOMING", sub: "AUGUST 27, 2021" }]} />
  ) : (
    <AbsoluteFill>
      <Foot t={t} a={mp} src="restaurant" z0={1.12} z1={1.22} dur={b - mp + 1} grade="blur(7px) saturate(0.7) contrast(1.05) brightness(0.55)" />
      <Flash t={t} a={mp} d={0.2} c="rgba(255,255,255,0.4)" />
      <div style={{ position: "absolute", left: 0, width: 1920, top: 400, textAlign: "center", fontFamily: NARROW, fontSize: 170, color: CREAM, opacity: ramp(t, mp, mp + 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.8)" }}>Merry Piglets</div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 590, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.4em", color: PINK, opacity: ramp(t, mp + 0.3, mp + 0.6) }}>A RESTAURANT IN JACKSON</div>
      <Tag t={t} a={lo} text="WITNESSES: A COUPLE FROM LOUISIANA" x={150} y={820} size={34} sub="HAVING A LATE LUNCH" />
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};
// "A young man is arguing with the staff, and with the woman he's with. He walks out. Comes back in. Walks out again. Four times, they said.
//  The woman is in tears. And before she leaves, she does something that stuck with them."
const H3: React.FC<P> = ({ t, a, b }) => {
  const wo = AF("walks out", a, b, 0.3), ft = AF("Four", a, b, 0.55), te = AF("tears", a, b, 0.7);
  // he walks table -> door -> table, four laps between wo and ft+0.5
  const lap = clamp((t - wo) / Math.max(0.5, ft + 0.6 - wo)) * 4;
  const ph2 = lap % 1, laps = Math.min(4, Math.floor(lap + (t >= ft ? 1 : 0)));
  const ox = 700, dx = 1580, k = t < wo ? 0 : lap >= 4 ? 0 : Math.sin(ph2 * Math.PI);
  const mx = ox + (dx - ox) * k;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect width={1920} height={1080} fill="#0C0F14" />
        <rect x={220} y={200} width={1480} height={700} rx={16} fill="#151A22" stroke="rgba(246,240,226,0.25)" strokeWidth={3} />
        <rect x={1690} y={470} width={22} height={160} fill={RED} />
        <text x={1730} y={560} fontFamily={TYPE} fontWeight={700} fontSize={26} fill={PINK}>DOOR</text>
        {[[420, 360], [420, 740], [1080, 360], [1080, 740], [1350, 560]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={70} fill="#1E2530" stroke="rgba(246,240,226,0.18)" strokeWidth={2} />)}
        <circle cx={700} cy={560} r={95} fill="#262E3A" stroke="rgba(246,240,226,0.5)" strokeWidth={3} />
        <text x={250} y={240} fontFamily={TYPE} fontWeight={700} fontSize={24} fill={PINK}>MERRY PIGLETS · AUG 27</text>
        {/* the witnesses' table */}
        <circle cx={420} cy={740} r={20} fill="rgba(246,240,226,0.5)" /><circle cx={470} cy={740} r={20} fill="rgba(246,240,226,0.5)" />
        {/* her */}
        <circle cx={660} cy={600} r={26} fill={RED} />
        {t >= te && <circle cx={660} cy={600} r={40 + 30 * ((t - te) % 1)} fill="none" stroke={RED} strokeWidth={4} opacity={1 - ((t - te) % 1)} />}
        {/* him */}
        <circle cx={mx} cy={520} r={26} fill={CREAM} />
      </svg>
      {t >= wo && <div style={{ position: "absolute", left: 1400, top: 220, fontFamily: NARROW, fontSize: 150, color: CREAM }}>×{Math.max(1, laps)}</div>}
      {t >= ft && <Tag t={t} a={ft} text="FOUR TIMES, THEY SAID" x={1400} y={420} size={30} />}
      {t >= te && <Tag t={t} a={te} text="SHE IS IN TEARS" x={260} y={940} size={30} />}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
// "She apologises to the staff for him."
const H4: React.FC<P> = ({ t, a, b }) => {
  const fh = AF("for him", a, b, 0.7);
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="cafe" z0={1.2} z1={1.3} dur={b - a + 1} grade="blur(12px) saturate(0.6) brightness(0.45)" />
      <Say t={t} text="She apologises to the staff" after={a} style={{ position: "absolute", left: 0, width: 1920, top: 360, textAlign: "center", fontFamily: NARROW, fontSize: 140, color: CREAM }} />
      {t >= fh && <Big style={{ top: 540, fontSize: 230, color: RED, fontStyle: "italic", transform: `scale(${pop(t, fh, 0.4)})` }}>for him.</Big>}
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};
// "That's sign three."
const H5: React.FC<P> = ({ t, a }) => <SignSlam t={t} a={a} n="03" title="THE RESTAURANT" />;
// "And a behavioural expert from the FBI would later call that restaurant scene the most important warning sign of all, because it happened on, or very close to, the day she died."
const H6: React.FC<P> = ({ t, a, b }) => {
  const mi = AF("most important", a, b, 0.4), dd = AF("died", a, b, 0.9), cl = AF("close", a, b, 0.75);
  return (
    <AbsoluteFill>
      <StageBg />
      <Tag t={t} a={a + 0.2} text="FORMER FBI BEHAVIOURAL ANALYST" x={150} y={170} size={32} />
      {t >= mi && <div style={{ position: "absolute", left: 150, top: 300, width: 800, fontFamily: NARROW, fontSize: 120, color: CREAM, lineHeight: 1.0, opacity: ramp(t, mi, mi + 0.3) }}>the most <span style={{ color: RED }}>important</span> warning sign</div>}
      {/* calendar */}
      <div style={{ position: "absolute", left: 1100, top: 200, width: 660, padding: 30, background: "rgba(20,24,30,0.92)", borderRadius: 20, border: "2px solid rgba(246,240,226,0.2)", opacity: ramp(t, a + 0.4, a + 0.8) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.3em", color: CREAM, marginBottom: 20 }}>AUGUST 2021</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
          {Array.from({ length: 35 }, (_, i) => {
            const d = i - 6 + 1; // Aug 1, 2021 was a Sunday: start col 0
            const day = i + 1 <= 31 ? i + 1 : 0;
            void d;
            const hot = day === 27 && t >= cl;
            return <div key={i} style={{ height: 66, borderRadius: 10, background: hot ? RED : day ? "rgba(246,240,226,0.06)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, color: day ? CREAM : "transparent", transform: hot ? `scale(${pop(t, cl, 0.35)})` : "none" }}>{day || ""}</div>;
          })}
        </div>
      </div>
      {t >= dd && <div style={{ position: "absolute", left: 1100, top: 790, width: 660, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: CREAM, opacity: ramp(t, dd - 0.2, dd + 0.3) }}>on, or very close to, the day she died</div>}
    </AbsoluteFill>
  );
};

// ================= SIGN 4: ONE WORD =================
// "The same day, Gabby's mother gets a text from her daughter's phone."
const I1: React.FC<P> = ({ t, a, b }) => {
  const tx = AF("text", a, b, 0.6);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(40,90,200,0.18)" />
      <Phone t={t} a={a} x={1250} y={560} s={0.95}><Thread t={t} msgs={[{ a: tx + 0.2, text: <span style={{ opacity: 0.4 }}>New message</span>, date: "Aug 27, 2021" }]} /></Phone>
      <div style={{ position: "absolute", left: 170, top: 400, width: 760 }}>
        <Say t={t} text="Gabby's mother gets a text" after={a} style={{ fontFamily: NARROW, fontSize: 110, color: CREAM, lineHeight: 1.0 }} />
      </div>
    </AbsoluteFill>
  );
};
// "Can you help Stan, I just keep getting his voicemails and missed calls."
const I2: React.FC<P> = ({ t, a, b }) => {
  const st = AF("Stan", a, b, 0.2);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(40,90,200,0.18)" />
      <Phone t={t} a={a - 1} x={1250} y={560} s={0.95} tilt={0}>
        <Thread t={t} msgs={[{ a: a, text: <>Can you help <span style={{ background: t >= st ? "rgba(198,43,30,0.85)" : "transparent", borderRadius: 6, padding: "0 4px" }}>Stan</span>, I just keep getting his voicemails and missed calls</>, date: "Aug 27, 2021" }]} />
      </Phone>
      <div style={{ position: "absolute", left: 150, top: 330, width: 820, fontFamily: SERIF, fontStyle: "italic", fontSize: 62, color: CREAM, lineHeight: 1.25, opacity: ramp(t, a, a + 0.4) }}>“{STAN}”</div>
      <div style={{ position: "absolute", left: 150, top: 720, fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.25em", color: PINK, opacity: ramp(t, a + 0.5, a + 0.9) }}>TEXT FROM GABBY'S PHONE · SEARCH WARRANT</div>
      {t >= st && <Loop t={t} a={st + 0.1} cx={1290} cy={440} rx={62} ry={30} w={7} />}
    </AbsoluteFill>
  );
};
// "Stan is Gabby's grandfather. And her mother stops. Because Gabby never called him Stan. Never. Not once."
const I3: React.FC<P> = ({ t, a, b }) => {
  const gf = AF("grandfather", a, b, 0.15), ms = AF("stops", a, b, 0.3), nv = AF("never", a, b, 0.5);
  const n2 = AF("Never", nv + 0.4, b, 0.75), no = AF("once", n2, b, 0.9);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(198,43,30,0.14)" />
      <div style={{ position: "absolute", left: 0, width: 1920, top: 260, textAlign: "center", fontFamily: NARROW, fontSize: 230, color: CREAM, transform: `scale(${1 + 0.04 * clamp((t - a) / 5)})` }}>“Stan”</div>
      {t >= gf && <div style={{ position: "absolute", left: 0, width: 1920, top: 520, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.3em", color: PINK, opacity: ramp(t, gf, gf + 0.3) }}>= HER GRANDFATHER</div>}
      {t >= ms && <Loop t={t} a={ms} cx={960} cy={380} rx={330} ry={130} w={12} />}
      {t >= nv && <div style={{ position: "absolute", left: 0, width: 1920, top: 640, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 70, color: CREAM, opacity: ramp(t, nv, nv + 0.3) }}>she never called him that.</div>}
      {t >= n2 && <div style={{ position: "absolute", left: 560, top: 800, fontFamily: NARROW, fontSize: 120, color: RED, transform: `scale(${pop(t, n2, 0.3)})` }}>Never.</div>}
      {t >= no && <div style={{ position: "absolute", left: 1000, top: 800, fontFamily: NARROW, fontSize: 120, color: RED, transform: `scale(${pop(t, no, 0.3)})` }}>Not once.</div>}
    </AbsoluteFill>
  );
};
// "It's a tiny thing. One word. But a mother knows how her child talks. And she told investigators that's when she started to worry something was wrong."
const I4: React.FC<P> = ({ t, a, b }) => {
  const mk = AF("mother", a, b, 0.35), iv = AF("investigators", a, b, 0.65);
  const zoom = 1 + 7 * inout(ramp(t, a, mk - 0.2));
  return (
    <AbsoluteFill>
      {t < mk ? (
        <AbsoluteFill style={{ background: "#0F1217", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 960, top: 540, transform: `translate(-50%,-50%) scale(${Math.min(zoom, 4.5)})`, fontFamily: SANS, fontSize: 60, color: CREAM, whiteSpace: "nowrap" }}>
            <span style={{ position: "absolute", right: "100%", paddingRight: 14 }}>Can you help</span>
            <span style={{ background: "rgba(198,43,30,0.85)", borderRadius: 6, padding: "0 4px" }}>Stan</span>
            <span style={{ position: "absolute", left: "100%" }}>, I just keep</span>
          </div>
          <Say t={t} text="One word." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 860, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 52, color: PINK }} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <StageBg c="rgba(240,180,150,0.14)" />
          <Photo3D t={t} a={mk - 0.1} src="mother-nichole.jpg" x={220} y={180} w={900} h={640} rot={-1.5} pos="50% 30%" />
          <Tag t={t} a={mk + 0.3} text="NICHOLE SCHMIDT" x={240} y={880} size={36} sub="GABBY'S MOTHER" />
          <Say t={t} text="a mother knows how her child talks." after={mk - 0.1} style={{ position: "absolute", left: 1220, width: 600, top: 330, fontFamily: NARROW, fontSize: 96, color: CREAM, lineHeight: 1.05 }} />
          {t >= iv && <div style={{ position: "absolute", left: 1220, top: 720, width: 600, fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: PINK, opacity: ramp(t, iv, iv + 0.4) }}>That's when she started to worry.</div>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
const I5: React.FC<P> = ({ t, a }) => <SignSlam t={t} a={a} n="04" title="ONE WORD" />;

// ================= SIGN 5: THE HITCHHIKER =================
// "Two days later, August 29th. Near Colter Bay, inside Grand Teton National Park, a college student and her boyfriend stop for a young man hitchhiking."
const J1: React.FC<P> = ({ t, a, b }) => {
  const x = X("COLTER BAY, WY"), z = Z("COLTER BAY, WY"), cb = AF("Bay|Colter|Coulter", a, b, 0.3), hh = AF("hitchhiking", a, b, 0.85), cs = AF("college", a, b, 0.6);
  const cams: CK[] = [[a, x + 0.7, 1.3, z + 1.3, x, 0, z], [cs, x + 0.25, 0.5, z + 0.55, x, 0, z]];
  return t < cs ? (
    <Map3D t={t} cams={cams} route={[[a, 1]]} hi={["Wyoming"]} hiA={1} pins={[{ name: "COLTER BAY, WY", a: cb, label: "COLTER BAY", sub: "GRAND TETON · AUGUST 29" }]} />
  ) : (
    <AbsoluteFill>
      <Foot t={t} a={cs} src="hitchhiker" z0={1.08} z1={1.18} dur={b - cs + 1} grade="saturate(0.7) contrast(1.12) brightness(0.72) sepia(0.1)" />
      <Bars />
      <Tag t={t} a={cs + 0.1} text="A COLLEGE STUDENT AND HER BOYFRIEND" x={150} y={170} size={32} />
      {t >= hh && <div style={{ position: "absolute", left: 150, top: 760, display: "flex", alignItems: "center", gap: 20, opacity: ramp(t, hh, hh + 0.3) }}><Icon k="thumb" s={90} /><span style={{ fontFamily: NARROW, fontSize: 110, color: CREAM }}>hitchhiking</span></div>}
    </AbsoluteFill>
  );
};
// "She later said she believed it was Brian. He told them he'd been camping alone for a few days. And when they asked about his fiancée, he said she was back at the van, working on their social media."
const J2: React.FC<P> = ({ t, a, b }) => {
  const br = AF("Brian", a, b, 0.15), al = AF("alone", a, b, 0.4), sm = AF("social", a, b, 0.85), bv = AF("van", al, b, 0.7);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(120,140,170,0.14)" />
      <Photo3D t={t} a={a} src="nbc-brian-inset.jpg" x={200} y={170} w={620} h={760} rot={-2} bw pos="50% 30%" />
      {t >= br && <Tag t={t} a={br} text="SHE BELIEVED IT WAS BRIAN" x={230} y={960} size={30} />}
      {t >= al && <div style={{ position: "absolute", left: 960, top: 230, width: 800, fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: CREAM, opacity: ramp(t, al, al + 0.3) }}>“camping alone for a few days”</div>}
      {t >= bv && <div style={{ position: "absolute", left: 960, top: 450, width: 800, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: PINK, opacity: ramp(t, bv, bv + 0.3) }}>AND HIS FIANCÉE?</div>}
      {t >= bv && <div style={{ position: "absolute", left: 960, top: 510, width: 800, fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: CREAM, opacity: ramp(t, bv + 0.2, bv + 0.5) }}>“back at the van…</div>}
      {t >= sm && <div style={{ position: "absolute", left: 960, top: 600, width: 800, fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: CREAM, opacity: ramp(t, sm, sm + 0.3) }}>working on their social media”</div>}
      {t >= sm && <div style={{ position: "absolute", left: 960, top: 780, fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.25em", color: PINK, opacity: ramp(t, sm + 0.3, sm + 0.6) }}>WHAT HE TOLD THEM · AUGUST 29</div>}
    </AbsoluteFill>
  );
};
// "Police later called her story possibly credible."
const J3: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <StageBg />
    <Paper t={t} a={a} x={560} y={200} w={800} h={640} rot={1}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.18em", borderBottom: "3px solid #222", paddingBottom: 12 }}>WITNESS ACCOUNT · AUG 29</div>
      <div style={{ fontFamily: TYPE, fontSize: 30, lineHeight: 1.8, marginTop: 30 }}><div>PLACE: COLTER BAY, WY</div><div>SAW: A MAN HITCHHIKING ALONE</div><div>SAID: FIANCÉE AT THE VAN</div></div>
    </Paper>
    <Stamp t={t} a={AF("credible", a, b, 0.75)} text="POSSIBLY CREDIBLE" x={640} y={640} rot={-7} size={62} />
  </AbsoluteFill>
);
const J4: React.FC<P> = ({ t, a }) => <SignSlam t={t} a={a} n="05" title="THE HITCHHIKER" />;
// "A man on a road trip with his fiancée, alone, thumbing a ride."
const J5: React.FC<P> = ({ t, a, b }) => {
  const al = AF("alone", a, b, 0.6);
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="desert_road2" z0={1.04} z1={1.14} dur={b - a + 1} grade="saturate(0.6) contrast(1.15) brightness(0.62)" />
      <Bars />
      <Say t={t} text="on a road trip with his fiancée," after={a} style={{ position: "absolute", left: 0, width: 1920, top: 380, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 70, color: CREAM, textShadow: "0 4px 24px #000" }} />
      {t >= al && <Big style={{ top: 500, fontSize: 250, color: RED, transform: `scale(${pop(t, al, 0.4)})`, textShadow: "0 10px 40px rgba(0,0,0,0.7)" }}>alone.</Big>}
    </AbsoluteFill>
  );
};

// ================= SIGN 6: NO SERVICE =================
// "August 30th. One more text reaches Gabby's mother from Gabby's phone."
const K1: React.FC<P> = ({ t, a, b }) => {
  const om = AF("One more", a, b, 0.3);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(40,90,200,0.18)" />
      <Phone t={t} a={a} x={1250} y={560} s={0.95}>
        <Thread t={t} msgs={[{ a: a - 5, text: <>Can you help Stan, I just keep getting his voicemails and missed calls</>, date: "Aug 27, 2021" }, { a: b - 0.1, text: "…", date: "Aug 30, 2021" }]} />
      </Phone>
      <Tag t={t} a={a + 0.1} text="AUGUST 30, 2021" x={170} y={360} size={44} />
      {t >= om && <Say t={t} text="One more text" after={om - 0.1} style={{ position: "absolute", left: 170, top: 470, fontFamily: NARROW, fontSize: 130, color: CREAM }} />}
    </AbsoluteFill>
  );
};
// "No service in Yosemite."
const K2: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <StageBg c="rgba(40,90,200,0.18)" />
    <Phone t={t} a={a - 3} x={1250} y={560} s={0.95} tilt={0}>
      <Thread t={t} msgs={[{ a: a - 5, text: <>Can you help Stan, I just keep getting his voicemails and missed calls</>, date: "Aug 27, 2021" }, { a: a, text: "No service in Yosemite", date: "Aug 30, 2021" }]} />
    </Phone>
    <div style={{ position: "absolute", left: 150, top: 420, fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: CREAM, opacity: ramp(t, a, a + 0.3) }}>“No service in Yosemite.”</div>
    <Loop t={t} a={a + 0.6} cx={1245} cy={655} rx={150} ry={48} w={7} />
  </AbsoluteFill>
);
// "Yosemite is in California. Hundreds of miles away. And her family has said they don't believe Gabby sent it."
const K3: React.FC<P> = ({ t, a, b }) => {
  const ca = AF("California", a, b, 0.15), hm = AF("Hundreds", a, b, 0.35), fa = AF("family", a, b, 0.65);
  const cams: CK[] = [[a, -0.9, 2.4, 1.7, -1.25, 0, -0.2], [b + 0.5, -1.0, 2.0, 1.25, -1.3, 0, -0.2]];
  return (
    <AbsoluteFill>
      <Map3D t={t} cams={cams} route={[[a, 1]]} hi={["California", "Wyoming"]} hiA={ramp(t, ca, ca + 0.6)}
        pins={[{ name: "SPREAD CREEK, WY", a: a - 5, label: "GABBY'S VAN", sub: "WYOMING" }, { name: "YOSEMITE, CA", a: ca, label: "YOSEMITE", sub: "CALIFORNIA" }]}
        arcs={[{ from: "SPREAD CREEK, WY", to: "YOSEMITE, CA", a: hm - 0.2, d: 1.2 }]} />
      {t >= hm && <div style={{ position: "absolute", left: 0, width: 1920, top: 140, textAlign: "center", fontFamily: NARROW, fontSize: 120, color: CREAM, opacity: ramp(t, hm, hm + 0.3), textShadow: "0 6px 30px #000" }}>hundreds of miles away</div>}
      {t >= fa && <Tag t={t} a={fa} text="HER FAMILY DOESN'T BELIEVE GABBY SENT IT" x={960 - 520} y={900} size={32} />}
    </AbsoluteFill>
  );
};
const K4: React.FC<P> = ({ t, a }) => <SignSlam t={t} a={a} n="06" title="NO SERVICE" />;
// "The phone kept talking. But it no longer sounded like her."
const K5: React.FC<P> = ({ t, a, b }) => {
  const nl = AF("longer", a, b, 0.55);
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="texting" z0={1.1} z1={1.2} dur={b - a + 1} grade="saturate(0.35) contrast(1.2) brightness(0.55)" y={-40} />
      <Glitch t={t} a={nl} d={0.3}>
        <AbsoluteFill>
          <Say t={t} text="The phone kept talking." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 380, textAlign: "center", fontFamily: NARROW, fontSize: 130, color: CREAM, textShadow: "0 6px 30px #000" }} />
          {t >= nl && <div style={{ position: "absolute", left: 0, width: 1920, top: 560, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: PINK, opacity: ramp(t, nl, nl + 0.4) }}>it no longer sounded like her.</div>}
        </AbsoluteFill>
      </Glitch>
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};

// ================= SIGN 7: THE VAN COMES HOME =================
// "September 1st. The white van pulls into the driveway in North Port, Florida."
const L1: React.FC<P> = ({ t, a, b }) => {
  const np = AF("North Port|Northport", a, b, 0.7);
  const cams: CK[] = [[a, -0.6, 3.6, 2.6, -0.3, 0, 0.1], [b + 0.5, 1.4, 1.3, 2.3, 1.15, 0, 1.0]];
  return <Map3D t={t} cams={cams} route={[[a, 1]]} home={[[a + 0.2, 0], [np, 1]]} vanHome={[[a + 0.2, 0], [np, 1]]} hi={["Florida"]} hiA={ramp(t, np - 0.3, np + 0.5)}
    pins={[{ name: "NORTH PORT, FL", a: np, label: "NORTH PORT, FLORIDA", sub: "SEPTEMBER 1, 2021" }]} />;
};
// "Brian is driving. Gabby is not with him."
const L2: React.FC<P> = ({ t, a, b }) => {
  const nw = AF("not", a, b, 0.5);
  return (
    <AbsoluteFill>
      {t < nw ? <Foot t={t} a={a} src="night_drive" z0={1.04} z1={1.1} dur={3} grade="saturate(0.5) contrast(1.15) brightness(0.6)" />
        : <Foot t={t} a={nw} src="van_interior" z0={1.1} z1={1.16} dur={3} grade="saturate(0.35) contrast(1.1) brightness(0.55)" />}
      <Bars />
      <Say t={t} text="Brian is driving." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 820, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 66, color: CREAM, opacity: 1 - ramp(t, nw - 0.2, nw) }} />
      {t >= nw && <div style={{ position: "absolute", left: 0, width: 1920, top: 790, textAlign: "center", fontFamily: NARROW, fontSize: 110, color: CREAM, opacity: ramp(t, nw, nw + 0.3) }}>Gabby is not with him.</div>}
      <Flash t={t} a={nw} d={0.2} c="rgba(255,255,255,0.3)" />
    </AbsoluteFill>
  );
};
// "For ten days, her family hears nothing. Then on September 11th, they report her missing."
const L3: React.FC<P> = ({ t, a, b }) => {
  const ms = AF("missing", a, b, 0.85), td = AF("ten days", a, b, 0.1);
  const filled = Math.floor(ramp(t, td, ms - 1.0) * 10);
  return (
    <AbsoluteFill>
      <StageBg />
      <div style={{ position: "absolute", left: 360, top: 160, width: 1200, padding: 36, background: "rgba(20,24,30,0.92)", borderRadius: 24, border: "2px solid rgba(246,240,226,0.2)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.3em", color: CREAM, marginBottom: 24 }}>SEPTEMBER 2021</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
          {Array.from({ length: 35 }, (_, i) => {
            const day = i - 3 + 1; // Sept 1, 2021 was a Wednesday
            const ok = day >= 1 && day <= 30;
            const silent = ok && day >= 1 && day <= 10 && day <= filled;
            const hot = day === 11 && t >= ms;
            return (
              <div key={i} style={{ height: 92, borderRadius: 12, background: hot ? RED : silent ? "rgba(246,240,226,0.22)" : ok ? "rgba(246,240,226,0.05)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: 32, color: ok ? CREAM : "transparent", transform: hot ? `scale(${pop(t, ms, 0.35)})` : "none" }}>
                {ok ? day : ""}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 360, top: 860, fontFamily: NARROW, fontSize: 90, color: CREAM, opacity: t < ms ? 1 : 0 }}>{filled > 0 ? `${filled} day${filled > 1 ? "s" : ""} of silence` : ""}</div>
      {t >= ms && <Tag t={t} a={ms} text="SEPT 11: REPORTED MISSING" x={360} y={880} size={44} />}
    </AbsoluteFill>
  );
};
// "Brian won't speak to the police. Two days later, he leaves his parents' house, and walks into a nature reserve nearby."
const L4: React.FC<P> = ({ t, a, b }) => {
  const tw = AF("Two days", a, b, 0.35), re = AF("reserve", a, b, 0.85);
  return (
    <AbsoluteFill>
      {t < tw ? (
        <AbsoluteFill>
          <StageBg c="rgba(120,140,170,0.14)" />
          <Photo3D t={t} a={a - 0.1} src="nbc-brian-inset.jpg" x={660} y={170} w={600} h={720} rot={-1.5} bw pos="50% 30%" />
          <Stamp t={t} a={a + 0.5} text="WON'T TALK TO POLICE" x={520} y={780} rot={-6} size={60} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Foot t={t} a={tw} src="swamp" z0={1.05} z1={1.18} dur={b - tw + 1} grade="saturate(0.55) contrast(1.15) brightness(0.55)" />
          <Bars />
          <Tag t={t} a={tw + 0.2} text="SEPTEMBER 13" x={150} y={170} size={36} />
          {t >= re && <Tag t={t} a={re} text="A NATURE RESERVE NEAR HOME" x={150} y={820} size={36} sub="CARLTON RESERVE, FLORIDA" />}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
const L5: React.FC<P> = ({ t, a }) => <SignSlam t={t} a={a} n="07" title="THE VAN COMES HOME" />;
// "The van came home. She didn't. And the one person who knew why said nothing."
const L6: React.FC<P> = ({ t, a, b }) => {
  const sd = AF("didn't", a, b, 0.3), sn = AF("nothing", a, b, 0.85);
  return (
    <AbsoluteFill>
      <Img src={staticFile(ph("nbc-van-spread-creek.jpg"))} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", objectPosition: "10% 80%", transform: `scale(${2.15 + 0.1 * clamp((t - a) / 6)})`, transformOrigin: "14% 88%", filter: `saturate(${0.8 - 0.6 * ramp(t, sd, sd + 1)}) contrast(1.1) brightness(0.65)` }} />
      <Bars />
      <Say t={t} text="The van came home." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 380, textAlign: "center", fontFamily: NARROW, fontSize: 120, color: CREAM, textShadow: "0 6px 30px #000" }} />
      {t >= sd && <div style={{ position: "absolute", left: 0, width: 1920, top: 530, textAlign: "center", fontFamily: NARROW, fontSize: 150, color: RED, opacity: ramp(t, sd, sd + 0.3), textShadow: "0 6px 30px #000" }}>She didn't.</div>}
      {t >= sn && <div style={{ position: "absolute", left: 0, width: 1920, top: 760, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: CREAM, opacity: ramp(t, sn - 0.3, sn + 0.2) }}>and the one person who knew why said nothing.</div>}
      <Vig o={0.7} />
    </AbsoluteFill>
  );
};

// ================= THE ANSWERS =================
const FACES = ["ig-6.jpg", "ig-2.jpg", "ig-3.jpg", "ig-5.jpg", "ig-1.jpg", "ig-4.jpg", "ig-7.jpg", "nbc-gabby-petito.jpg"];
// "The search for Gabby took over the internet. And in the end, it was other travellers who helped find her."
const M1: React.FC<P> = ({ t, a, b }) => {
  const ot = AF("travellers|travelers", a, b, 0.6);
  const cols = 18, rows = 10, zoom = 1.6 - 0.5 * clamp((t - a) / (b - a));
  return (
    <AbsoluteFill style={{ background: "#07090C", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 960, top: 540, width: cols * 150, height: rows * 150, transform: `translate(-50%,-50%) scale(${zoom}) rotate(3deg)` }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols), d = Math.hypot(c - cols / 2, r - rows / 2), show = a + d * 0.06;
          if (t < show) return null;
          return <div key={i} style={{ position: "absolute", left: c * 150 + 6, top: r * 150 + 6, width: 138, height: 138, opacity: 0.5 * ramp(t, show, show + 0.3), overflow: "hidden", borderRadius: 6 }}><Img src={staticFile(ph(FACES[(i * 3) % FACES.length]))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "grayscale(0.6) brightness(0.7)" }} /></div>;
        })}
      </div>
      <Vig o={0.85} />
      <Say t={t} text="The search for Gabby took over the internet." after={a} style={{ position: "absolute", left: 160, width: 1600, top: 440, textAlign: "center", fontFamily: NARROW, fontSize: 110, color: CREAM, textShadow: "0 6px 30px #000", opacity: 1 - ramp(t, ot - 0.4, ot) }} />
      {t >= ot && <div style={{ position: "absolute", left: 0, width: 1920, top: 450, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: CREAM, opacity: ramp(t, ot, ot + 0.4), textShadow: "0 6px 30px #000" }}>other travellers helped find her</div>}
    </AbsoluteFill>
  );
};
// "A couple who make travel videos went back through their own footage from August 27th, and there it was, parked at Spread Creek. Gabby's van."
const M2: React.FC<P> = ({ t, a, b }) => {
  const fo = AF("footage", a, b, 0.3), th = AF("there it was", a, b, 0.6), gv = AF("van", th, b, 0.9);
  const scrub = ramp(t, fo, th);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(240,180,150,0.12)" />
      <div style={{ position: "absolute", left: 260, top: 130, width: 1400, height: 788, borderRadius: 18, overflow: "hidden", background: "#000", boxShadow: "0 60px 120px rgba(0,0,0,0.7)", transform: `perspective(1600px) rotateX(${(1 - ramp(t, a, a + 0.8)) * 12}deg)` }}>
        {t < th ? <Foot t={t} a={a} src="teton_road" z0={1.0} z1={1.1} dur={4} grade="saturate(0.9) contrast(1.05) brightness(0.85)" />
          : <Img src={staticFile(ph("nbc-van-spread-creek.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + 0.25 * inout(ramp(t, th + 0.2, gv + 0.6))})`, transformOrigin: "14% 85%" }} />}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "linear-gradient(0deg, rgba(0,0,0,0.8), rgba(0,0,0,0))" }} />
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.3)" }}>
          <div style={{ width: `${10 + 70 * scrub}%`, height: "100%", borderRadius: 4, background: RED }} />
        </div>
        <div style={{ position: "absolute", left: 40, top: 30, fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.16em", color: CREAM }}>TRAVEL VLOG · AUG 27, 2021</div>
      </div>
      {t >= gv && <Loop t={t} a={gv} cx={470} cy={760} rx={240} ry={150} w={12} />}
      {t >= th && <Tag t={t} a={th + 0.2} text="SPREAD CREEK, WYOMING" x={1640} y={950} size={32} align="r" />}
      <Cursor t={t} show={fo - 0.3} hide={th + 0.4} keys={[[fo - 0.3, 1300, 980], [fo, 400, 890], [th - 0.1, 1240, 890]]} clicks={[th - 0.1]} />
    </AbsoluteFill>
  );
};
// "On September 19th, searchers found her there."
const M3: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Foot t={t} a={a} src="flashlight1" z0={1.05} z1={1.15} dur={b - a + 1} grade="saturate(0.5) contrast(1.2) brightness(0.9)" />
    <Bars />
    <Tag t={t} a={a + 0.2} text="SEPTEMBER 19, 2021" x={150} y={820} size={40} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.8 * ramp(t, b - 1.0, b)})` }} />
  </AbsoluteFill>
);
// "A few weeks later, the coroner told the world how she died. Strangulation."
const M4: React.FC<P> = ({ t, a, b }) => {
  const sg = AF("Strangulation", a, b, 0.8);
  return (
    <AbsoluteFill>
      <Black />
      <Tag t={t} a={a + 0.2} text="TETON COUNTY CORONER · OCTOBER 12, 2021" x={960 - 470} y={360} size={34} />
      {t >= sg && <Big style={{ top: 470, fontSize: 200, color: CREAM, letterSpacing: `${0.2 - 0.15 * ramp(t, sg, sg + 1.2)}em`, opacity: ramp(t, sg, sg + 0.5) }}>strangulation</Big>}
      <Vig o={0.8} />
    </AbsoluteFill>
  );
};
// "Think back to that question. The one nobody asked in Moab. Has he ever tried to choke you?"
const M5: React.FC<P> = ({ t, a, b }) => {
  const hs = AF("Has he|ever", a, b, 0.55);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(198,43,30,0.22)" />
      <Checklist t={t} a={a - 0.6} hi={a} red={t >= hs} />
      {t >= hs && <Loop t={t} a={hs + 0.1} cx={1010} cy={430} rx={380} ry={60} w={11} rot={-2} />}
      <Tag t={t} a={AF("nobody", a, b, 0.3)} text="NEVER ASKED IN MOAB" x={1440} y={960} size={30} align="r" />
    </AbsoluteFill>
  );
};
// "In October, Brian Laundrie's remains were found in that Florida reserve, with a notebook beside him."
const M6: React.FC<P> = ({ t, a, b }) => {
  const nb = AF("notebook", a, b, 0.8);
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="swamp_aerial" z0={1.05} z1={1.15} dur={b - a + 1} grade="saturate(0.5) contrast(1.15) brightness(0.6)" />
      <Bars />
      <Tag t={t} a={a + 0.2} text="CARLTON RESERVE, FLORIDA" x={150} y={170} size={36} sub="OCTOBER 20, 2021" />
      {t >= nb && <Tag t={t} a={nb} text="A NOTEBOOK BESIDE HIM" x={150} y={820} size={40} />}
    </AbsoluteFill>
  );
};
// "In January 2022, the FBI said the notebook contained written statements in which he claimed responsibility for Gabby's death. He was the only suspect. The case was closed."
const M7: React.FC<P> = ({ t, a, b }) => {
  const on = AF("only suspect|only", a, b, 0.7), cc = AF("closed", a, b, 0.92);
  return (
    <AbsoluteFill>
      <StageBg />
      <Quote t={t} a={a + 0.2} text={<>“written statements by Mr. Laundrie <span style={{ color: RED }}>claiming responsibility</span> for Ms. Petito's death”</>} by="FBI · JANUARY 21, 2022" top={250} size={72} />
      {t >= on && <div style={{ position: "absolute", left: 0, width: 1920, top: 690, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: CREAM, opacity: ramp(t, on, on + 0.3) }}>THE ONLY SUSPECT</div>}
      <Stamp t={t} a={cc} text="CASE CLOSED" x={760} y={800} rot={-5} />
    </AbsoluteFill>
  );
};

// ================= CLOSE =================
// "But Gabby's story didn't end there."
const N1: React.FC<P> = ({ t, a }) => (
  <AbsoluteFill>
    <StageBg c="rgba(240,180,150,0.18)" />
    <Photo3D t={t} a={a} src="ig-6.jpg" x={660} y={140} w={600} h={740} rot={-2} pos="50% 30%" />
    <Leak t={t} a={a} d={1.2} />
    <Say t={t} text="didn't end there." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 920, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 60, color: CREAM }} />
  </AbsoluteFill>
);
// "Her parents pushed for change."
const N2: React.FC<P> = ({ t, a }) => (
  <AbsoluteFill>
    <StageBg c="rgba(240,180,150,0.14)" />
    <Photo3D t={t} a={a - 0.1} src="mother-nichole.jpg" x={260} y={170} w={1000} h={700} rot={-1} pos="50% 30%" />
    <Say t={t} text="pushed for change." after={a} style={{ position: "absolute", left: 1300, width: 520, top: 420, fontFamily: NARROW, fontSize: 120, color: CREAM, lineHeight: 1.0 }} />
  </AbsoluteFill>
);
// "In 2023, Utah passed a law."
const N3: React.FC<P> = ({ t, a, b }) => {
  const x = X("MOAB, UT") - 0.15, z = Z("MOAB, UT") - 0.1;
  const cams: CK[] = [[a, x + 0.9, 2.0, z + 1.8, x, 0, z], [b + 0.5, x + 0.5, 1.2, z + 1.1, x, 0, z]];
  return (
    <AbsoluteFill>
      <Map3D t={t} cams={cams} hi={["Utah"]} hiA={ramp(t, a, a + 0.8)} />
      <div style={{ position: "absolute", left: 1150, top: 380, opacity: ramp(t, a + 0.3, a + 0.7), transform: `translateY(${(1 - ramp(t, a + 0.3, a + 0.8)) * 30}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.3em", color: PINK }}>UTAH · 2023</div>
        <div style={{ fontFamily: NARROW, fontSize: 160, color: CREAM, lineHeight: 1.0, marginTop: 10 }}>a new law</div>
      </div>
    </AbsoluteFill>
  );
};
// "Now, at every domestic violence call, police there must ask the questions. Including that one."
const N4: React.FC<P> = ({ t, a, b }) => {
  const iu = AF("Including", a, b, 0.75);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(246,240,226,0.10)" />
      <Checklist t={t} a={a} hi={iu} ticked={iu + 0.3} />
      <Cursor t={t} show={iu - 0.5} keys={[[iu - 0.5, 1500, 900], [iu + 0.25, 560, 450], [iu + 1.2, 640, 520]]} clicks={[iu + 0.3]} />
      <Tag t={t} a={a + 0.3} text="EVERY DOMESTIC VIOLENCE CALL" x={1440} y={110} size={28} align="r" />
    </AbsoluteFill>
  );
};
// "Seven signs. A stranger who called. A camera that saw her cry. A restaurant where she apologised for him. One wrong name in a text.
//  A man alone on the road. A message that didn't sound like her. And a van that came home without her."
const RECAP = ["A STRANGER WHO CALLED", "A CAMERA THAT SAW HER CRY", "SHE APOLOGISED FOR HIM", "ONE WRONG NAME", "A MAN ALONE ON THE ROAD", "A MESSAGE NOT LIKE HER", "THE VAN CAME HOME"];
const RECAP_W = ["stranger", "camera", "restaurant", "wrong", "alone", "message", "van"];
const Recap: React.FC<{ t: number; tm: number[]; join?: number; dim?: number }> = ({ t, tm, join = 1e9, dim = 0 }) => (
  <AbsoluteFill>
    <StageBg c="rgba(198,43,30,0.2)" />
    {t >= join && (
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 6 }, (_, i) => {
          const x1 = 960 - 3 * 250 + i * 250, x2 = x1 + 250, p = ramp(t, join + i * 0.12, join + 0.3 + i * 0.12);
          return <line key={i} x1={x1} y1={420} x2={x1 + (x2 - x1) * p} y2={420} stroke={RED} strokeWidth={6} />;
        })}
      </svg>
    )}
    {Array.from({ length: 7 }, (_, i) => {
      const live = t >= tm[i], p = live ? ramp(t, tm[i], tm[i] + 0.4) : 0, x = 960 - 3 * 250 + i * 250;
      return (
        <div key={i} style={{ position: "absolute", left: x - 105, top: 280 - 30 * p, width: 210, opacity: 1 - dim }}>
          <div style={{ width: 210, height: 280, borderRadius: 20, background: live ? `rgba(198,43,30,${0.2 + 0.7 * p})` : "rgba(255,255,255,0.04)", border: `2px solid rgba(246,240,226,${live ? 0.9 : 0.2})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: live ? "0 30px 60px rgba(0,0,0,0.6)" : "none", transform: `scale(${1 + 0.1 * Math.sin(p * Math.PI)})` }}>
            <Icon k={ICONS[i]} s={86} c={live ? CREAM : "rgba(246,240,226,0.3)"} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: "0.2em", color: CREAM, marginTop: 16, opacity: live ? 1 : 0.3 }}>SIGN {i + 1}</div>
          </div>
          <div style={{ marginTop: 26, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 22, lineHeight: 1.3, color: CREAM, opacity: p }}>{RECAP[i]}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);
const N5: React.FC<P> = ({ t, a, b }) => {
  const tm: number[] = [];
  RECAP_W.forEach((w, i) => tm.push(AF(w, i ? tm[i - 1] + 0.2 : a, b, 0.12 + i * 0.12)));
  return (
    <AbsoluteFill>
      <Recap t={t} tm={tm} />
      <Big style={{ top: 760, fontSize: 120, color: CREAM, opacity: ramp(t, a, a + 0.3) * (1 - ramp(t, tm[0] - 0.2, tm[0] + 0.2)) }}>Seven signs.</Big>
    </AbsoluteFill>
  );
};
// "Every one of them was seen by someone. Not one of them was enough on its own."
const N6: React.FC<P> = ({ t, a, b }) => {
  const no = AF("Not one", a, b, 0.5), en = AF("enough", a, b, 0.75);
  return (
    <AbsoluteFill>
      <Recap t={t} tm={Array(7).fill(a - 10)} join={en} />
      <Say t={t} text="Every one of them was seen by someone." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 800, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: CREAM, opacity: 1 - ramp(t, no - 0.3, no) }} />
      {t >= no && <div style={{ position: "absolute", left: 0, width: 1920, top: 790, textAlign: "center", fontFamily: NARROW, fontSize: 100, color: CREAM, opacity: ramp(t, no, no + 0.3) }}>Not one was enough on its own.</div>}
    </AbsoluteFill>
  );
};
// "So, which sign would you have caught? Tell me in the comments."
const N7: React.FC<P> = ({ t, a, b }) => {
  const tc = AF("comments", a, b, 0.75);
  const txt = "Sign #", n = Math.floor(Math.max(0, t - tc - 0.6) * 10);
  return (
    <AbsoluteFill>
      <StageBg />
      <Say t={t} text="So, which sign would you have caught?" after={a} hi={["you"]} style={{ position: "absolute", left: 200, width: 1520, top: 240, textAlign: "center", fontFamily: NARROW, fontSize: 140, color: CREAM, lineHeight: 1.0 }} />
      {t >= tc - 0.2 && (
        <div style={{ position: "absolute", left: 460, top: 700, width: 1000, height: 120, borderRadius: 26, background: "rgba(20,24,30,0.95)", border: "2px solid rgba(246,240,226,0.3)", display: "flex", alignItems: "center", gap: 26, padding: "0 30px", boxSizing: "border-box", opacity: ramp(t, tc - 0.2, tc + 0.2), transform: `translateY(${(1 - ramp(t, tc - 0.2, tc + 0.3)) * 40}px)`, boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: "#3A4250" }} />
          <div style={{ flex: 1, fontFamily: SANS, fontSize: 40, color: n > 0 ? CREAM : "rgba(246,240,226,0.4)" }}>{n > 0 ? txt.slice(0, n) : "Add a comment…"}</div>
          <div style={{ padding: "14px 28px", borderRadius: 40, background: RED, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff" }}>Comment</div>
        </div>
      )}
      <Cursor t={t} show={tc} keys={[[tc, 1500, 1000], [tc + 0.5, 800, 770]]} clicks={[tc + 0.55]} />
    </AbsoluteFill>
  );
};
// "And if any part of this story feels familiar, if someone you love is going through it, or you are, please reach out.
//  In the US, the National Domestic Violence Hotline is 1-800-799-7233. You don't have to wait for all seven signs."
const N8: React.FC<P> = ({ t, a, b }) => {
  const us = AF("US|Hotline", a, b, 0.5), wt = AF("wait", a, b, 0.88);
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="candle" from={3} z0={1.02} z1={1.1} dur={b - a + 1} grade="saturate(0.8) contrast(1.1) brightness(0.55)" />
      <AbsoluteFill style={{ background: "rgba(5,6,8,0.45)" }} />
      <Say t={t} text="please reach out." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 200, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 70, color: CREAM }} />
      {t >= us - 0.3 && (
        <div style={{ position: "absolute", left: 460, top: 360, width: 1000, padding: "44px 50px", borderRadius: 28, background: "rgba(246,240,226,0.96)", textAlign: "center", opacity: ramp(t, us - 0.3, us + 0.2), transform: `translateY(${(1 - ramp(t, us - 0.3, us + 0.3)) * 40}px)`, boxShadow: "0 40px 90px rgba(0,0,0,0.6)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.2em", color: "#444" }}>NATIONAL DOMESTIC VIOLENCE HOTLINE · US</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, color: "#111", marginTop: 16 }}>1-800-799-7233</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: RED, marginTop: 6 }}>thehotline.org</div>
        </div>
      )}
      {t >= wt && <div style={{ position: "absolute", left: 0, width: 1920, top: 800, textAlign: "center", fontFamily: NARROW, fontSize: 84, color: CREAM, opacity: ramp(t, wt, wt + 0.4) }}>You don't have to wait for all seven signs.</div>}
    </AbsoluteFill>
  );
};
// "This is Missed Signs." + the performed end card: the mascot lands, the name wipes in, the cursor clicks Subscribe
const N9: React.FC<P> = ({ t, a, b }) => {
  const lg = a + 0.1, nm = a + 0.6, sb = a + 1.6;
  const subbed = t >= sb + 0.45;
  return (
    <AbsoluteFill style={{ background: "#050608" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(198,43,30,0.22), rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", left: 960 - 170, top: 170, width: 340, height: 340, borderRadius: 170, overflow: "hidden", transform: `scale(${pop(t, lg, 0.5)}) translateY(${(1 - ramp(t, lg, lg + 0.4)) * -80}px)`, opacity: ramp(t, lg, lg + 0.2), boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 0 0 6px rgba(246,240,226,0.15)" }}>
        <Img src={staticFile(ph("brand-mascot.png"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 560, textAlign: "center", clipPath: `inset(0 ${100 - 100 * ramp(t, nm, nm + 0.6)}% 0 0)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, letterSpacing: "0.2em", color: CREAM }}>MISSED SIGNS</div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 700, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: PINK, opacity: ramp(t, nm + 0.5, nm + 0.9) }}>the moments everyone saw, and nobody stopped</div>
      <div style={{ position: "absolute", left: 960 - 190, top: 820, width: 380, height: 100, borderRadius: 50, background: subbed ? "#2A2E36" : RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", opacity: ramp(t, sb - 0.6, sb - 0.2), transform: `scale(${t >= sb + 0.4 && t < sb + 0.6 ? 0.94 : 1})` }}>{subbed ? "Subscribed ✓" : "Subscribe"}</div>
      <Cursor t={t} show={sb - 0.4} keys={[[sb - 0.4, 1500, 1050], [sb + 0.3, 1000, 880], [sb + 2, 1060, 920]]} clicks={[sb + 0.4]} />
    </AbsoluteFill>
  );
};

// ---------- timeline (leads are sentence starts from voice.wav.sents.json) ----------
export type Sc2 = [string, React.FC<P>];
export const SCENES2: Sc2[] = [
  ["Minutes later", F1], ["The officers' cameras", F2], ["She tells them", F3], ["Brian is calm", F4], ["The officers decide", F5], ["Instead, they split", F6],
  ["One officer tells", F7], ["That's sign two", F8], ["A young woman sobbing", F9], ["Months later", F10], ["They didn't properly", F11], ["And he wrote", F12], ["Then he asked", F13],
  ["Because there's one question", G1], ["In many police departments", G2], ["It's on that list", G3], ["Nobody asked Gabby", G4], ["We'll never know", G5],
  ["Two weeks later", H1], ["August 27th", H2], ["A young man is arguing", H3], ["She apologises|She apologizes", H4], ["That's sign three", H5], ["And a behavioural|And a behavioral", H6],
  ["The same day", I1], ["Can you help Stan", I2], ["Stan is Gabby's", I3], ["It's a tiny thing", I4], ["That's sign four", I5],
  ["Two days later, August 29th", J1], ["She later said", J2], ["Police later called", J3], ["That's sign five", J4], ["A man on a road trip", J5],
  ["August 30th", K1], ["No service in Yosemite", K2], ["Yosemite is in California", K3], ["That's sign six", K4], ["The phone kept talking", K5],
  ["September 1st", L1], ["Brian is driving", L2], ["For ten days", L3], ["Brian won't speak", L4], ["That's sign seven", L5], ["The van came home", L6],
  ["The search for Gabby", M1], ["A couple who make", M2], ["On September 19th", M3], ["A few weeks later", M4], ["Think back", M5], ["In October", M6], ["In January", M7],
  ["But Gabby's story", N1], ["Her parents pushed", N2], ["In 2023", N3], ["Now, at every", N4], ["Seven signs.", N5], ["Every one of them", N6], ["So, which sign", N7],
  ["And if any part", N8], ["This is Missed Signs", N9],
];
// chapter cards (each has a 1.25 s pause before its line in the voice)
export const CHAPTERS2: [string, string, string][] = [
  ["Minutes later", "SIGN 02", "The Police Camera"], ["Because there's one question", "THE QUESTION", "Nobody Asked"], ["Two weeks later", "SIGN 03", "The Restaurant"],
  ["The same day", "SIGN 04", "One Word"], ["Two days later, August 29th", "SIGN 05", "The Hitchhiker"], ["August 30th", "SIGN 06", "No Service"],
  ["September 1st", "SIGN 07", "The Van Comes Home"], ["The search for Gabby", "THE ANSWERS", "What Happened"], ["But Gabby's story", "AFTER", "What Changed"],
];
