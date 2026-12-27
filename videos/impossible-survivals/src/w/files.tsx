// The channel's signature: the SURVIVAL FILE. Each chapter closes with that survivor's case file (a panel from their story,
// three real numbers from the script counting up, a red SURVIVED stamp). In the ending the seven files pin onto a case board,
// the camera pulls back to show all of them joined by red string, and the one small thing each kept doing is stamped on.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { back, count, CREAM, ease, GOLD, INK, RED } from "./md";

type Stat = { label: string; v?: number; dec?: number; pre?: string; unit?: string; text?: string };
export type FileData = { key: string; num: string; name: string; where: string; stats: Stat[] };
export const FILES: FileData[] = [
  { key: "mauro", num: "#7", name: "MAURO PROSPERI", where: "SAHARA · 1994", stats: [{ label: "THE RACE", v: 250, unit: " KM" }, { label: "FOUND ON DAY", v: 9 }, { label: "ENDED UP IN", text: "ALGERIA" }] },
  { key: "poon", num: "#6", name: "POON LIM", where: "ATLANTIC · 1942", stats: [{ label: "DAYS ALONE AT SEA", v: 133 }, { label: "THE RAFT", v: 2.5, dec: 1, unit: " M" }, { label: "FOUND BY", text: "3 FISHERMEN" }] },
  { key: "beck", num: "#5", name: "BECK WEATHERS", where: "EVEREST · 1996", stats: [{ label: "THE STORM KILLED", v: 8 }, { label: "TOLD HE WAS", text: "DEAD" }, { label: "WALKED BACK", text: "ALONE" }] },
  { key: "juliane", num: "#4", name: "JULIANE KOEPCKE", where: "AMAZON · 1971", stats: [{ label: "THE FALL", v: 3000, unit: " M" }, { label: "DAYS WALKING", v: 9 }, { label: "SURVIVORS", v: 1, unit: " OF 92" }] },
  { key: "anna", num: "#3", name: "ANNA BÅGENHOLM", where: "NORWAY · 1999", stats: [{ label: "UNDER THE ICE", v: 80, unit: " MIN" }, { label: "BODY TEMPERATURE", v: 13.7, dec: 1, unit: "°C" }, { label: "WOKE UP AFTER", v: 10, unit: " DAYS" }] },
  { key: "harrison", num: "#2", name: "HARRISON OKENE", where: "ATLANTIC · 2013", stats: [{ label: "DEPTH", v: 30, unit: " M" }, { label: "IN THE DARK", v: 60, unit: " HOURS" }, { label: "CREWMATES LOST", v: 11 }] },
  { key: "tsutomu", num: "#1", name: "TSUTOMU YAMAGUCHI", where: "JAPAN · 1945", stats: [{ label: "ATOMIC BOMBS", v: 2 }, { label: "DISTANCE, BOTH TIMES", v: 3, unit: " KM" }, { label: "LIVED TO", v: 93 }] },
];
const fmt = (s: Stat, t: number, at: number) => s.text ?? `${s.pre ?? ""}${Number(count(t, at, at + 1.0, 0, s.v!, s.dec)).toLocaleString("en-US", { minimumFractionDigits: s.dec ?? 0 })}${s.unit ?? ""}`;

