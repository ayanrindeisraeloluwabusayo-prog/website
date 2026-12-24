// Test 2 (16:9, 24 fps): the first 2:24 of the YouTube version (Script 3: cold open + start of Chapter 1),
// built exactly as the full video will be. Voice: our own storyteller voice 1, directed (test2/voice.txt).
// Every cue is timed from test2/voice.wav.words.json. A 1.6 s gap was added at 98.9 s for the chapter card,
// so after the card the scenes use u = t - 1.6 (voice time).
// Looks: A = 3D reconstruction (media/shot_t2*.mp4), B = evidence wall, C = serif cinema, D = isometric miniature.
// Sound (Freesound effects under the voice, no music) is mixed afterwards by test2/mix.py.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import { useCurrentFrame } from "remotion";
import { FPS } from "./Sample";
import {
  Bars, BlueGrade, Board, CREAM, Card, Clip, Diorama, Flash, GOLD, Grain, INK, NARROW, Polaroid, RED, RedString, SANS, SERIF, Silhouette,
  Small, Static, TYPE, Typed, Vig, W, cam, clamp, on, pop, ramp, words,
} from "./Mix";
import { Box, Callout, Fig, P, Pin, ransom } from "./Styles";

export const T2_FRAMES = Math.round(144.5 * FPS);
const GAP = 1.6;

// a 3D shot that starts at its own beginning when its scene starts
export const Vid: React.FC<{ name: string; from?: number; rate?: number; style?: React.CSSProperties }> = ({ name, from = 0, rate = 1, style }) => (
  <OffthreadVideo src={staticFile(`media/shot_${name}.mp4`)} muted startFrom={Math.round(from * FPS)} playbackRate={rate}
    style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
);
// a scene: mounted only in its window, inside a Sequence so its videos start at 0
export const Sc: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f0 = Math.round(a * FPS), f1 = Math.round(b * FPS);
  return <Sequence from={f0} durationInFrames={f1 - f0} layout="none">{children}</Sequence>;
};
// iso camera: focus point (screen px) and zoom
export const isoCam = (fx: number, fy: number, z: number) => `translate(960 540) scale(${z}) translate(${-fx} ${-fy})`;

export const T2: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sc a={0} b={5.74}><A1 t={t} /></Sc>
      <Sc a={5.74} b={13.76}><A3 t={t} /></Sc>
      <Sc a={13.76} b={16.14}><A4 t={t} /></Sc>
      <Sc a={16.14} b={21.0}><A5 t={t} /></Sc>
      <Sc a={21.0} b={28.6}><A6 t={t} /></Sc>
      <Sc a={28.6} b={30.6}><A7 t={t} /></Sc>
      <Sc a={30.6} b={35.74}><A8 t={t} /></Sc>
      <Sc a={35.74} b={38.34}><A9 t={t} /></Sc>
      <Sc a={38.34} b={43.64}><A10 t={t} /></Sc>
      <Sc a={43.64} b={45.78}><A11 t={t} /></Sc>
      <Sc a={45.78} b={49.22}><A12 t={t} /></Sc>
      <Sc a={49.22} b={56.9}><A13 t={t} /></Sc>
      <Sc a={56.9} b={59.0}><A14 t={t} /></Sc>
      <Sc a={59.0} b={68.1}><A15 t={t} /></Sc>
      <Sc a={68.1} b={77.5}><A16 t={t} /></Sc>
      <Sc a={77.5} b={81.76}><A17 t={t} /></Sc>
      <Sc a={81.76} b={92.55}><A18 t={t} /></Sc>
      <Sc a={92.55} b={98.9}><A19 t={t} /></Sc>
      <Sc a={98.9} b={101.33}><A20 t={t} /></Sc>
      <Sc a={101.33} b={104.72}><B1 u={t - GAP} /></Sc>
      <Sc a={104.72} b={111.24}><B2 u={t - GAP} /></Sc>
      <Sc a={111.24} b={116.3}><B3 u={t - GAP} /></Sc>
      <Sc a={116.3} b={144.5}><B4 u={t - GAP} /></Sc>
      {/* cuts that carry a hit */}
      <Flash t={t} a={5.74} d={0.22} />
      <Sc a={16.06} b={16.2}><Static t={t} a={16.06} b={16.2} from={1} /></Sc>
      <Flash t={t} a={25.5} d={0.35} />
      <Sc a={30.52} b={30.66}><Static t={t} a={30.52} b={30.66} from={2} /></Sc>
      <Flash t={t} a={45.78} d={0.4} c="#C62B1E" />
      <Sc a={81.7} b={81.84}><Static t={t} a={81.7} b={81.84} from={3} /></Sc>
      <Sc a={92.55} b={92.85}><Static t={t} a={92.55} b={92.85} from={1} /></Sc>
      <Flash t={t} a={113.56} d={0.3} />
      <Grain t={t} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the cold open
// 0-5.74  "You're at home, and the TV is on. It's September, 1978."  A living-room TV switches on, we push into it.
const A1: React.FC<{ t: number }> = ({ t }) => {
  const tvIn = ramp(t, 0.05, 0.6), power = ramp(t, 1.3, 1.55);
  const push = interpolate(t, [2.5, 3.15], [1, 3.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * x });
  const full = ramp(t, 2.95, 3.2);
  const sep = ramp(t, 2.94, 3.3), yr = pop(t, 3.48, 0.45);
  return (
    <AbsoluteFill style={{ background: "#07060A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 18% 30%, rgba(255,170,90,0.10), rgba(0,0,0,0) 45%)" }} />
      <AbsoluteFill style={{ opacity: tvIn * (1 - full), transform: `scale(${push * (0.97 + 0.03 * tvIn)})`, transformOrigin: "880px 440px" }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 46% 42%, rgba(120,150,255,${0.22 * power}), rgba(0,0,0,0) 50%)` }} />
        <div style={{ position: "absolute", left: 560, top: 190, width: 800, height: 600, borderRadius: 40, background: "linear-gradient(160deg,#4A3020,#241509)",
          boxShadow: `0 50px 120px rgba(0,0,0,0.85), 0 0 ${160 * power}px rgba(120,150,255,${0.32 * power})` }}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 560, height: 420, borderRadius: 50, overflow: "hidden", background: "#0B0C10", boxShadow: "inset 0 0 50px rgba(0,0,0,0.9)" }}>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(${50 * (1 - power)}% 0 ${50 * (1 - power)}% 0)`, filter: "saturate(0.8) contrast(1.1)" }}>
              {t > 1.3 && <Vid name="t2wide" rate={0.85} />}
              {on(t, 1.5, 1.9) && <AbsoluteFill style={{ opacity: 0.85 }}><Clip src="media/static.mp4" from={2} /></AbsoluteFill>}
            </div>
            {power > 0 && power < 1 && <div style={{ position: "absolute", left: 0, top: 206, width: 560, height: 8, background: "#fff", boxShadow: "0 0 30px #fff" }} />}
            <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.16), rgba(0,0,0,0) 45%)" }} />
          </div>
          {[120, 240].map((y) => <div key={y} style={{ position: "absolute", left: 650, top: y, width: 90, height: 90, borderRadius: 45, background: "#1C1008", boxShadow: "inset 0 0 0 8px #6E5033" }} />)}
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 645, top: 380 + i * 18, width: 100, height: 6, borderRadius: 3, background: "#1C1008" }} />)}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 880, width: 1920, textAlign: "center", opacity: tvIn * (1 - ramp(t, 2.4, 2.6)) }}>
        <Small style={{ color: "#8C93B8" }}>{words(t, [["You're", 0.0], ["at", 0.18], ["home", 0.3]])}</Small>
      </div>
      {/* inside the TV: the studio, full frame */}
      {full > 0 && (
        <AbsoluteFill style={{ opacity: full }}>
          <AbsoluteFill style={{ filter: "saturate(0.85) contrast(1.08)" }}><Vid name="t2wide" from={1.4} rate={0.85} /></AbsoluteFill>
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 2px, rgba(0,0,0,0) 2px 5px)", opacity: 1 - ramp(t, 3.3, 4.2) }} />
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: "0.5em", color: CREAM, opacity: sep, transform: `translateY(${(1 - sep) * 20}px)` }}>SEPTEMBER</div>
            <div style={{ fontFamily: NARROW, fontSize: 380, color: GOLD, lineHeight: 0.95, transform: `scale(${yr})`, opacity: yr > 0 ? 1 : 0, textShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>1978</div>
          </AbsoluteFill>
          <Bars />
        </AbsoluteFill>
      )}
      <Vig o={0.65} />
    </AbsoluteFill>
  );
};

