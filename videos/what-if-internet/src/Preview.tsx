// Preview frames for the owner: the characters do the action (real phone in hand, mouths, proper sitting, groups on phones).
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Character, POSE, SKIN, usePreload, type Cast } from "./models";
import { Bedroom, Living, Shop, Studio } from "./sets";

type V3 = [number, number, number];
const Cam: React.FC<{ p: V3; l: V3 }> = ({ p, l }) => { const { camera } = useThree(); camera.position.set(...p); camera.lookAt(...l); return null; };
const Scene: React.FC<{ set: React.ReactNode; cast: Cast[]; p: V3; l: V3 }> = ({ set, cast, p, l }) => (
  usePreload(Array.from(new Set(cast.map((c) => c.model)))) ? <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Cam p={p} l={l} />{set}{cast.map((c, i) => <Character key={i} {...c} from={0} />)}
    </ThreeCanvas></AbsoluteFill> : null);

const HERO = { model: "Casual_Male", skin: SKIN.brown };
const SIT = (x: number, extra: Partial<Cast> = {}): Cast => ({ model: "Casual_Male", pos: [x, 0.6, -2.95], play: [["Idle", 0]], ...extra, pose: { ...POSE.chairLegs, ...(extra.pose ?? {}) } });

/** 1. Wakes up, checks the phone: no internet (shocked face, phone in hand) */
export const P1: React.FC = () => <Scene set={<Bedroom />} p={[-1.0, 3.1, 5.6]} l={[-0.8, 2.2, -2.6]} cast={[{ ...HERO, pos: [-0.8, 0, -2.6], rot: 0.2, play: [["Idle", 0]], pose: POSE.phone, hold: "phone", mouth: "o" }]} />;
/** 2. On the couch, legs over the edge, scrolling */
export const P2: React.FC = () => <Scene set={<Living />} p={[1.5, 3.2, 7]} l={[0, 1.8, -3.4]} cast={[SIT(0, { ...HERO, pose: POSE.phone, hold: "phone", mouth: "smile" })]} />;
/** 3. Family group: everyone on their phones, talking */
export const P3: React.FC = () => <Scene set={<Living />} p={[0, 4.4, 15.5]} l={[0, 1.9, -2.2]} cast={[
  SIT(-1.5, { model: "OldClassy_Female", skin: SKIN.warm, pose: POSE.phone, hold: "phone", mouth: "talk" }),
  SIT(1.5, { model: "OldClassy_Male", skin: SKIN.deep, pose: POSE.phone, hold: "phone", mouth: "smile" }),
  { model: "Casual2_Female", skin: SKIN.tan, pos: [-2.1, 0, 0.6], rot: 0.35, play: [["Idle", 0]], pose: POSE.phone, hold: "phone", mouth: "o" },
  { model: "Casual_Bald", skin: SKIN.brown, pos: [2.1, 0, 0.9], rot: -0.35, play: [["Idle", 10]], pose: POSE.phone, hold: "phone", mouth: "talk" }]} />;
/** 4. At the shop: "I'll transfer", the shopkeeper is not impressed */
export const P4: React.FC = () => <Scene set={<Shop />} p={[0.2, 3.6, 9.5]} l={[2.2, 2.3, -1.2]} cast={[
  { ...HERO, pos: [1.0, 0, 0.9], rot: 1.9, play: [["Idle", 0]], pose: POSE.phone, hold: "phone", mouth: "sad" },
  { model: "Worker_Female", skin: SKIN.deep, pos: [3.6, 0, -3.0], rot: -0.35, play: [["Idle", 0]], mouth: "flat", wear: [] }]} />;

/** Looks for our host: same body, different styling */
const LOOKS: Partial<Cast>[] = [
  { tint: { Shirt: "#1f9d55", Pants: "#2f4fbf", Hair: "#1c120b" }, wear: ["headphones"] },
  { tint: { Shirt: "#ff8a1f", Pants: "#222", Hair: "#1c120b" }, wear: ["glasses"] },
  { tint: { Shirt: "#ffffff", Pants: "#3a86ff", Hair: "#1c120b" }, wear: ["cap"] },
  { tint: { Shirt: "#7c3aed", Pants: "#111", Hair: "#2a1a10" }, wear: ["glasses", "headphones"] },
];
export const Looks: React.FC = () => <Scene set={<Studio mic={false} />} p={[0, 2.8, 23]} l={[0, 1.8, 0]}
  cast={LOOKS.map((L, i) => ({ ...HERO, ...L, pos: [-3.3 + i * 2.2, 0, 0], play: [["Idle", i * 7]], mouth: "smile" } as Cast))} />;

const KN: [number, number, number][] = [[0, 1.35, 0], [0, -1.35, 0], [1.35, 0, 0], [-1.35, 0, 0], [0, 0, 1.35], [0, 0, -1.35]];
export const DKnee: React.FC = () => <Scene set={<Living />} p={[14, 2.5, -3.0]} l={[0, 1.6, -3.0]}
  cast={KN.map((r, i) => ({ model: "Casual_Male", skin: SKIN.brown, pos: [0, 0.95, -0.8 - i * 0.0], rot: 0, play: [["SitDown", -60]], upper: "Idle", pose: { "LowerLeg.L": r, "LowerLeg.R": r } } as Cast)).map((c, i) => ({ ...c, pos: [0, 0.95 + i * 0, -9 + i * 2.6] as [number, number, number] }))} />;

export const DThigh: React.FC = () => <Scene set={<Studio mic={false} ring={false} />} p={[0, 2.5, 30]} l={[0, 1.8, 0]}
  cast={KN.map((r, i) => ({ model: "Casual_Male", skin: SKIN.brown, pos: [-6.5 + i * 2.6, 0.6, 0], rot: Math.PI / 2, play: [["Idle", 0]], pose: { "UpperLeg.L": r.map((v) => v * 1.15) as [number, number, number], "UpperLeg.R": r.map((v) => v * 1.15) as [number, number, number] } } as Cast))} />;

const SITS: [number, number][] = [[-1.6, 1.6], [-1.8, 1.8], [-1.5, 1.9], [-1.7, 1.5]];
export const DSit: React.FC = () => <Scene set={<Studio mic={false} ring={false} />} p={[0, 2.2, 26]} l={[0, 1.6, 0]}
  cast={SITS.map(([u, l], i) => ({ model: "Casual_Male", skin: SKIN.brown, pos: [-4.5 + i * 3, 0.9, 0], rot: Math.PI / 2, play: [["Idle", 0]], pose: { "UpperLeg.L": [u, 0, 0], "UpperLeg.R": [u, 0, 0], "LowerLeg.L": [l, 0, 0], "LowerLeg.R": [l, 0, 0] } } as Cast))} />;
