// 30-second test of the episode-1 cold open, in look C or E. Flat 2D, night blue, hard cuts every ~2 s.
import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '@fontsource/inter-tight/800.css';
import '@fontsource/inter-tight/900.css';
import timing from '../public/lines.json';
import {INK, Look, NAVY, PAPER, SW, WHITE, You, Zara, skinFor} from './chars';

loadFont({family: 'Marker', url: staticFile('marker.ttf')});

const FPS = 30;
export const DURATION = Math.ceil((timing.duration + 0.5) * FPS);
const L = timing.lines;
const at = (i: number, d = 0) => Math.round((L[i].start + d) * FPS);
const endOf = (i: number, d = 0) => Math.round((L[i].end + d) * FPS);
const HORN = endOf(8, 0.2);
const NIGHT = '#141a44';
const YEL = '#f5c443';
const ease = Easing.inOut(Easing.cubic);
const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
const TITLE = {fontFamily: 'Inter Tight', fontWeight: 900} as const;

// deterministic stars
const STARS = Array.from({length: 70}, (_, i) => ({x: (i * 397) % 1920, y: (i * 151) % 520, r: 1 + ((i * 7) % 3), p: i * 0.7}));

/** Camera: zoom z around point (cx,cy), optional shake. */
const Cam: React.FC<{z: number; cx: number; cy: number; shake?: number; children: React.ReactNode}> = ({z, cx, cy, shake = 0, children}) => {
  const f = useCurrentFrame();
  const sx = shake * Math.sin(f * 2.1) * 14, sy = shake * Math.cos(f * 2.7) * 10;
  return <g transform={`translate(${960 + sx},${540 + sy}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>;
};

const Counter: React.FC<{text: string}> = ({text}) => (
  <g>
    <rect x={44} y={40} width={250} height={66} rx={33} fill={NAVY} stroke={WHITE} strokeWidth={3} opacity={0.95} />
    <circle cx={84} cy={73} r={10} fill={YEL} />
    <text x={108} y={88} fill={WHITE} fontSize={40} style={TITLE} letterSpacing={2}>{text}</text>
  </g>
);

const Svg: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = NIGHT}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <defs>
        {/* pale rim so the navy E silhouettes read against the night */}
        <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={3} result="d" />
          <feFlood floodColor="#c9d3ff" floodOpacity={0.85} />
          <feComposite in2="d" operator="in" />
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {children}
    </svg>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ sets
const NightSky: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0f2e" /><stop offset="1" stopColor="#2b3a8f" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#sky)" />
      {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={WHITE} opacity={0.45 + 0.4 * Math.sin(f / 9 + s.p)} />)}
      <circle cx={1580} cy={170} r={70} fill="#f3ead2" stroke={INK} strokeWidth={SW} />
      <circle cx={1608} cy={150} r={64} fill="#1c2560" />
    </>
  );
};

const Car: React.FC<{look: Look; x: number; y: number; rot?: number}> = ({look, x, y, rot = 0}) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 3) * 2;
  const head = look === 'C' ? skinFor('C') : NAVY;
  return (
    <g transform={`translate(${x},${y + bob}) rotate(${rot})`} strokeLinejoin="round">
      <path d="M232,-10 L760,90 L760,-90 Z" fill={YEL} opacity={0.18} />
      <path d="M-250,30 C-250,-10 -230,-30 -190,-34 L-120,-40 C-90,-96 -40,-110 40,-110 C110,-110 150,-90 180,-42 L222,-34 C248,-28 256,-6 256,24 L256,52 L-250,52 Z" fill="#c9452f" stroke={INK} strokeWidth={SW} />
      <path d="M-98,-44 C-74,-90 -36,-98 20,-98 L20,-44 Z" fill="#33407d" stroke={INK} strokeWidth={5} />
      <path d="M36,-98 C100,-98 130,-82 160,-44 L36,-44 Z" fill="#33407d" stroke={INK} strokeWidth={5} />
      <circle cx={90} cy={-62} r={22} fill={head} />
      <circle cx={-26} cy={-58} r={18} fill={look === 'C' ? '#a8693f' : '#d9573f'} />
      <circle cx={-44} cy={-74} r={9} fill={look === 'C' ? INK : '#d9573f'} />
      <rect x={236} y={-14} width={20} height={16} rx={4} fill={YEL} stroke={INK} strokeWidth={4} />
      {[-150, 150].map((wx) => (
        <g key={wx} transform={`translate(${wx},54) rotate(${f * 24})`}>
          <circle r={46} fill={INK} /><circle r={20} fill="#9aa0b8" />
          <rect x={-3} y={-18} width={6} height={36} fill={INK} />
        </g>
      ))}
    </g>
  );
};

const Road: React.FC<{speed?: number}> = ({speed = 38}) => {
  const f = useCurrentFrame();
  const off = (f * speed) % 240;
  return (
    <>
      <path d="M0,700 C300,640 600,660 960,630 C1300,600 1600,650 1920,620 L1920,1080 L0,1080 Z" fill="#0d1233" />
      <rect y={760} width={1920} height={240} fill="#262a40" />
      <rect y={752} width={1920} height={10} fill="#3c4160" />
      {Array.from({length: 10}, (_, i) => <rect key={i} x={i * 240 - off} y={872} width={120} height={14} rx={7} fill="#e9e3cf" />)}
    </>
  );
};

/** Inside the car, seen through the windshield. You on the right (driver), Zara on the left. */
const Interior: React.FC<{look: Look; you: React.ComponentProps<typeof You>['mood']; zara: React.ComponentProps<typeof Zara>['mood']; zaraTilt?: number; zaraLook?: number; youLook?: number; notebook?: boolean; question?: boolean}> =
  ({look, you, zara, zaraTilt = 0, zaraLook = 0, youLook = 0, notebook = false, question = false}) => {
  const f = useCurrentFrame();
  const sweep = ((f * 26) % 2600) - 340;
  return (
    <>
      <rect width={1920} height={1080} fill="#10153a" />
      <rect x={260} y={140} width={1400} height={330} rx={60} fill="#1a2152" />
      <ellipse cx={sweep} cy={300} rx={160} ry={50} fill={YEL} opacity={0.12} />
      <rect x={400} y={380} width={420} height={760} rx={70} fill="#3a3f5c" stroke={INK} strokeWidth={SW} />
      <rect x={1100} y={380} width={420} height={760} rx={70} fill="#3a3f5c" stroke={INK} strokeWidth={SW} />
      <g filter={look === 'E' ? 'url(#rim)' : undefined}><Zara look={look} mood={zara} x={370} y={290} scale={1.6} tilt={zaraTilt} lookDir={zaraLook} /></g>
      {notebook && (
        <g transform="translate(520,700) rotate(-6)">
          <rect width={230} height={170} rx={10} fill={PAPER} stroke={INK} strokeWidth={SW} />
          {[40, 75, 110, 145].map((yy) => <line key={yy} x1={20} y1={yy} x2={210} y2={yy} stroke="#9fb4e6" strokeWidth={4} />)}
          <text x={24} y={34} fontFamily="Marker" fontSize={24} fill={INK}>DAY 2</text>
        </g>
      )}
      <g filter={look === 'E' ? 'url(#rim)' : undefined}><You look={look} mood={you} x={1055} y={250} scale={1.7} lookDir={youLook} /></g>
      {question && <text x={1480} y={440 - (f % 40) * 0.6} fontSize={140} style={TITLE} fill={YEL} stroke={INK} strokeWidth={5}>?</text>}
      {/* night tint + dashboard glow */}
      <rect width={1920} height={1080} fill={NAVY} opacity={0.16} />
      <ellipse cx={1310} cy={600} rx={360} ry={260} fill="#9fb4ff" opacity={0.07} />
      {/* steering wheel, dashboard */}
      <ellipse cx={1310} cy={930} rx={270} ry={115} fill="none" stroke={INK} strokeWidth={44} />
      <ellipse cx={1310} cy={930} rx={270} ry={115} fill="none" stroke="#2c2f45" strokeWidth={26} />
      <path d="M0,880 C500,840 1400,840 1920,880 L1920,1080 L0,1080 Z" fill="#23263b" stroke={INK} strokeWidth={SW} />
      <circle cx={1160} cy={960} r={26} fill="#0c0f22" stroke="#6fd3ff" strokeWidth={4} />
      <circle cx={1460} cy={960} r={26} fill="#0c0f22" stroke="#6fd3ff" strokeWidth={4} />
      {/* windshield frame */}
      <path fillRule="evenodd" d="M0,0 H1920 V1080 H0 Z M170,70 Q960,40 1750,70 L1860,860 Q960,820 60,860 Z" fill="#0a0d20" />
      <path d="M560,80 L360,840" stroke={WHITE} strokeWidth={60} opacity={0.04} />
      <path d="M700,80 L520,840" stroke={WHITE} strokeWidth={22} opacity={0.05} />
    </>
  );
};

// ------------------------------------------------------------------ shots
const ShotOutside: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <Cam z={lerp(f, 0, 50, 1.0, 1.08)} cx={960} cy={560}>
        <NightSky />
        <Road />
        <Car look={look} x={900} y={780} />
      </Cam>
      <g transform="translate(960,190)">
        <rect x={-210} y={-70} width={420} height={130} rx={22} fill="#06080f" stroke={INK} strokeWidth={6} />
        <text x={0} y={34} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={96} fill="#6dff9c" opacity={Math.floor(f / 15) % 2 ? 1 : 0.85}>3:00 AM</text>
      </g>
      <Counter text="HOUR 48" />
    </Svg>
  );
};

const ShotWheel: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 10) * 4;
  const skin = skinFor(look);
  const sleeve = NAVY;
  return (
    <Svg bg="#10153a">
      <rect width={1920} height={1080} fill="#10153a" />
      {[0, 1, 2].map((i) => <rect key={i} x={((f * 40 + i * 700) % 2400) - 300} y={150 + i * 40} width={220} height={8} rx={4} fill={YEL} opacity={0.35} />)}
      <g transform={`rotate(${sway},960,640)`}>
        <circle cx={960} cy={640} r={380} fill="none" stroke={INK} strokeWidth={70} />
        <circle cx={960} cy={640} r={380} fill="none" stroke="#2c2f45" strokeWidth={48} />
        <path d="M600,700 L960,620 L1320,700" fill="none" stroke={INK} strokeWidth={70} strokeLinecap="round" />
        <path d="M600,700 L960,620 L1320,700" fill="none" stroke="#2c2f45" strokeWidth={46} strokeLinecap="round" />
        <circle cx={960} cy={640} r={90} fill="#2c2f45" stroke={INK} strokeWidth={SW} />
        {[[640, 420, 35], [1280, 420, -35]].map(([hx, hy, r], i) => (
          <g key={i} transform={`translate(${hx},${hy}) rotate(${r})`} filter={look === 'E' ? 'url(#rim)' : undefined}>
            <rect x={-48} y={40} width={96} height={420} rx={40} fill={sleeve} stroke={INK} strokeWidth={SW} />
            <ellipse cx={0} cy={10} rx={70} ry={58} fill={skin} stroke={look === 'C' ? INK : NAVY} strokeWidth={SW} />
          </g>
        ))}
      </g>
      <Counter text="HOUR 48" />
    </Svg>
  );
};

const ShotInside: React.FC<{look: Look; z0: number; z1: number; cx: number; cy: number; shake?: number} & Omit<React.ComponentProps<typeof Interior>, 'look'>> =
  ({look, z0, z1, cx, cy, shake = 0, ...rest}) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <Cam z={lerp(f, 0, 70, z0, z1)} cx={cx} cy={cy} shake={shake}>
        <Interior look={look} {...rest} />
      </Cam>
      <Counter text="HOUR 48" />
    </Svg>
  );
};

const ShotHours: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const secs = 58 + Math.floor(f / 30);
  const hh = secs >= 60 ? '48:00:' + String(secs - 60).padStart(2, '0') : '47:59:' + String(secs).padStart(2, '0');
  return (
    <Svg>
      <Cam z={lerp(f, 0, 70, 1.7, 1.85)} cx={1310} cy={520}>
        <Interior look={look} you="tired" zara="asleep" zaraTilt={-12} />
      </Cam>
      <g transform="translate(470,820)">
        <rect x={-330} y={-110} width={660} height={190} rx={26} fill="#06080f" stroke={WHITE} strokeWidth={4} />
        <text x={0} y={-58} textAnchor="middle" fill={WHITE} fontSize={34} style={TITLE} letterSpacing={6} opacity={0.7}>HOURS AWAKE</text>
        <text x={0} y={46} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={104} fill={secs >= 60 ? YEL : WHITE}>{hh}</text>
      </g>
    </Svg>
  );
};

const ShotPOV: React.FC = () => {
  const f = useCurrentFrame();
  const black = lerp(f, 12, 50, 0, 1);
  const dashes = Array.from({length: 9}, (_, i) => {
    const t = ((i / 9 + f * 0.035) % 1);
    const y = 430 + Math.pow(t, 2.2) * 650;
    const w = 6 + t * 46, h = 10 + t * 80;
    return <rect key={i} x={960 - w / 2} y={y} width={w} height={h} fill="#e9e3cf" />;
  });
  return (
    <Svg>
      <rect width={1920} height={430} fill="#0b0f2e" />
      {STARS.slice(0, 30).map((s, i) => <circle key={i} cx={s.x} cy={s.y * 0.8} r={s.r} fill={WHITE} opacity={0.6} />)}
      <rect y={430} width={1920} height={650} fill="#0d1233" />
      <path d="M940,430 L980,430 L1700,1080 L220,1080 Z" fill="#262a40" />
      <path d="M220,1080 L940,430" stroke="#e9e3cf" strokeWidth={8} /><path d="M1700,1080 L980,430" stroke="#e9e3cf" strokeWidth={8} />
      {dashes}
      <path d="M560,1080 Q960,820 1360,1080" fill="none" stroke={INK} strokeWidth={80} />
      <path d="M0,1000 C500,960 1400,960 1920,1000 L1920,1080 L0,1080 Z" fill="#23263b" />
      <defs>
        <radialGradient id="vig"><stop offset="0.35" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={1} /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#vig)" opacity={0.4 + black * 0.6} />
      <rect width={1920} height={1080} fill="#000" opacity={black} />
      <Counter text="HOUR 48" />
    </Svg>
  );
};

const ShotCount: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = at(6) - at(6, -0.05);
  const marks = [at(6), at(7), at(8)].map((m) => m - at(6) + t0);
  const n = marks.filter((m) => f >= m).length;
  const since = n ? f - marks[n - 1] : 0;
  const pop = n ? interpolate(since, [0, 6], [1.35, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))}) : 1;
  const beat = (f % 22) / 22;
  return (
    <Svg bg="#000">
      <rect width={1920} height={1080} fill="#000" />
      <circle cx={960} cy={520} r={260 + beat * 120} fill="none" stroke={WHITE} strokeWidth={3} opacity={(1 - beat) * 0.25} />
      {n > 0 && <text x={960} y={620} textAnchor="middle" fontSize={330} fill={WHITE} style={TITLE} transform={`translate(960,520) scale(${pop}) translate(-960,-520)`}>{n}</text>}
      {n > 0 && <text x={960} y={760} textAnchor="middle" fontSize={40} fill={WHITE} opacity={0.55} style={TITLE} letterSpacing={14}>{n === 1 ? 'SECOND' : 'SECONDS'}</text>}
    </Svg>
  );
};

const ShotSwerve: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 3, 14], [1, 0.9, 0], {extrapolateRight: 'clamp'});
  const rot = Math.sin(f / 2.2) * 7 * Math.max(0, 1 - f / 26);
  return (
    <Svg>
      <Cam z={1.15} cx={960} cy={640} shake={1}>
        <NightSky />
        <Road speed={30} />
        <path d="M300,880 C500,890 700,850 900,860" stroke="#0a0a0a" strokeWidth={14} fill="none" opacity={0.6} />
        <Car look={look} x={880} y={780} rot={rot} />
        <circle cx={1880} cy={800} r={60 + f * 4} fill={WHITE} opacity={0.9} />
        <circle cx={1700} cy={800} r={50 + f * 4} fill={WHITE} opacity={0.9} />
      </Cam>
      <rect width={1920} height={1080} fill={WHITE} opacity={flash} />
      <Counter text="HOUR 48" />
    </Svg>
  );
};

const ShotMicrosleep: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const dots = Array.from({length: 14}, (_, i) => ({x: 1210 + ((i * 83) % 330), y: 360 + ((i * 47) % 190)}));
  const off = Math.floor(lerp(f, 4, 24, 0, dots.length));
  return (
    <Svg bg={PAPER}>
      <rect width={1920} height={1080} fill={PAPER} />
      <text x={960} y={140} textAnchor="middle" fontSize={110} style={TITLE} fill={INK}>MICROSLEEP</text>
      <text x={960} y={200} textAnchor="middle" fontSize={38} fontFamily="Inter Tight" fontWeight={800} fill={INK} opacity={0.65}>seconds of sleep you don't notice</text>
      <You look={look} mood="normal" x={260} y={250} scale={2.0} />
      <path d="M700,420 C850,380 950,400 1080,440" stroke={INK} strokeWidth={5} strokeDasharray="14 12" fill="none" />
      <g>
        <path d="M1140,470 C1120,350 1250,300 1340,330 C1420,290 1560,320 1570,420 C1640,470 1610,590 1520,600 C1460,650 1300,650 1240,600 C1150,600 1110,540 1140,470 Z" fill="#f3a6b5" stroke={INK} strokeWidth={SW} />
        <path d="M1220,420 C1260,460 1300,400 1340,450 M1380,380 C1400,430 1450,400 1480,450 M1260,540 C1320,520 1360,570 1420,540" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
        {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={11} fill={i < off ? '#6b6b7a' : YEL} stroke={INK} strokeWidth={3} />)}
      </g>
      <g transform="translate(330,860)">
        <rect x={0} y={0} width={360} height={74} rx={37} fill={WHITE} stroke={INK} strokeWidth={5} />
        <text x={180} y={50} textAnchor="middle" fontSize={36} style={TITLE} fill={INK}>EYES: OPEN</text>
      </g>
      <g transform="translate(1180,700)" opacity={lerp(f, 10, 16, 0, 1)}>
        <rect x={0} y={0} width={420} height={74} rx={37} fill="#d9573f" stroke={INK} strokeWidth={5} />
        <text x={210} y={50} textAnchor="middle" fontSize={36} style={TITLE} fill={WHITE}>BRAIN: ASLEEP</text>
      </g>
    </Svg>
  );
};

const ShotTitle: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const a = lerp(f, 0, 10, 0, 1), b = lerp(f, 8, 18, 0, 1);
  return (
    <Svg>
      <Cam z={lerp(f, 0, 75, 1.0, 1.05)} cx={960} cy={540}>
        <NightSky />
        <g opacity={a} transform={`translate(0,${(1 - a) * 30})`}>
          <text x={150} y={430} fontSize={120} style={TITLE} fill={WHITE}>WHAT IF YOU COULD</text>
        </g>
        <g opacity={b} transform={`translate(0,${(1 - b) * 30})`}>
          <text x={150} y={570} fontSize={140} style={TITLE} fill={YEL}>NEVER SLEEP</text>
          <text x={150} y={710} fontSize={140} style={TITLE} fill={WHITE}>AGAIN?</text>
        </g>
        <g filter={look === 'E' ? 'url(#rim)' : undefined}><You look={look} mood="tired" x={1320} y={430} scale={1.55} /></g>
      </Cam>
    </Svg>
  );
};

const NOTE = ['SCIENCE PROJECT', 'Test subject: YOU', 'Day 2 · 0 hours of sleep', '3:02 am · blank, 3 sec', '3:09 am · blank, 2 sec'];
const ShotNotebook: React.FC = () => {
  const f = useCurrentFrame();
  const per = 13;
  const line = Math.min(NOTE.length - 1, Math.floor(f / per));
  const frac = Math.min(1, (f - line * per) / (per - 2));
  const penX = 560 + frac * (NOTE[line].length * 30);
  const penY = 300 + line * 110;
  return (
    <Svg bg="#4a3022">
      <rect width={1920} height={1080} fill="#4a3022" />
      <ellipse cx={960} cy={480} rx={900} ry={520} fill={YEL} opacity={0.08} />
      <Cam z={lerp(f, 0, 70, 1.0, 1.08)} cx={960} cy={560}>
        <g transform="rotate(-3,960,560)">
          <rect x={420} y={150} width={1080} height={860} rx={16} fill={PAPER} stroke={INK} strokeWidth={SW} />
          <line x1={520} y1={150} x2={520} y2={1010} stroke="#e07a7a" strokeWidth={4} />
          {Array.from({length: 7}, (_, i) => <line key={i} x1={420} y1={250 + i * 110} x2={1500} y2={250 + i * 110} stroke="#9fb4e6" strokeWidth={3} />)}
          {NOTE.map((t, i) => {
            const shown = i < line ? 1 : i === line ? frac : 0;
            return (
              <g key={i}>
                <clipPath id={`nb${i}`}><rect x={540} y={300 + i * 110 - 80} width={shown * 950} height={105} /></clipPath>
                <text x={560} y={300 + i * 110} fontFamily="Marker" fontSize={i === 0 ? 60 : 50} fill={i >= 3 ? '#c23b2a' : INK} clipPath={`url(#nb${i})`}>{t}</text>
              </g>
            );
          })}
          <g transform={`translate(${penX},${penY - 22}) rotate(35)`}>
            <rect x={-10} y={-200} width={24} height={190} rx={6} fill={YEL} stroke={INK} strokeWidth={5} />
            <path d="M-10,-10 L14,-10 L2,22 Z" fill="#f2d3a8" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      </Cam>
    </Svg>
  );
};