// 5.74-13.76  D: "A young woman is sitting on a stool. On the other side of a wall are three men she can't see. She asks them questions."
const A3: React.FC<{ t: number }> = ({ t }) => {
  const z = interpolate(t, [5.74, 13.76], [1.0, 1.1]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1C2340, #0A0C18 75%)" }}>
      <Diorama t={t} plat={5.6} stripes={5.66} woman={6.18} wall={9.2} men={[9.78, 9.96, 10.14]} cam={z} sight={10.6} wallHi={10.6} cards={12.3} />
      <svg width={1920} height={1080} style={{ position: "absolute", transform: `scale(${z})`, transformOrigin: "52% 50%" }}>
        {t > 6.4 && <g opacity={ramp(t, 6.4, 6.7)}><Callout from={P(-2.6, -0.4, 2.2)} to={[520, 560]} text="A YOUNG WOMAN" /></g>}
        {t > 9.9 && <g opacity={ramp(t, 9.9, 10.2)}><Callout from={P(1.9, -0.5, 2.3)} to={[1560, 330]} text="THREE MEN" red /></g>}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 860 }}>
        <Small style={{ color: "#9AA3C8" }}>Television studio · Los Angeles</Small>
        <div style={{ fontFamily: SERIF, fontSize: 70, color: CREAM, marginTop: 8, height: 90 }}>
          {t < 11.7 ? words(t, [["Three", 9.78], ["men", 10.14], ["she", 10.4], ["can't", 10.6], ["see.", 10.88]])
            : <>{words(t, [["She", 11.84], ["asks", 12.02], ["them", 12.28]])}<W t={t} a={12.54} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 92 }}>questions.</W></>}
        </div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// 13.76-16.14  A: "They make the audience laugh."
const A4: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Vid name="t2wide" from={0.6} />
    <OnAir t={t} a={13.9} />
    <div style={{ position: "absolute", left: 150, bottom: 170, fontFamily: SERIF, fontSize: 72, color: CREAM, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>
      {words(t, [["They", 13.76], ["make", 14.04], ["the", 14.26], ["audience", 14.44]])}
      <W t={t} a={14.88} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 104 }}>laugh.</W>
    </div>
    <Bars />
    <Vig o={0.4} />
  </AbsoluteFill>
);
export const OnAir: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <div style={{ position: "absolute", right: 120, top: 140, display: "flex", alignItems: "center", gap: 14, background: "rgba(0,0,0,0.5)", padding: "10px 20px", borderRadius: 4,
    border: `2px solid ${RED}`, opacity: ramp(t, a, a + 0.3) }}>
    <div style={{ width: 18, height: 18, borderRadius: 9, background: Math.floor(t * 2) % 2 ? "#FF3B2A" : "#6E1A12" }} />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: "#fff" }}>ON AIR</div>
  </div>
);

// 16.14-21.0  C: "And then she makes her choice. Bachelor number one."  Three doors; a spotlight hunts, then lands on No. 1.
const A5: React.FC<{ t: number }> = ({ t }) => {
  const sx = cam(t, [[16.9, 1460, 0, 1], [17.5, 1460, 0, 1], [18.0, 960, 0, 1], [18.5, 460, 0, 1], [19.0, 760, 0, 1], [19.5, 560, 0, 1]])[0];
  const lit = ramp(t, 19.5, 19.7);
  const spot = ramp(t, 16.8, 17.2);
  return (
    <AbsoluteFill style={{ background: "#0B0810" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${sx}px 470px, rgba(255,226,160,${0.34 * spot}), rgba(0,0,0,0) 300px)` }} />
      {[0, 1, 2].map((i) => {
        const a = 16.2 + i * 0.12, p = pop(t, a, 0.4), x = 360 + i * 500;
        const one = i === 0;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 200, width: 400, height: 560, transform: `scale(${p}) translateY(${one ? -14 * lit : 0}px)`, opacity: p > 0 ? (one ? 1 : 1 - 0.6 * lit) : 0,
            background: one && lit > 0 ? `linear-gradient(180deg, ${GOLD}, #C9921A)` : "linear-gradient(180deg,#3A2E4C,#221A2E)", border: `3px solid ${one && lit > 0 ? GOLD : "#5A4A70"}`,
            boxShadow: one ? `0 0 ${120 * lit}px rgba(243,194,29,0.55), 0 30px 60px rgba(0,0,0,0.6)` : "0 30px 60px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: NARROW, fontSize: 360, color: one && lit > 0 ? INK : "#8E7FA8", lineHeight: 1 }}>{i + 1}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: 820, width: 1920, textAlign: "center", fontFamily: SERIF, fontSize: 64, color: CREAM, height: 120 }}>
        {t < 19.4 ? words(t, [["And", 16.14], ["then", 16.42], ["she", 16.56], ["makes", 16.74], ["her", 16.96], ["choice.", 17.14]])
          : <div style={{ display: "inline-block", transform: `scale(${pop(t, 19.56)})` }}>{ransom("BACHELOR No. 1", 3)}</div>}
      </div>
      <Vig o={0.55} />
    </AbsoluteFill>
  );
};

// 21.0-28.6  A: push on Bachelor No. 1. "He's handsome. He's quick. The host calls him a successful photographer. The audience claps."
const A6: React.FC<{ t: number }> = ({ t }) => {
  const line = (w: string, a: number, gold = false, size = 118) => {
    const p = ramp(t, a, a + 0.35);
    return <div style={{ fontFamily: NARROW, fontSize: size, lineHeight: 1.0, color: gold ? GOLD : CREAM, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, filter: `blur(${(1 - p) * 8}px)` }}>{w}</div>;
  };
  const sign = ramp(t, 27.3, 27.4);
  return (
    <AbsoluteFill>
      <Vid name="t2push" from={0.4} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 58%)" }} />
      <div style={{ position: "absolute", left: 150, top: 230 }}>
        <Small style={{ color: "#E7C9A9", opacity: ramp(t, 21.0, 21.3) }}>Bachelor No. 1</Small>
        <div style={{ width: 110 * ramp(t, 21.1, 21.6), height: 3, background: RED, marginTop: 18, marginBottom: 30 }} />
        {line("Handsome.", 21.54)}
        {line("Quick.", 23.04)}
        <div style={{ height: 30 }} />
        <Small style={{ color: "#E7C9A9", opacity: ramp(t, 24.16, 24.4), fontSize: 24 }}>The host calls him</Small>
        <div style={{ height: 10 }} />
        {line("a successful", 25.06, true, 96)}
        {line("photographer.", 25.5, true, 96)}
      </div>
      {/* the studio's APPLAUSE sign lights up */}
      <div style={{ position: "absolute", right: 130, top: 140, padding: "12px 30px", border: `3px solid ${sign ? "#FF5A3A" : "#3A1A14"}`, borderRadius: 6,
        background: sign ? "rgba(255,70,40,0.18)" : "rgba(0,0,0,0.4)", boxShadow: sign ? "0 0 60px rgba(255,80,40,0.6)" : "none",
        fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.22em", color: sign ? "#FFD2C2" : "#4A2A22", opacity: ramp(t, 26.8, 27.1) }}>APPLAUSE</div>
      <Bars />
      <Vig o={0.45} />
    </AbsoluteFill>
  );
};

// 28.6-30.6  C: "She smiles."
const A7: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <BlueGrade zoom={interpolate(t, [28.6, 30.6], [1.15, 1.22])} blur={5} side={0.5}><Vid name="t2wide" from={2.2} /></BlueGrade>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 220, color: "#fff", opacity: ramp(t, 28.62, 29.1), transform: `translateY(${(1 - ramp(t, 28.62, 29.2)) * 30}px)`,
        letterSpacing: `${0.04 * (1 - ramp(t, 28.62, 30.0))}em` }}>She smiles.</div>
    </AbsoluteFill>
    <Vig o={0.55} />
  </AbsoluteFill>
);

