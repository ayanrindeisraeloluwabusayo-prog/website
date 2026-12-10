// Motion test: library animations on our cartoon characters (5 s).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Character, POSE, SKIN, usePreload, type Cast } from "./models";
import { Living } from "./sets";
import { FONT } from "./cards";
const Cam: React.FC = () => { const { camera } = useThree(); camera.position.set(0, 3.2, 15); camera.lookAt(0, 1.9, -1.5); return null; };
const T = { tint: { Shirt: "#1f9d55", Pants: "#2f4fbf", Hair: "#1c120b" } };
const CAST: (Cast & { label: string })[] = [
  { label: "phone call", model: "Casual_Male", skin: SKIN.brown, ...T, pos: [-1.95, 0, 0.6], rot: 0.3, ual: [["Idle_TalkingPhone_Loop", 0]], hold: "phone", mouth: "talk" },
  { label: "talking", model: "Casual2_Female", skin: SKIN.tan, pos: [-0.65, 0, 1.4], rot: 0.1, ual: [["Idle_Talking_Loop", 0]], mouth: "talk" },
  { label: "no", model: "Casual_Bald", skin: SKIN.deep, pos: [0.65, 0, 1.4], rot: -0.1, ual: [["Idle_No_Loop", 0]], mouth: "flat" },
  { label: "dance", model: "Casual3_Female", skin: SKIN.warm, pos: [1.95, 0, 0.6], rot: -0.3, ual: [["Dance_Loop", 0]], mouth: "smile" },
  { label: "sit + talk", model: "OldClassy_Male", skin: SKIN.deep, pos: [0, 0.6, -2.95], play: [["Idle", 0]], pose: POSE.chairLegs, ual: [["Sitting_Talking_Loop", 0]], ualUpperOnly: true, mouth: "talk" },
];
export const UalTest: React.FC = () => {
  const f = useCurrentFrame();
  if (!usePreload(Array.from(new Set(CAST.map((c) => c.model))))) return null;
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <Cam /><Living />
    {CAST.map((c, i) => <Character key={i} {...c} from={0} />)}
  </ThreeCanvas>
  <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff" }}>NEW SMOOTH ANIMATIONS · TEST</div>
  <div style={{ position: "absolute", bottom: 160, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 32, color: "#FFE23B" }}>phone call · talking · "no" · dance · sitting and talking</div>
  <div style={{ display: "none" }}>{f}</div></AbsoluteFill>;
};
