// "You" and "Zara" in the two candidate looks: C (capsule head, big eyes) and E (silhouette).
// Drawn in a 300x400 box, head centre near (150,120). Moods cover the teaser's needs.
import React from 'react';

export const INK = '#1d1b26';
export const PAPER = '#f4efe4';
export const NAVY = '#2b3a8f';
export const WHITE = '#ffffff';
export const SW = 7;

export type Look = 'C' | 'E';
export type Mood = 'normal' | 'tired' | 'shocked' | 'asleep' | 'fine' | 'puzzled' | 'knowing';

const C_SKIN = '#e9b38b';
const Z_SKIN_C = '#a8693f';
const ZARA_TOP = '#e8833a';
const ZARA_E = '#d9573f';

type EyeProps = {cx: number; cy: number; gap: number; r: number; mood: Mood; lid: string; pupil?: number; col?: string; outline?: boolean; look?: number};

const Eyes: React.FC<EyeProps> = ({cx, cy, gap, r, mood, lid, pupil = 0.45, col = INK, outline = true, look = 0}) => {
  const out: React.ReactNode[] = [];
  [-1, 1].forEach((side) => {
    const x = cx + side * gap;
    const k = `e${side}`;
    if (mood === 'asleep') {
      out.push(<path key={k} d={`M${x - r},${cy + 2} Q${x},${cy + r * 0.75} ${x + r},${cy + 2}`} fill="none" stroke={col} strokeWidth={SW - 1} strokeLinecap="round" />);
      return;
    }
    const rr = r * (mood === 'shocked' ? 1.18 : 1);
    const pr = rr * (mood === 'shocked' ? 0.22 : pupil);
    const lidded = mood === 'tired' || mood === 'fine';
    out.push(<ellipse key={k + 'w'} cx={x} cy={cy} rx={rr} ry={rr * 1.12} fill={WHITE} stroke={outline ? col : 'none'} strokeWidth={SW - 2} />);
    out.push(<circle key={k + 'p'} cx={x + look * rr * 0.45} cy={cy + (lidded ? rr * 0.25 : 0)} r={pr} fill={col} />);
    if (lidded) {
      out.push(<path key={k + 'l'} d={`M${x - rr - 3},${cy + 1} A${rr + 3},${rr * 1.12 + 3} 0 0 1 ${x + rr + 3},${cy + 1} Z`} fill={lid} stroke={outline ? col : 'none'} strokeWidth={SW - 2} />);
      out.push(<path key={k + 'b'} d={`M${x - rr * 0.8},${cy + rr * 1.4} Q${x},${cy + rr * 1.8} ${x + rr * 0.8},${cy + rr * 1.4}`} fill="none" stroke={outline ? col : WHITE} strokeWidth={3} opacity={0.5} />);
    }
    // brows
    if (mood === 'shocked') {
      out.push(<path key={k + 'r'} d={`M${x - rr * 0.8},${cy - rr * 1.65} Q${x},${cy - rr * 2.1} ${x + rr * 0.8},${cy - rr * 1.65}`} fill="none" stroke={outline ? col : WHITE} strokeWidth={SW - 1} strokeLinecap="round" />);
    } else {
      let tilt = lidded ? 6 * side : 0;
      let lift = 0;
      if (mood === 'puzzled') { tilt = side > 0 ? -8 : 4; lift = side > 0 ? 10 : 0; }
      if (mood === 'knowing') { tilt = side > 0 ? -6 : 0; lift = side > 0 ? 8 : 0; }
      out.push(<path key={k + 'r'} d={`M${x - rr * 0.8},${cy - rr * 1.45 - tilt - lift} L${x + rr * 0.8},${cy - rr * 1.45 + tilt - lift}`} fill="none" stroke={outline ? col : WHITE} strokeWidth={SW - 1} strokeLinecap="round" />);
    }
  });
  return <>{out}</>;
};

const Mouth: React.FC<{cx: number; cy: number; mood: Mood; s?: number; col?: string}> = ({cx, cy, mood, s = 1, col = INK}) => {
  const st = {fill: 'none', stroke: col, strokeWidth: SW - 1, strokeLinecap: 'round' as const};
  switch (mood) {
    case 'shocked': return <ellipse cx={cx} cy={cy + 4} rx={10 * s} ry={14 * s} fill={col} />;
    case 'tired': return <path d={`M${cx - 13 * s},${cy + 5} Q${cx},${cy - 3 * s} ${cx + 13 * s},${cy + 5}`} {...st} />;
    case 'asleep': return <ellipse cx={cx} cy={cy + 3} rx={5 * s} ry={6 * s} fill={col} />;
    case 'fine': return <path d={`M${cx - 18 * s},${cy - 2} L${cx - 12 * s},${cy + 3} L${cx + 12 * s},${cy + 3} L${cx + 18 * s},${cy - 2}`} {...st} />;
    case 'puzzled': return <path d={`M${cx - 12 * s},${cy + 4} Q${cx - 2},${cy} ${cx + 12 * s},${cy + 2}`} {...st} />;
    case 'knowing': return <path d={`M${cx - 10 * s},${cy + 2} Q${cx + 4},${cy + 10 * s} ${cx + 16 * s},${cy - 4}`} {...st} />;
    default: return <path d={`M${cx - 14 * s},${cy} Q${cx},${cy + 12 * s} ${cx + 14 * s},${cy}`} {...st} />;
  }
};