// 30.6-35.74  D: "Remember when a dating show was just three chairs, a wall, and a list of cheeky questions?"
const A8: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #241B33, #0B0910 75%)" }}>
    <Diorama t={t} plat={-9} stripes={-9} woman={-9} wall={-9} men={[-9, -9, -9]} cam={interpolate(t, [30.6, 35.74], [1.12, 1.0])}
      stoolHi={[32.04, 32.16, 32.28]} wallHi={33.18} cards={33.92} />
    <div style={{ position: "absolute", left: 90, top: 100 }}>
      <Small style={{ color: "#B9A9D0" }}>{words(t, [["Remember", 30.62], ["when…", 30.9]])}</Small>
    </div>
    <div style={{ position: "absolute", left: 90, top: 860, fontFamily: SERIF, fontSize: 64, color: CREAM }}>
      {words(t, [["Three chairs,", 32.04], ["a wall,", 33.18], ["and a list of", 33.74]])}
      <W t={t} a={34.28} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 84 }}>cheeky questions?</W>
    </div>
    <Vig o={0.5} />
  </AbsoluteFill>
);

// 35.74-38.34  B: "That show was The Dating Game."  Cut-out letters and the TV listing.
const A9: React.FC<{ t: number }> = ({ t }) => {
  const [x, y, z] = cam(t, [[35.74, 1060, 640, 0.9], [38.34, 1090, 650, 0.97]]);
  return (
    <AbsoluteFill>
      <Board w={2400} h={1400} x={x} y={y} z={z}>
        <div style={{ position: "absolute", left: 260, top: 300 }}>
          <div style={{ fontFamily: TYPE, fontSize: 40, color: "#F4EEDF", marginBottom: 24, opacity: ramp(t, 35.8, 36.1) }}>THE SHOW:</div>
          {t > 36.5 && <div style={{ transform: `scale(${pop(t, 36.5)})`, transformOrigin: "0 50%" }}>{ransom("THE DATING GAME", 5)}</div>}
        </div>
        <Card x={1180} y={700} w={760} rot={2.5} t={t} a={36.0} bg="#E9DFC4">
          <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 34, color: INK, borderBottom: "3px solid #16130F", paddingBottom: 8, marginBottom: 18 }}>TELEVISION · TONIGHT</div>
          <div style={{ fontFamily: TYPE, fontSize: 40, color: INK, lineHeight: 1.4 }}>
            <Typed t={t} a={36.3} text={"THE DATING GAME"} /><br />
            <Typed t={t} a={37.0} text={"aired Sept. 13, 1978"} cps={22} style={{ background: t > 38.0 ? GOLD : "transparent" }} />
          </div>
        </Card>
        <Pin x={1560} y={715} c="#2A57C9" />
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// 38.34-43.64  C: "And what nobody in that studio knew, not her, not the host, not the crew, not the people watching at home,"
const A10: React.FC<{ t: number }> = ({ t }) => {
  const items: [string, number][] = [["not her,", 40.32], ["not the host,", 40.86], ["not the crew,", 41.52], ["not the people watching at home,", 42.14]];
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [38.34, 43.64], [1.05, 1.18])} blur={4} side={0.85}><Vid name="t2wide" from={0} rate={0.8} /></BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 210 }}>
        <div style={{ fontFamily: SANS, fontSize: 62, color: "#fff", letterSpacing: "-0.02em" }}>
          {words(t, [["What", 38.5], ["nobody", 38.64], ["in", 38.94], ["that", 39.28], ["studio", 39.4]])}
        </div>
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: GOLD, lineHeight: 1 }}>{words(t, [["knew,", 39.74]])}</div>
        <div style={{ marginTop: 30 }}>
          {items.map(([s, a], i) => {
            const p = ramp(t, a, a + 0.3);
            return <div key={i} style={{ fontFamily: SERIF, fontSize: 56, color: i === 3 ? "#fff" : "#C9D6FF", opacity: p, transform: `translateX(${(1 - p) * -30}px)`, lineHeight: 1.3 }}>{s}</div>;
          })}
        </div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// 43.64-45.78  A: "is that the man she just picked"  A target bracket closes on him.
const A11: React.FC<{ t: number }> = ({ t }) => {
  const b = ramp(t, 44.1, 44.5);
  const s = 1.4 - 0.4 * b;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "contrast(1.15) brightness(0.8) saturate(0.7)" }}><Vid name="t2push" from={6.2} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 58% 48%, rgba(0,0,0,0) 20%, rgba(0,0,0,0.75) 70%)" }} />
      {b > 0 && (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <g transform={`translate(1110 520) scale(${s})`} opacity={b} stroke={RED} strokeWidth={6} fill="none">
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => <path key={i} d={`M${sx * 230},${sy * 300 - sy * 70} L${sx * 230},${sy * 300} L${sx * 230 - sx * 70},${sy * 300}`} />)}
          </g>
        </svg>
      )}
      <div style={{ position: "absolute", left: 150, bottom: 170, fontFamily: SANS, fontSize: 56, color: "#fff" }}>
        {words(t, [["is", 43.64], ["that", 43.88], ["the", 44.06]])}<W t={t} a={44.18} style={{ color: "#FF6A55", fontWeight: 700 }}>man</W>{words(t, [["she", 44.4], ["just", 44.58], ["picked…", 44.76]])}
      </div>
      <Bars />
    </AbsoluteFill>
  );
};

// 45.78-49.22  C: "had already killed at least five women."
const A12: React.FC<{ t: number }> = ({ t }) => {
  const five = pop(t, 47.24, 0.45);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [45.78, 49.22], [1.25, 1.38])} blur={3} side={0.9}>
        <Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 40%" }} />
      </BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 190 }}>
        <div style={{ fontFamily: SANS, fontSize: 58, color: "#fff", letterSpacing: "-0.02em" }}>
          {words(t, [["had", 45.78], ["already", 45.88], ["killed", 46.12], ["at", 46.48], ["least", 47.08]])}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: -10 }}>
          <div style={{ fontFamily: NARROW, fontSize: 560, color: GOLD, lineHeight: 0.95, transform: `scale(${five})`, transformOrigin: "30% 80%", opacity: five > 0 ? 1 : 0 }}>5</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: "#fff", marginLeft: 30, opacity: ramp(t, 47.62, 47.9), transform: `translateY(${(1 - ramp(t, 47.62, 47.9)) * 30}px)` }}>women.</div>
        </div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// 49.22-56.9  A: "And he was sitting there under the studio lights on national television. Completely free."
const A13: React.FC<{ t: number }> = ({ t }) => {
  const free = ramp(t, 55.22, 55.55);
  return (
    <AbsoluteFill>
      <Vid name="t2wide" rate={0.58} />
      <OnAir t={t} a={49.4} />
      <div style={{ position: "absolute", left: 150, bottom: 170, overflow: "hidden" }}>
        <div style={{ transform: `translateX(${(1 - ramp(t, 51.7, 52.1)) * -110}%)`, background: CREAM, padding: "14px 26px", display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: RED, letterSpacing: "0.08em" }}>LIVE</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: INK }}>National television · 1978</div>
        </div>
      </div>
      {t > 54.7 && (
        <div style={{ position: "absolute", left: 1040, top: 260 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", color: "#E7C9A9", opacity: ramp(t, 54.74, 55.0) }}>COMPLETELY</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 300, color: CREAM, lineHeight: 0.9, opacity: free, transform: `scale(${1.15 - 0.15 * free})`, transformOrigin: "0 50%",
            textShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>free.</div>
          <div style={{ width: 300 * free, height: 4, background: RED, marginTop: 10 }} />
        </div>
      )}
      <Bars />
      <Vig o={0.4} />
    </AbsoluteFill>
  );
};

// 56.9-59.0  C: "Here's what makes it worse."
const A14: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#08070B", alignItems: "center", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
      <div style={{ fontFamily: SANS, fontSize: 64, color: "#fff" }}>{words(t, [["Here's", 56.9], ["what", 57.42], ["makes", 57.56], ["it", 57.76]])}</div>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 240, color: RED, transform: `scale(${pop(t, 57.98)})`, opacity: t > 57.98 ? 1 : 0 }}>worse.</div>
    </div>
    <Vig o={0.6} />
  </AbsoluteFill>
);