/** one file card, 760x980, laid out in its own pixels; t = seconds since it started opening (big t = fully shown) */
export const FileCard: React.FC<{ d: FileData; t: number; stampAt?: number; verb?: string; verbT?: number }> = ({ d, t, stampAt = 2.6, verb, verbT = -9 }) => {
  const st = back((t - stampAt) / 0.3); const vb = back(verbT / 0.3);
  return <div style={{ position: "relative", width: 760, height: 980 }}>
    <div style={{ position: "absolute", left: 40, top: 0, width: 260, height: 70, background: "#d9c79c", border: `6px solid ${INK}`, borderBottom: "none", borderRadius: "18px 18px 0 0", fontFamily: "Anton", fontSize: 34, color: INK, padding: "12px 22px" }}>SURVIVAL FILE</div>
    <div style={{ position: "absolute", left: 0, top: 64, width: 760, height: 916, background: "#e8dcb8", border: `6px solid ${INK}`, borderRadius: 18, boxShadow: `14px 14px 0 ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", right: 26, top: 18, fontFamily: "Anton", fontSize: 92, color: INK, opacity: 0.9 }}>{d.num}</div>
      <div style={{ position: "absolute", left: 30, top: 30, width: 520, height: 330, border: `6px solid ${INK}`, overflow: "hidden", background: "#222", transform: "rotate(-1.5deg)" }}>
        <Img src={staticFile(`files/${d.key}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.04 * Math.min(1, t / 4)})` }} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 390, fontFamily: "Anton", fontSize: 64, color: INK, lineHeight: 1 }}>{d.name}</div>
      <div style={{ position: "absolute", left: 32, top: 466, fontFamily: "Anton", fontSize: 34, color: RED, letterSpacing: 2 }}>{d.where}</div>
      {d.stats.map((s, i) => { const at = 0.5 + i * 0.45; const k = ease((t - at) / 0.35);
        return <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 540 + i * 118, height: 100, borderTop: `4px dashed ${INK}55`, opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
          <div style={{ fontFamily: "Anton", fontSize: 30, color: "#5a4a3a", marginTop: 10 }}>{s.label}</div>
          <div style={{ fontFamily: "Anton", fontSize: 56, color: INK, lineHeight: 1 }}>{fmt(s, t, at)}</div></div>; })}
      {t > stampAt ? <div style={{ position: "absolute", right: 34, top: 600, transform: `rotate(-14deg) scale(${2.3 - 1.3 * st})`, opacity: Math.min(1, (t - stampAt) / 0.12), border: `10px solid ${RED}`, borderRadius: 14, padding: "8px 24px", fontFamily: "Anton", fontSize: 76, color: RED, mixBlendMode: "multiply" }}>SURVIVED</div> : null}
      {verb && verbT > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 390, textAlign: "center", transform: `rotate(6deg) scale(${2.2 - 1.2 * vb})`, opacity: Math.min(1, verbT / 0.12) }}>
        <span style={{ background: GOLD, border: `8px solid ${INK}`, padding: "6px 28px", fontFamily: "Anton", fontSize: 96, color: INK, boxShadow: `10px 10px 0 ${INK}` }}>{verb}</span></div> : null}
    </div>
  </div>;
};

/** overlay at the end of a chapter: the file slides in from the right with a tilt that settles, holds, slides out */
export const SurvivalFile: React.FC<{ T: number; a: number; b: number; i: number }> = ({ T, a, b, i }) => {
  if (T < a || T > b + 0.4) return null;
  const t = T - a; const k = ease(t / 0.6); const out = ease((T - b) / 0.4);
  return <AbsoluteFill style={{ perspective: 1800 }}>
    <AbsoluteFill style={{ background: `linear-gradient(90deg, transparent 40%, rgba(0,0,0,${0.55 * k * (1 - out)}))` }} />
    <div style={{ position: "absolute", left: 1180, top: 70, transformOrigin: "0 0", transform: `translateX(${(1 - k) * 700 + out * 800}px) rotateY(${(1 - k) * -28}deg) rotate(${(1 - k) * 8 + 2}deg) scale(0.92)` }}>
      <FileCard d={FILES[i]} t={t} stampAt={2.2} />
    </div>
  </AbsoluteFill>;
};

/** the ending: seven files pin onto a case board one by one (camera on each), then the pull-back to the whole board */
const POS: [number, number][] = [[0, 0], [900, 70], [1800, -30], [2700, 50], [450, 1130], [1350, 1180], [2250, 1110]];
const BW = 3460, BH = 2160;
export const mdCaseBoard = (lines: number[], pullAt: number, verbsAt: number[], dur: number) => (t: number) => {
  const rot = [-3, 2, -2, 3, -1.5, 2.5, -2.5];
  const focus = (i: number) => ({ x: POS[i][0] + 360, y: POS[i][1] + 560, s: 0.76 });
  let cam = focus(0);
  for (let i = 1; i < 7; i++) if (t >= lines[i] - 0.35) { const u = ease((t - lines[i] + 0.35) / 0.55); const a = focus(i - 1), b = focus(i); cam = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: 0.82 - 0.12 * Math.sin(u * Math.PI) }; }
  const pu = ease((t - pullAt) / 1.6); const whole = { x: BW / 2, y: BH / 2 + 40, s: Math.min(1860 / BW, 1030 / BH) };
  const c = { x: cam.x + (whole.x - cam.x) * pu, y: cam.y + (whole.y - cam.y) * pu, s: cam.s + (whole.s - cam.s) * pu };
  const VERB = ["WALKING", "FISHING", "GETTING UP", "WALKING", "BREATHING", "BREATHING", "GETTING UP"]; const vIdx = [0, 1, 3, 2, 3, 2, 3];
  const string = ease((t - pullAt - 1.2) / 1.4);
  return <AbsoluteFill style={{ background: "#14110d", overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 50% 45%, ${GOLD}22, transparent 70%)` }} />
    <div style={{ position: "absolute", left: 960, top: 540, width: BW, height: BH, transformOrigin: "0 0", transform: `scale(${c.s}) translate(${-c.x}px, ${-c.y}px)` }}>
      <div style={{ position: "absolute", left: -300, top: -260, width: BW + 600, height: BH + 520, background: "#3b2d1f", backgroundImage: "radial-gradient(rgba(0,0,0,0.25) 3px, transparent 4px), radial-gradient(rgba(255,220,160,0.06) 2px, transparent 3px)", backgroundSize: "26px 26px, 17px 17px", border: `24px solid ${INK}` }} />
      <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {POS.slice(0, 6).map((p, i) => { const q = POS[i + 1]; const x1 = p[0] + 380, y1 = p[1] + 60, x2 = q[0] + 380, y2 = q[1] + 60; const k = Math.min(1, Math.max(0, string * 6 - i));
          return <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 90} ${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}`} fill="none" stroke={RED} strokeWidth={9} opacity={k > 0 ? 1 : 0} />; })}
      </svg>
      {FILES.map((d, i) => { const at = lines[i]; if (t < at - 0.1) return null; const k = back((t - at) / 0.45);
        const vt = t - verbsAt[vIdx[i]];
        return <div key={d.key} style={{ position: "absolute", left: POS[i][0], top: POS[i][1], transform: `rotate(${rot[i]}deg) scale(${0.6 + 0.4 * k}) translateY(${(1 - Math.min(1, k)) * -120}px)`, opacity: Math.min(1, (t - at + 0.1) / 0.2), transformOrigin: "380px 60px" }}>
          <FileCard d={d} t={Math.max(0, t - at) + 1.2} stampAt={9e9} verb={VERB[i]} verbT={vt} />
          <div style={{ position: "absolute", left: 356, top: 40, width: 48, height: 48, borderRadius: 24, background: RED, border: `5px solid ${INK}`, boxShadow: "4px 6px 0 rgba(0,0,0,0.5)" }} />
        </div>; })}
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
    <AbsoluteFill style={{ opacity: interpolate(t, [dur - 0.01, dur], [0, 0]) }} />
  </AbsoluteFill>;
};
export { CREAM };