type CharProps = {look: Look; mood: Mood; x?: number; y?: number; scale?: number; tilt?: number; lookDir?: number};

/** "You". C: capsule head, navy top. E: navy silhouette with white eyes. */
export const You: React.FC<CharProps> = ({look, mood, x = 0, y = 0, scale = 1, tilt = 0, lookDir = 0}) => (
  <g transform={`translate(${x},${y}) scale(${scale}) rotate(${tilt},150,200)`} strokeLinejoin="round">
    {look === 'C' ? (
      <>
        <line x1={118} y1={236} x2={78} y2={300} stroke={INK} strokeWidth={SW + 1} strokeLinecap="round" />
        <line x1={182} y1={236} x2={222} y2={300} stroke={INK} strokeWidth={SW + 1} strokeLinecap="round" />
        <line x1={134} y1={318} x2={128} y2={384} stroke={INK} strokeWidth={SW + 1} strokeLinecap="round" />
        <line x1={166} y1={318} x2={172} y2={384} stroke={INK} strokeWidth={SW + 1} strokeLinecap="round" />
        <path d="M116,222 L184,222 L200,322 L100,322 Z" fill={NAVY} stroke={INK} strokeWidth={SW} />
        <rect x={82} y={34} width={136} height={186} rx={68} fill={C_SKIN} stroke={INK} strokeWidth={SW} />
        <path d="M96,70 C112,30 188,30 204,70 C186,58 168,56 150,64 C134,56 112,58 96,70 Z" fill={INK} />
        <Eyes cx={150} cy={118} gap={30} r={22} mood={mood} lid={C_SKIN} pupil={0.5} look={lookDir} />
        <Mouth cx={150} cy={178} mood={mood} s={1.1} />
      </>
    ) : (
      <>
        <line x1={112} y1={236} x2={74} y2={300} stroke={NAVY} strokeWidth={26} strokeLinecap="round" />
        <line x1={188} y1={236} x2={226} y2={300} stroke={NAVY} strokeWidth={26} strokeLinecap="round" />
        <line x1={132} y1={320} x2={128} y2={384} stroke={NAVY} strokeWidth={28} strokeLinecap="round" />
        <line x1={168} y1={320} x2={172} y2={384} stroke={NAVY} strokeWidth={28} strokeLinecap="round" />
        <rect x={100} y={200} width={100} height={130} rx={46} fill={NAVY} />
        <circle cx={150} cy={120} r={76} fill={NAVY} />
        <Eyes cx={150} cy={118} gap={28} r={19} mood={mood} lid={NAVY} col={INK} outline={false} look={lookDir} />
        <Mouth cx={150} cy={166} mood={mood} col={WHITE} />
      </>
    )}
  </g>
);

/** Zara, the little sister. C: smaller capsule head, two hair puffs, orange top. E: coral silhouette with puffs. */
export const Zara: React.FC<CharProps> = ({look, mood, x = 0, y = 0, scale = 1, tilt = 0, lookDir = 0}) => (
  <g transform={`translate(${x},${y}) scale(${scale}) rotate(${tilt},150,200)`} strokeLinejoin="round">
    {look === 'C' ? (
      <>
        <path d="M118,226 L182,226 L196,320 L104,320 Z" fill={ZARA_TOP} stroke={INK} strokeWidth={SW} />
        <circle cx={92} cy={58} r={30} fill={INK} />
        <circle cx={208} cy={58} r={30} fill={INK} />
        <rect x={88} y={48} width={124} height={172} rx={62} fill={Z_SKIN_C} stroke={INK} strokeWidth={SW} />
        <path d="M100,84 C114,44 186,44 200,84 C182,70 166,68 150,76 C134,68 116,70 100,84 Z" fill={INK} />
        <Eyes cx={150} cy={130} gap={27} r={19} mood={mood} lid={Z_SKIN_C} pupil={0.5} look={lookDir} />
        <Mouth cx={150} cy={184} mood={mood} />
      </>
    ) : (
      <>
        <rect x={104} y={206} width={92} height={118} rx={42} fill={ZARA_E} />
        <circle cx={92} cy={62} r={30} fill={ZARA_E} />
        <circle cx={208} cy={62} r={30} fill={ZARA_E} />
        <circle cx={150} cy={128} r={70} fill={ZARA_E} />
        <Eyes cx={150} cy={126} gap={26} r={17} mood={mood} lid={ZARA_E} col={INK} outline={false} look={lookDir} />
        <Mouth cx={150} cy={170} mood={mood} col={WHITE} />
      </>
    )}
  </g>
);

export const skinFor = (look: Look) => (look === 'C' ? C_SKIN : NAVY);