// 59.0-68.1  B: "He'd been caught before, seven years earlier. His face had been on an FBI wanted poster. He'd been to prison. Twice."
const A15: React.FC<{ t: number }> = ({ t }) => {
  const [x, y, z] = cam(t, [[59.0, 700, 640, 1.0], [61.4, 740, 650, 1.05], [62.0, 1620, 700, 0.95], [64.8, 1640, 700, 1.02], [65.4, 1200, 680, 0.72], [68.1, 1200, 680, 0.76]]);
  const bars1 = ramp(t, 65.6, 65.78), bars2 = ramp(t, 66.95, 67.1);
  return (
    <AbsoluteFill>
      <Board w={2600} h={1500} x={x} y={y} z={z}>
        <Card x={300} y={420} w={720} rot={-2} t={t} a={59.1}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: INK, lineHeight: "52px" }}>
            <Typed t={t} a={59.3} text={"1971"} cps={10} /><br />
            <Typed t={t} a={59.6} text={"ARRESTED"} cps={18} />
          </div>
        </Card>
        {t > 60.06 && (
          <div style={{ position: "absolute", left: 300, top: 760, transform: `scale(${pop(t, 60.06)}) rotate(-2deg)`, transformOrigin: "0 50%" }}>{ransom("7 YEARS EARLIER", 9)}</div>
        )}
        {/* our own period-style wanted poster (no real photo) */}
        {t > 62.0 && (
          <div style={{ position: "absolute", left: 1320, top: 230, width: 600, height: 860, background: "#EFE6CF", transform: `rotate(1.5deg) scale(${pop(t, 62.0, 0.45)})`,
            boxShadow: "12px 20px 40px rgba(0,0,0,0.5)", padding: 36, boxSizing: "border-box", textAlign: "center" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 92, color: INK, letterSpacing: "0.06em", lineHeight: 1 }}>WANTED</div>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: INK, marginTop: 6, background: t > 62.96 ? GOLD : "transparent" }}>BY THE F.B.I.</div>
            <div style={{ width: 300, height: 380, margin: "24px auto 0", position: "relative", border: "3px solid #16130F", overflow: "hidden" }}><Silhouette /></div>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, marginTop: 22 }}>RODNEY ALCALA</div>
            <div style={{ fontFamily: TYPE, fontSize: 26, color: "#4A3A28", marginTop: 6 }}>1971</div>
            {t > 63.88 && (
              <div style={{ position: "absolute", left: 120, top: 470, transform: `rotate(-14deg) scale(${1.5 - 0.5 * ramp(t, 63.88, 64.05)})`, opacity: ramp(t, 63.88, 63.95), border: `8px solid ${RED}`,
                color: RED, fontFamily: SANS, fontWeight: 800, fontSize: 60, padding: "2px 20px", mixBlendMode: "multiply", letterSpacing: "0.08em" }}>TEN MOST WANTED</div>
            )}
          </div>
        )}
        <Pin x={1620} y={250} />
        <svg width={2600} height={1500} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><RedString t={t} a={62.3} from={[660, 440]} to={[1620, 250]} sag={140} /></svg>
        <Pin x={660} y={440} c="#2A57C9" />
      </Board>
      {/* prison bars slam down, twice */}
      {bars1 > 0 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - bars1) * -100}%)` }}>
          <AbsoluteFill style={{ background: `rgba(0,0,0,${0.35 + 0.25 * bars2})` }} />
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 60 + i * 180, top: 0, width: 26, height: 1080, background: "linear-gradient(90deg,#2A2A2E,#8A8A92 45%,#1A1A1E)", boxShadow: "8px 0 20px rgba(0,0,0,0.6)" }} />
          ))}
          <div style={{ position: "absolute", left: 0, top: 120, width: 1920, height: 30, background: "linear-gradient(180deg,#5A5A62,#1A1A1E)" }} />
        </AbsoluteFill>
      )}
      {t > 65.6 && (
        <div style={{ position: "absolute", left: 0, top: 380, width: 1920, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: CREAM, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "0.12em", padding: "12px 36px", transform: `scale(${pop(t, 65.74)})` }}>PRISON</div>
          {t > 67.0 && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 250, color: GOLD, lineHeight: 1, marginTop: 10, transform: `scale(${pop(t, 67.06)})`, textShadow: "0 20px 50px rgba(0,0,0,0.8)" }}>Twice.</div>}
        </div>
      )}
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// 68.1-77.5  B: the timeline. "three separate trials, two overturned convictions, and from his first known attack, more than forty years, to stop him for good."
const YX = (yr: number) => 500 + (yr - 1968) * 130;
const A16: React.FC<{ t: number }> = ({ t }) => {
  const [x, y, z] = cam(t, [[68.1, 1800, 820, 0.9], [69.2, 1800, 820, 0.9], [69.7, 3230, 880, 0.31], [72.6, 3230, 880, 0.31], [73.1, 3230, 700, 0.31], [75.3, 3230, 720, 0.32],
    [75.9, 5960, 1060, 0.78], [77.5, 5980, 1060, 0.84]]);
  const items: [number, string, boolean][] = [[1968, "first known attack", true], [1971, "arrested", false], [1978, "The Dating Game", true], [1980, "convicted", false],
    [1986, "convicted again", true], [2010, "convicted again", true]];
  const trials: [number, number, string][] = [[1980, 69.62, "TRIAL 1"], [1986, 69.98, "TRIAL 2"], [2010, 70.36, "TRIAL 3"]];
  const over: [number, number, string][] = [[1980, 71.34, "OVERTURNED 1984"], [1986, 71.84, "OVERTURNED 2003"]];
  const span = ramp(t, 73.1, 74.9);
  const years = Math.round(42 * span);
  return (
    <AbsoluteFill>
      <Board w={6400} h={2000} x={x} y={y} z={z}>
        <svg width={6400} height={2000} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${YX(1966)},900 L${YX(2012)},900`} stroke="#B3140C" strokeWidth={7} />
          {span > 0 && <g stroke={GOLD} strokeWidth={14} fill="none">
            <path d={`M${YX(1968)},430 L${YX(1968) + (YX(2010) - YX(1968)) * span},430`} />
            <path d={`M${YX(1968)},380 L${YX(1968)},480`} />
            {span >= 1 && <path d={`M${YX(2010)},380 L${YX(2010)},480`} />}
          </g>}
        </svg>
        {items.map(([yr, sub, up]) => (
          <div key={yr} style={{ position: "absolute", left: YX(yr) - 200, top: up ? 540 : 960, width: 400, background: yr === 1978 ? "#F2D23C" : "#FBF8EF", padding: "22px 20px",
            boxSizing: "border-box", transform: `rotate(${((yr * 7) % 5) - 2}deg)`, boxShadow: "6px 12px 22px rgba(0,0,0,0.45)", textAlign: "center" }}>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 76, color: INK }}>{yr}</div>
            <div style={{ fontFamily: TYPE, fontSize: 32, color: "#4A3A28", marginTop: 6 }}>{sub}</div>
          </div>
        ))}
        {items.map(([yr]) => <Pin key={yr} x={YX(yr)} y={900} />)}
        {trials.map(([yr, a, label]) => t > a && (
          <div key={yr} style={{ position: "absolute", left: YX(yr) - 300, top: yr === 1980 ? 1250 : 1250, width: 600, textAlign: "center",
            transform: `rotate(-6deg) scale(${1.6 - 0.6 * ramp(t, a, a + 0.18)})`, opacity: ramp(t, a, a + 0.1),
            border: `12px solid ${RED}`, color: RED, fontFamily: SANS, fontWeight: 800, fontSize: 130, letterSpacing: "0.06em", padding: "6px 0", mixBlendMode: "multiply" }}>{label}</div>
        ))}
        {over.map(([yr, a, label]) => {
          const p = ramp(t, a, a + 0.25);
          if (p <= 0) return null;
          const top = yr === 1980 ? 960 : 540;
          return (
            <React.Fragment key={yr}>
              <svg width={6400} height={2000} style={{ position: "absolute", left: 0, top: 0 }}>
                <path d={`M${YX(yr) - 230},${top + 20} L${YX(yr) - 230 + 460 * p},${top + 180 - 0}`} stroke={RED} strokeWidth={22} strokeLinecap="round" />
              </svg>
              <div style={{ position: "absolute", left: YX(yr) - 300, top: yr === 1980 ? 1560 : 140, width: 600, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 64,
                color: CREAM, opacity: p, textShadow: "0 6px 20px rgba(0,0,0,0.7)" }}>{label}</div>
            </React.Fragment>
          );
        })}
        {span > 0 && (
          <div style={{ position: "absolute", left: (YX(1968) + YX(2010)) / 2 - 900, top: 30, width: 1800, textAlign: "center", transform: "scale(2.6)", transformOrigin: "50% 0", opacity: ramp(t, 73.1, 73.3) }}>
            {ransom(`${years < 42 ? years : "40+"} YEARS`, 2)}
          </div>
        )}
        {t > 76.0 && (
          <div style={{ position: "absolute", left: YX(2010) - 420, top: 1480, width: 840, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: CREAM,
            opacity: ramp(t, 76.1, 76.5), textShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>stopped for good.</div>
        )}
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// 77.5-81.76  A: the studio lights go out. "But the strangest moment in this whole story doesn't happen in a TV studio."
const A17: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Vid name="t2lightsoff" from={0.3} />
    <div style={{ position: "absolute", left: 150, top: 220 }}>
      <Small style={{ color: "#E7C9A9", opacity: ramp(t, 77.6, 77.9) }}>But</Small>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 150, color: CREAM, lineHeight: 1, marginTop: 10 }}>{words(t, [["the", 77.84], ["strangest", 77.98]])}</div>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 150, color: GOLD, lineHeight: 1 }}>{words(t, [["moment", 78.58]])}</div>
    </div>
    <div style={{ position: "absolute", left: 150, bottom: 170, fontFamily: SANS, fontSize: 52, color: "#fff", opacity: 1 }}>
      {words(t, [["doesn't", 79.96], ["happen", 80.42], ["in", 80.76], ["a", 80.98]])}<W t={t} a={81.14} style={{ textDecoration: t > 81.4 ? `line-through ${RED} 6px` : "none" }}>TV studio.</W>
    </div>
    <Bars />
    <Vig o={0.45} />
  </AbsoluteFill>
);