const ShotEnd: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [80, 105], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Svg>
      <Cam z={lerp(f, 0, 90, 1.75, 1.95)} cx={640} cy={600}>
        <Interior look={look} you="puzzled" zara="knowing" notebook youLook={-1} />
      </Cam>
      <rect width={1920} height={1080} fill="#000" opacity={fade} />
      <text x={960} y={560} textAnchor="middle" fontSize={56} style={TITLE} fill={WHITE} opacity={fade} letterSpacing={10}>EPISODE 1 · HOUR 0</text>
    </Svg>
  );
};

// ------------------------------------------------------------------ timeline
export const Teaser: React.FC<{look: Look}> = ({look}) => {
  const cuts: [number, React.ReactNode][] = [
    [0, <ShotOutside look={look} />],
    [at(1, -0.1), <ShotWheel look={look} />],
    [at(2, -0.1), <ShotInside look={look} z0={1.6} z1={1.75} cx={600} cy={520} you="tired" zara="asleep" zaraTilt={-12} />],
    [at(3, -0.1), <ShotHours look={look} />],
    [at(4, -0.1), <ShotInside look={look} z0={2.3} z1={2.45} cx={1310} cy={470} you="fine" zara="asleep" zaraTilt={-12} />],
    [at(5, -0.1), <ShotPOV />],
    [at(6, -0.05), <ShotCount />],
    [HORN, <ShotSwerve look={look} />],
    [HORN + 22, <ShotInside look={look} z0={1.25} z1={1.35} cx={960} cy={560} shake={0.6} you="shocked" zara="asleep" zaraTilt={-12} />],
    [HORN + 42, <ShotMicrosleep look={look} />],
    [at(10, -0.1), <ShotInside look={look} z0={1.2} z1={1.3} cx={960} cy={540} you="shocked" zara="shocked" zaraLook={1} youLook={-1} />],
    [at(11, -0.1), <ShotTitle look={look} />],
    [at(12, -0.1), <ShotNotebook />],
    [at(12, 2.4), <ShotInside look={look} z0={2.0} z1={2.15} cx={1310} cy={480} you="puzzled" zara="normal" question youLook={-1} />],
    [at(13, -0.1), <ShotEnd look={look} />],
  ];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {cuts.map(([from, node], i) => {
        const to = i + 1 < cuts.length ? cuts[i + 1][0] : DURATION;
        return <Sequence key={i} from={from} durationInFrames={to - from}>{node}</Sequence>;
      })}
    </AbsoluteFill>
  );
};
