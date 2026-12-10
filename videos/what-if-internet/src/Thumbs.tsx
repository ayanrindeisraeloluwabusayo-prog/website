// Four thumbnail options in the video's own look (big outlined italic words, Studio Green, our host).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Shot3D, HERO } from "./Film";
import { Studio, Living } from "./sets";
import { Week, Phone, FONT } from "./cards";
import { usePreload, SKIN } from "./models";

const T: React.FC<{ text: string; color: string; top: number; size: number }> = ({ text, color, top, size }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: size, lineHeight: 0.98, letterSpacing: -1,
    color, paintOrder: "stroke fill", WebkitTextStroke: "24px #0b0b10", filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.35))" } as React.CSSProperties}>{text}</div>
);
const studio = { w: 0, set: () => <Studio />, cast: [{ ...HERO, play: [["Idle", 0]] as [never, number][] }], cam: { p: [0, 3.0, 9.0] as [number, number, number], l: [0, 2.0, 0] as [number, number, number] } };
const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => (usePreload(["Casual_Male"]) ? <AbsoluteFill style={{ background: "#0f4d3a" }}>{children}</AbsoluteFill> : null);

export const ThumbA: React.FC = () => <Wrap><Shot3D shot={studio as never} len={1} />
  <T text="NO INTERNET" color="#ffffff" top={110} size={150} /><T text="FOR 7 DAYS?" color="#FFE23B" top={1330} size={150} /></Wrap>;
export const ThumbB: React.FC = () => <Wrap><Shot3D shot={{ ...studio, set: () => <Living /> , cast: [{ ...HERO, pos: [0, 0.95, -3.9], play: [["SitDown", -60]] }], cam: { p: [0, 3.4, 7.5], l: [0, 2.2, -3] } } as never} len={1} />
  <Phone at={-20} screen="offline" top={150} /><T text="WHOLE WEEK" color="#FFE23B" top={1250} size={140} /><T text="OFFLINE?" color="#ffffff" top={1390} size={150} /></Wrap>;
export const ThumbC: React.FC = () => <Wrap><Shot3D shot={studio as never} len={1} />
  <T text="What if" color="#FFE23B" top={90} size={130} /><T text="the internet" color="#ffffff" top={225} size={130} />
  <T text="went off for" color="#ffffff" top={1310} size={130} /><T text="a whole week?" color="#7CFF6B" top={1445} size={130} /></Wrap>;
export const ThumbD: React.FC = () => <Wrap><Shot3D shot={{ ...studio, cast: [{ ...HERO, skin: SKIN.brown, play: [["Defeat", 0]] }] } as never} len={1} />
  <Week at={-80} top={150} /><T text="THE INTERNET" color="#ffffff" top={1250} size={128} /><T text="IS GONE" color="#ef4444" top={1385} size={160} /></Wrap>;