// 81.76-92.55  D: the 2010 courtroom. "It happens in a courtroom in 2010, when this man stands up and starts asking himself questions. We'll get there."
const A18: React.FC<{ t: number }> = ({ t }) => {
  const [fx, fy, z] = cam(t, [[81.76, 1000, 520, 0.9], [84.5, 1000, 520, 0.98], [85.6, 1180, 470, 1.35], [90.4, 1190, 470, 1.45], [92.55, 1000, 520, 0.9]]);
  const drop = (a: number, h = 80) => { const p = pop(t, a, 0.45); return { transform: `translate(0px, ${-(1 - Math.min(1, p)) * h}px)`, opacity: clamp((t - a) / 0.15) }; };
  const stand = ramp(t, 85.74, 86.1);
  const qa: [number, "Q" | "A"][] = [[87.36, "Q"], [87.9, "A"], [88.4, "Q"], [88.9, "A"], [89.4, "Q"], [89.9, "A"]];
  const cur = qa.filter(([a]) => t >= a).pop();
  const [mx, my] = P(1.6, 0.6, 1.0);
  const dim = ramp(t, 90.48, 91.2);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #2A2017, #0C0906 75%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={isoCam(fx, fy, z)}>
          <g style={drop(81.8, 40)}><Box x={-5} y={-4} w={10} d={8} h={0.3} c={["#4A3626", "#2C2016", "#3A2A1C"]} /></g>
          {/* back wall panels */}
          {Array.from({ length: 10 }).map((_, i) => <g key={i} style={drop(81.86 + i * 0.03, 100)}><Box x={-5 + i} y={-4.2} z={0.3} w={1} d={0.2} h={3.4} c={["#6E4E32", "#4A3420", "#5A4028"]} /></g>)}
          {/* judge's bench */}
          <g style={drop(82.4)}><Box x={-1.6} y={-3.4} z={0.3} w={3.2} d={1.0} h={1.6} c={["#8A6440", "#5C4028", "#6E5032"]} /><Fig x={0} y={-3.7} z={1.9} c="#151210" /></g>
          {/* jury box */}
          <g style={drop(82.6)}><Box x={-4.6} y={-2.2} z={0.3} w={1.2} d={3.6} h={0.9} c={["#7A5A3A", "#523A24", "#64482E"]} />
            {[-1.8, -0.9, 0, 0.9].map((yy) => <Fig key={yy} x={-4.0} y={yy} z={1.0} c="#3A3026" />)}</g>
          {/* witness stand */}
          <g style={drop(82.8)}><Box x={1.2} y={-1.0} z={0.3} w={1.0} d={1.0} h={1.0} c={["#8A6440", "#5C4028", "#6E5032"]} /></g>
          {/* gallery benches */}
          {[2.0, 3.0].map((yy, i) => <g key={yy} style={drop(83.0 + i * 0.08)}><Box x={-3} y={yy} z={0.3} w={6} d={0.5} h={0.5} c={["#6E4E32", "#4A3420", "#5A4028"]} /></g>)}
          {[[-2.2, 2.3], [-0.8, 2.3], [1.0, 2.3], [-1.6, 3.3], [0.4, 3.3], [2.0, 3.3]].map(([xx, yy], i) => (
            <g key={i} style={{ ...drop(83.2 + i * 0.04), opacity: clamp((t - 83.2 - i * 0.04) / 0.15) * (1 - 0.5 * ramp(t, 85.6, 86.0)) }}><Fig x={xx} y={yy} z={0.8} c="#2A241E" /></g>
          ))}
          {/* the defendant: stands up at the lectern, then questions himself at the stand */}
          <g style={drop(83.4)}><Box x={1.3} y={0.4} z={0.3} w={0.5} d={0.4} h={1.1} c={["#9A7450", "#6A4A2E", "#7E5C3A"]} />
            <Fig x={1.6} y={0.9} z={0.3 + 0.35 + 0.35 * stand} c="#0B0B10" hi={t > 85.9} /></g>
        </g>
        {/* Q / A bubbles from the same man */}
        {cur && (() => {
          const [a, k] = cur; const p = pop(t, a, 0.3);
          const sx = 960 + (mx - fx) * z, sy = 540 + (my - fy) * z - 150;
          const off = k === "Q" ? -120 : 120;
          return (
            <g transform={`translate(${sx + off},${sy}) scale(${p})`}>
              <rect x={-62} y={-52} width={124} height={96} rx={14} fill={k === "Q" ? "#2A57C9" : CREAM} stroke="#0E1020" strokeWidth={3} />
              <path d={k === "Q" ? "M30,44 L60,80 L48,44 Z" : "M-30,44 L-60,80 L-48,44 Z"} fill={k === "Q" ? "#2A57C9" : CREAM} />
              <text y={20} textAnchor="middle" fontFamily={NARROW} fontSize={80} fill={k === "Q" ? "#fff" : INK}>{k}</text>
            </g>
          );
        })()}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 90 }}>
        <Small style={{ color: "#D8B98A", opacity: ramp(t, 83.4, 83.7) }}>A courtroom</Small>
        <div style={{ fontFamily: NARROW, fontSize: 200, color: GOLD, lineHeight: 1, transform: `scale(${pop(t, 84.02)})`, transformOrigin: "0 50%", opacity: t > 84.02 ? 1 : 0 }}>2010</div>
      </div>
      {t > 86.2 && (
        <div style={{ position: "absolute", right: 110, top: 120, textAlign: "right", opacity: ramp(t, 86.2, 86.5) * (1 - dim) }}>
          <Small style={{ color: CREAM, fontSize: 24 }}>The defendant</Small>
          <Small style={{ color: "#FF6A55", fontSize: 24, marginTop: 8 }}>…and his own lawyer</Small>
        </div>
      )}
      <div style={{ position: "absolute", left: 90, top: 880, fontFamily: SERIF, fontSize: 62, color: CREAM, opacity: 1 - dim }}>
        {words(t, [["starts", 87.04], ["asking", 87.36]])}<W t={t} a={87.82} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 86 }}>himself</W>{words(t, [["questions.", 88.32]])}
      </div>
      {t > 90.48 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.55 * dim})` }}>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 170, color: "#fff", opacity: dim }}>We'll get there.</div>
        </AbsoluteFill>
      )}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// 92.55-98.9  B: rewind to 1968, three polaroids: "go back ten years, to a little girl, a passing car, and a stranger who refused to look away."
const A19: React.FC<{ t: number }> = ({ t }) => {
  const roll = Math.round(interpolate(t, [92.66, 93.5], [1978, 1968], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const [x, y, z] = cam(t, [[92.55, 1040, 700, 0.85], [93.6, 1040, 720, 0.85], [98.9, 1040, 730, 0.92]]);
  return (
    <AbsoluteFill>
      <Board w={2100} h={1400} x={x} y={y} z={z} blur={t < 93.4 ? 6 * (1 - ramp(t, 92.9, 93.4)) : 0}>
        <Polaroid x={130} y={420} w={560} h={600} rot={-2} t={t} a={93.94} caption="a little girl">
          <AbsoluteFill style={{ background: "linear-gradient(180deg,#5C6E7A,#2E2620)", alignItems: "center", justifyContent: "flex-end" }}>
            <svg width={220} height={340} viewBox="-110 -340 220 340">
              <ellipse cx={0} cy={-260} rx={40} ry={46} fill="#0C0A08" />
              <path d="M-46,-205 L46,-205 L76,-40 L-76,-40 Z" fill="#0C0A08" />
              <rect x={-34} y={-40} width={20} height={40} fill="#0C0A08" /><rect x={14} y={-40} width={20} height={40} fill="#0C0A08" />
            </svg>
          </AbsoluteFill>
        </Polaroid>
        <Polaroid x={760} y={400} w={560} h={600} rot={1.5} t={t} a={94.54} caption="a passing car">
          <Clip src="media/headlights.mp4" from={1} style={{ filter: "contrast(1.1) sepia(0.2)" }} />
        </Polaroid>
        <Polaroid x={1390} y={430} w={560} h={600} rot={-1} t={t} a={96.08} caption="a stranger">
          {(() => { const eye = ramp(t, 97.4, 97.9); return (
            <AbsoluteFill style={{ background: "#2E2620", alignItems: "center", justifyContent: "center" }}>
              <svg width={420} height={260} viewBox="-210 -130 420 260">
                <path d={`M-180,0 Q0,${-120 * Math.max(0.05, eye)} 180,0 Q0,${120 * Math.max(0.05, eye)} -180,0 Z`} fill={CREAM} />
                {eye > 0.3 && <circle r={58 * eye} fill={RED} />}{eye > 0.3 && <circle r={26 * eye} fill="#0C0A08" />}
              </svg>
            </AbsoluteFill>
          ); })()}
        </Polaroid>
        <Pin x={410} y={440} /><Pin x={1040} y={420} /><Pin x={1670} y={450} />
        <div style={{ position: "absolute", left: 1270, top: 1100, width: 800, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 76, color: CREAM, opacity: ramp(t, 97.0, 97.4) }}>who refused to look away</div>
      </Board>
      {t < 93.9 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.6 * (1 - ramp(t, 93.5, 93.9))})` }}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 70, color: CREAM, opacity: 1 - ramp(t, 93.5, 93.9) }}>◀◀ {roll}</div>
        </AbsoluteFill>
      )}
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// 98.9-101.33  C: the chapter card
const A20: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ opacity: 1 - ramp(t, 101.0, 101.33) }}>
    <BlueGrade zoom={interpolate(t, [98.9, 101.33], [1.05, 1.12])} blur={4} side={0.6}><Clip src="media/headlights.mp4" from={3} /></BlueGrade>
    <div style={{ position: "absolute", left: 0, top: 360, width: 1920, textAlign: "center", opacity: ramp(t, 99.0, 99.45), transform: `translateY(${(1 - ramp(t, 99.0, 99.55)) * 24}px)` }}>
      <Small style={{ color: GOLD }}>Chapter one</Small>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 140, color: "#fff", lineHeight: 1.0, marginTop: 30 }}>The driver who didn't<br />look away</div>
    </div>
    <Vig o={0.6} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- chapter one (u = voice time)
// D: Sunset Boulevard, 1968, as a painted miniature. Road along x, buildings behind (y < -1.4), the girl on the near pavement (y = 1.8).
export const Kid: React.FC<{ x: number; y: number; walk: number; o?: number }> = ({ x, y, walk, o = 1 }) => {
  const [px, py] = P(x, y, 0.15);
  const sw = Math.sin(walk * 9) * 5;
  return (
    <g opacity={o}>
      <ellipse cx={px} cy={py} rx={14} ry={6} fill="rgba(0,0,0,0.25)" />
      <line x1={px - 3} y1={py - 14} x2={px - 3 + sw} y2={py} stroke="#2A241E" strokeWidth={5} strokeLinecap="round" />
      <line x1={px + 3} y1={py - 14} x2={px + 3 - sw} y2={py} stroke="#2A241E" strokeWidth={5} strokeLinecap="round" />
      <path d={`M${px - 10},${py - 13} L${px + 10},${py - 13} L${px + 7},${py - 38} L${px - 7},${py - 38} Z`} fill="#E8D9B8" />
      <rect x={px + 4} y={py - 37} width={9} height={15} rx={3} fill={RED} />
      <circle cx={px} cy={py - 46} r={8.5} fill="#E8D9B8" />
    </g>
  );
};
export const Car: React.FC<{ x: number; y: number; door?: number; c?: [string, string, string] }> = ({ x, y, door = 0, c: col = ["#2F5A4A", "#1E3C31", "#26483B"] }) => {
  const w1 = P(x + 0.45, y + 1, 0.18), w2 = P(x + 1.75, y + 1, 0.18);
  return (
    <g>
      <ellipse cx={P(x + 1.1, y + 0.5, 0)[0]} cy={P(x + 1.1, y + 0.5, 0)[1]} rx={110} ry={34} fill="rgba(0,0,0,0.3)" />
      <Box x={x} y={y} z={0.18} w={2.2} d={1} h={0.42} c={col} />
      <Box x={x + 0.5} y={y + 0.08} z={0.6} w={1.1} d={0.84} h={0.36} c={[col[0], "#9BB4C0", "#7E98A6"]} />
      <circle cx={w1[0]} cy={w1[1]} r={11} fill="#111" /><circle cx={w2[0]} cy={w2[1]} r={11} fill="#111" />
      {door > 0 && (() => { const a = P(x + 0.95, y + 1, 0.2), b = P(x + 0.95 + 0.55 * (1 - door * 0.6), y + 1 + 0.5 * door, 0.2), c = P(x + 0.95 + 0.55 * (1 - door * 0.6), y + 1 + 0.5 * door, 0.9), d = P(x + 0.95, y + 1, 0.9);
        return <polygon points={[a, b, c, d].map((p) => p.join(",")).join(" ")} fill={col[1]} stroke="#0E1020" strokeWidth={1.5} />; })()}
      {/* headlight */}
      {(() => { const h = P(x + 2.2, y + 0.75, 0.42); return <circle cx={h[0]} cy={h[1]} r={6} fill="#FFF2C0" />; })()}
    </g>
  );
};
export const Palm: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 3.2 }) => {
  const [ax, ay] = P(x, y, 0.15), [bx, by] = P(x, y, h);
  return (
    <g>
      <line x1={ax} y1={ay} x2={bx + 6} y2={by} stroke="#6E5A44" strokeWidth={7} strokeLinecap="round" />
      {[-60, -20, 20, 60, 110, 160, 200].map((d, i) => {
        const r = (d * Math.PI) / 180;
        return <path key={i} d={`M${bx + 6},${by} Q${bx + 6 + Math.cos(r) * 40},${by - 22 + Math.sin(r) * 10} ${bx + 6 + Math.cos(r) * 70},${by + 18 + Math.sin(r) * 18}`} stroke="#3E6A3A" strokeWidth={8} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};
type StreetProps = { u: number; kidX: number; kidY: number; kidO: number; walk: number; carX: number; door: number; sign?: number; hotelHi?: number; schoolHi?: number; path?: number };
const Street: React.FC<StreetProps> = ({ u, kidX, kidY, kidO, walk, carX, door, sign = 1e9, hotelHi = 1e9, schoolHi = 1e9, path = 1e9 }) => {
  const sp = ramp(u, sign, sign + 0.4);
  const pth = ramp(u, path, path + 1.2);
  return (
    <g>
      {/* ground */}
      <Box x={-12} y={-4.5} w={24} d={3.1} h={0.15} c={["#B9A88A", "#8E7E64", "#A08F72"]} />
      <Box x={-12} y={-1.4} w={24} d={2.8} h={0.02} c={["#3A3634", "#2A2624", "#302C2A"]} />
      {Array.from({ length: 12 }).map((_, i) => { const a = P(-11 + i * 2, 0, 0.03), b = P(-10.1 + i * 2, 0, 0.03); return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#E8D9A0" strokeWidth={4} />; })}
      <Box x={-12} y={1.4} w={24} d={1.6} h={0.15} c={["#C9B898", "#9E8E72", "#B0A082"]} />
      {/* buildings behind */}
      <g><Box x={-8.5} y={-4.4} z={0.15} w={3.4} d={2.2} h={3.6} c={["#E9DCC0", "#C2A880", "#D6C29C"]} stroke={u > hotelHi ? GOLD : "#0E1020"} />
        {(() => { const [hx, hy] = P(-6.8, -2.2, 3.2); return <text x={hx - 40} y={hy + 30} fontFamily={SANS} fontWeight={800} fontSize={26} fill={RED} letterSpacing="3" transform={`rotate(-30 ${hx - 40} ${hy + 30})`}>HOTEL</text>; })()}</g>
      <Box x={-3.6} y={-4.4} z={0.15} w={2.4} d={2.0} h={2.2} c={["#D9B48A", "#A88460", "#BE9A72"]} />
      <Box x={0.2} y={-4.4} z={0.15} w={2.8} d={2.0} h={1.6} c={["#C9C2B0", "#9A9282", "#AEA694"]} />
      <g><Box x={5.0} y={-4.4} z={0.15} w={3.8} d={2.2} h={2.4} c={["#D8A27A", "#A8704E", "#BE8862"]} stroke={u > schoolHi ? GOLD : "#0E1020"} />
        {(() => { const [sx, sy] = P(8.0, -3.4, 2.55), [tx, ty] = P(8.0, -3.4, 4.0); return <g><line x1={sx} y1={sy} x2={tx} y2={ty} stroke="#DDD" strokeWidth={3} /><rect x={tx} y={ty} width={34} height={20} fill="#2A57C9" /></g>; })()}
        {(() => { const [hx, hy] = P(7.0, -2.2, 1.9); return <text x={hx - 50} y={hy + 30} fontFamily={SANS} fontWeight={800} fontSize={24} fill={INK} letterSpacing="3" transform={`rotate(-30 ${hx - 50} ${hy + 30})`}>SCHOOL</text>; })()}</g>
      <Palm x={-4.6} y={-1.9} /><Palm x={-0.6} y={-1.9} h={3.6} /><Palm x={3.6} y={-1.9} />
      {/* the walk from the hotel to class */}
      {pth > 0 && (() => { const a = P(-7, 1.9, 0.17), b = P(-7 + 16 * pth, 1.9, 0.17); return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GOLD} strokeWidth={5} strokeDasharray="12 12" />; })()}
      <Car x={carX} y={0.2} door={door} />
      <Kid x={kidX} y={kidY} walk={walk} o={kidO} />
      <Palm x={-6.5} y={2.6} h={3.4} /><Palm x={6.5} y={2.6} h={3.0} />
      {/* street sign */}
      {sp > 0 && (() => { const [a, b] = P(-2.4, 2.5, 0.15), [c, d] = P(-2.4, 2.5, 2.4); return (
        <g transform={`translate(${c},${d}) scale(${pop(u, sign)}) translate(${-c},${-d})`}>
          <line x1={a} y1={b} x2={c} y2={d} stroke="#888" strokeWidth={5} />
          <rect x={c - 120} y={d - 46} width={240} height={46} rx={6} fill="#1F6B3A" stroke="#fff" strokeWidth={3} />
          <text x={c} y={d - 13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={26} fill="#fff" letterSpacing="2">SUNSET BLVD</text>
        </g>
      ); })()}
    </g>
  );
};
// where everyone is on the street at voice time u
const streetState = (u: number) => {
  const kidX = u < 117.6 ? interpolate(u, [99.7, 117.6], [-7.2, 0.2]) : u < 136.9 ? 0.2 + 0.06 * ramp(u, 117.6, 118.4) - 0.25 * ramp(u, 130.0, 130.6) : 0.0;
  const kidY = u < 136.9 ? 1.9 : interpolate(u, [136.9, 137.7], [1.9, 1.0], { extrapolateRight: "clamp" });
  const kidO = u < 137.4 ? 1 : 1 - ramp(u, 137.4, 137.75);
  const walk = u < 117.6 ? u : u < 136.9 ? 117.6 : u;
  const carIn = interpolate(u, [115.9, 117.75], [-24, -1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const carX = u < 139.0 ? carIn : -1.2 + Math.pow(Math.max(0, u - 139.0), 2) * 2.4;
  const door = u < 136.7 ? 0 : u < 137.85 ? ramp(u, 136.7, 137.0) : 1 - ramp(u, 137.85, 137.98);
  return { kidX, kidY, kidO, walk, carX, door };
};

// u 99.73-103.12  "Los Angeles, September 1968."  The street wakes up, wide.
const B1: React.FC<{ u: number }> = ({ u }) => {
  const s = streetState(u);
  const [fx, fy, z] = cam(u, [[99.73, 840, 400, 0.78], [103.12, 820, 400, 0.84]]);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#F2C58A 0%, #E9A86E 45%, #C98A5A 100%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={isoCam(fx, fy, z)}><Street u={u} {...s} /></g></svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 80% 10%, rgba(255,240,200,0.35), rgba(0,0,0,0) 50%)" }} />
      <div style={{ position: "absolute", left: 90, top: 90 }}>
        <div style={{ fontFamily: NARROW, fontSize: 170, color: INK, lineHeight: 0.95 }}>{words(u, [["Los", 99.9], ["Angeles", 100.02]])}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: "0.4em", color: RED, marginTop: 10, opacity: ramp(u, 100.86, 101.2) }}>SEPTEMBER 1968</div>
      </div>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// u 103.12-109.64  B: "Rodney Alcala is twenty-five. He's just finished a fine arts degree at UCLA."
const B2: React.FC<{ u: number }> = ({ u }) => {
  const [x, y, z] = cam(u, [[103.12, 900, 640, 0.9], [105.6, 920, 650, 0.95], [106.3, 1400, 760, 1.0], [109.64, 1420, 770, 1.05]]);
  return (
    <AbsoluteFill>
      <Board w={2200} h={1400} x={x} y={y} z={z}>
        <Polaroid x={260} y={300} w={560} h={640} rot={-2.5} t={u} a={103.2} caption="1968">
          <Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "58% 35%", filter: "grayscale(1) sepia(0.35) contrast(1.15) brightness(0.9)" }} />
        </Polaroid>
        <Card x={880} y={360} w={640} rot={1.5} t={u} a={103.4} bg="#F4EEDF">
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: INK, lineHeight: "60px" }}>
            <Typed t={u} a={103.5} text={"RODNEY ALCALA"} cps={22} /><br />
            <Typed t={u} a={104.26} text={"AGE: 25"} cps={14} style={{ background: u > 104.6 ? GOLD : "transparent" }} />
          </div>
        </Card>
        <Card x={1040} y={760} w={760} rot={-1.5} t={u} a={106.3}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "52px" }}>
            <Typed t={u} a={106.44} text={"FINE ARTS DEGREE"} cps={22} /><br />
            <Typed t={u} a={107.42} text={"U.C.L.A."} cps={14} />
          </div>
        </Card>
        <Pin x={540} y={318} /><Pin x={1200} y={372} c="#2A57C9" /><Pin x={1420} y={772} />
        <svg width={2200} height={1400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <RedString t={u} a={103.6} from={[540, 318]} to={[1200, 372]} sag={70} />
          <RedString t={u} a={106.5} from={[1200, 372]} to={[1420, 772]} sag={60} />
        </svg>
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// u 109.64-114.7  C: "He's smart, he's charming, and he carries a camera almost everywhere he goes."
const B3: React.FC<{ u: number }> = ({ u }) => (
  <AbsoluteFill>
    <BlueGrade zoom={interpolate(u, [109.64, 114.7], [1.0, 1.12])} side={0.85}><Clip src="media/camera.mp4" from={0.5} /></BlueGrade>
    <div style={{ position: "absolute", left: 140, top: 240 }}>
      <div style={{ fontFamily: NARROW, fontSize: 150, color: "#fff", lineHeight: 1 }}>{words(u, [["Smart.", 109.88]])}</div>
      <div style={{ fontFamily: NARROW, fontSize: 150, color: "#fff", lineHeight: 1 }}>{words(u, [["Charming.", 110.54]])}</div>
      <div style={{ fontFamily: SANS, fontSize: 50, color: "#C9D6FF", marginTop: 30 }}>{words(u, [["and", 111.28], ["he", 111.4], ["carries", 111.52]])}</div>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 180, color: GOLD, lineHeight: 1 }}>{words(u, [["a camera", 111.76]])}</div>
      <div style={{ fontFamily: SANS, fontSize: 50, color: "#C9D6FF" }}>{words(u, [["almost", 112.32], ["everywhere.", 112.74]])}</div>
    </div>
    <Vig o={0.5} />
  </AbsoluteFill>
);

// u 114.7-142.9  D: the street, one continuous miniature with a moving camera.
//  "One morning on Sunset Boulevard, he pulls up beside an eight-year-old girl on her way to school. Her name is Tali Shapiro.
//   Her family is staying at a hotel nearby, and she's walking to class. He offers her a ride. She tells him she isn't supposed to talk
//   to strangers. But he keeps talking, and he's friendly, and he's relaxed. And she gets into his car."
const B4: React.FC<{ u: number }> = ({ u }) => {
  const s = streetState(u);
  const kid = P(s.kidX, s.kidY, 0.15);
  const carC = P(-0.1, 0.7, 0.6);
  const [fx, fy, z] = cam(u, [[114.7, 960, 520, 0.8], [116.4, 960, 520, 0.8], [117.6, kid[0] - 60, kid[1] - 40, 1.05], [120.6, kid[0] - 60, kid[1] - 40, 1.12],
    [121.4, kid[0], kid[1] - 50, 1.6], [123.0, kid[0], kid[1] - 50, 1.66], [123.8, 900, 470, 0.72], [127.2, 900, 470, 0.74], [128.0, carC[0] + 30, carC[1] + 10, 1.55],
    [136.4, carC[0] + 30, carC[1] + 10, 1.7], [138.2, carC[0] + 30, carC[1] + 10, 1.4], [140.6, 980, 520, 0.95], [142.9, 980, 520, 0.92]]);
  const sc = (p: readonly [number, number]) => [960 + (p[0] - fx) * z, 540 + (p[1] - fy) * z] as const;
  const kS = sc(kid), cS = sc(P(-0.1, 0.6, 1.1));
  const talk = (a: number, b: number) => (on(u, a, b) ? Math.floor((u - a) * 3) % 3 : -1);
  const fade = ramp(u, 141.6, 142.7);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#F2C58A 0%, #E9A86E 45%, #C98A5A 100%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={isoCam(fx, fy, z)}><Street u={u} {...s} sign={115.52} hotelHi={124.48} schoolHi={119.64} path={125.9} /></g>
        {/* labels that track the miniature */}
        {on(u, 118.0, 123.2) && <g opacity={ramp(u, 118.0, 118.3) * (1 - ramp(u, 122.9, 123.2))}><Callout from={[kS[0], kS[1] - 60 * z]} to={[kS[0] + 260, kS[1] - 230]} text={u < 121.4 ? "8 YEARS OLD" : "TALI SHAPIRO, 8"} /></g>}
        {/* he talks from the car: three dots */}
        {[[127.6, 129.1], [133.0, 136.0]].map(([a, b], i) => on(u, a, b) && (
          <g key={i} transform={`translate(${cS[0] + 70},${cS[1] - 120})`} opacity={ramp(u, a, a + 0.2) * (1 - ramp(u, b - 0.2, b))}>
            <rect x={-70} y={-40} width={140} height={70} rx={30} fill={CREAM} stroke="#0E1020" strokeWidth={3} />
            {[0, 1, 2].map((d) => <circle key={d} cx={-30 + d * 30} cy={-5} r={9} fill={INK} opacity={talk(a, b) >= d ? 1 : 0.25} />)}
          </g>
        ))}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 80% 10%, rgba(255,240,200,0.3), rgba(0,0,0,0) 50%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 1300px 520px at 0% 0%, rgba(244,206,150,0.92) 30%, rgba(244,206,150,0) 100%)", opacity: 1 - fade }} />
      {/* type, top-left */}
      <div style={{ position: "absolute", left: 90, top: 80, maxWidth: 1100 }}>
        {on(u, 114.7, 120.5) && <>
          <Small style={{ color: "#6E3A1E", opacity: ramp(u, 114.72, 115.0) * (1 - ramp(u, 120.2, 120.5)) }}>{words(u, [["One", 114.72], ["morning", 114.96]])}</Small>
          <div style={{ fontFamily: SERIF, fontSize: 60, color: INK, marginTop: 12, opacity: 1 - ramp(u, 120.2, 120.5) }}>{words(u, [["on", 119.02], ["her", 119.32], ["way", 119.46], ["to", 119.64], ["school.", 119.84]])}</div>
        </>}
        {on(u, 120.8, 123.2) && <div style={{ fontFamily: NARROW, fontSize: 150, color: INK, lineHeight: 1, opacity: 1 - ramp(u, 122.9, 123.2) }}>{words(u, [["Tali", 121.58], ["Shapiro.", 121.94]])}</div>}
        {on(u, 123.2, 127.5) && <div style={{ fontFamily: SERIF, fontSize: 58, color: INK, opacity: 1 - ramp(u, 127.2, 127.5) }}>
          {words(u, [["Her", 123.24], ["family", 123.38], ["is", 123.64], ["staying", 123.92], ["at", 124.2], ["a", 124.38]])}<W t={u} a={124.48} style={{ color: RED }}>hotel</W>{words(u, [["nearby.", 124.82]])}</div>}
        {on(u, 127.5, 129.5) && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: INK, lineHeight: 1, opacity: 1 - ramp(u, 129.2, 129.5) }}>{words(u, [["He", 127.58], ["offers", 127.74], ["her", 128.08], ["a", 128.32], ["ride.", 128.48]])}</div>}
        {on(u, 129.5, 132.9) && <div style={{ fontFamily: SERIF, fontSize: 60, color: INK, lineHeight: 1.25, opacity: 1 - ramp(u, 132.6, 132.9) }}>
          {words(u, [["She", 129.58], ["isn't", 130.46], ["supposed", 130.68], ["to", 131.02], ["talk", 131.28], ["to", 131.46]])}<br />
          <W t={u} a={131.68} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: RED }}>strangers.</W></div>}
        {on(u, 132.9, 136.4) && <div style={{ fontFamily: SERIF, fontSize: 60, color: INK, opacity: 1 - ramp(u, 136.1, 136.4) }}>
          {words(u, [["But", 132.88], ["he", 133.1], ["keeps", 133.2], ["talking.", 133.48]])}<br />
          <W t={u} a={134.34} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 110 }}>Friendly.</W><W t={u} a={135.02} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 110 }}>Relaxed.</W></div>}
        {on(u, 136.4, 141.6) && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: INK, lineHeight: 1, opacity: 1 - ramp(u, 141.0, 141.6) }}>
          {words(u, [["And", 136.28], ["she", 136.84], ["gets", 137.02], ["into", 137.24], ["his", 137.52]])}<W t={u} a={137.76} style={{ color: RED }}>car.</W></div>}
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
