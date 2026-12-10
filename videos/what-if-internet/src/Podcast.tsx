// "What If" format, look of the owner's reference images: low-poly host at a warm podcast desk (ring light, monitor,
// plants, boom mic) and a stage with a giant screen and a crowd. Preview of the first ~20 s of the internet script.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { WORDS } from "./speech";
import { VOICE_ENV } from "./voiceEnv";
import { FONT } from "./cards";

const W = WORDS;
const F = (i: number) => W[i].at;
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));

// ---------- materials ----------
const flat = (c: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.7, ...extra });
const M = {
  skin: flat("#7a4a2b", { roughness: 0.6 }), beard: flat("#2e1b10"), hair: flat("#45c04f", { roughness: 0.55 }), white: flat("#f4f4f0", { roughness: 0.8 }),
  black: flat("#141417", { roughness: 0.5 }), red: flat("#e8363a", { roughness: 0.45 }), eye: flat("#0b0b0e", { roughness: 0.2 }), shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
  mouth: flat("#3a0d10"), teeth: flat("#ffffff"), tongue: flat("#e86a78"), jeans: flat("#3d5fa8"), shoe: flat("#202026"),
};

// ---------- the host ----------
type Pose = { talk: number; blink: number; head: V3; armR: V3; foreR: number; armL: V3; foreL: number; mood: "talk" | "shock" | "smile"; standing?: boolean };
const Hand: React.FC<{ open?: number }> = ({ open = 1 }) => (
  <group>
    <mesh material={M.skin} castShadow><boxGeometry args={[0.2, 0.08, 0.22]} /></mesh>
    {[-0.07, -0.023, 0.023, 0.07].map((x, i) => (
      <group key={i} position={[x, 0, 0.11]} rotation={[-(1 - open) * 1.3, 0, 0]}>
        <mesh material={M.skin} position={[0, 0, 0.07]} castShadow><boxGeometry args={[0.042, 0.05, 0.15 - Math.abs(i - 1.5) * 0.02]} /></mesh>
      </group>))}
    <group position={[0.11, 0, 0.0]} rotation={[0, -0.7, 0]}><mesh material={M.skin} position={[0.05, 0, 0]} castShadow><boxGeometry args={[0.11, 0.05, 0.05]} /></mesh></group>
  </group>
);
const Arm: React.FC<{ side: 1 | -1; a: V3; fore: number }> = ({ side, a, fore }) => (
  <group position={[side * 0.58, 0.3, 0]} rotation={a}>
    <mesh material={M.white} position={[0, -0.18, 0]} castShadow><cylinderGeometry args={[0.15, 0.13, 0.38, 6]} /></mesh>
    <mesh material={M.skin} position={[0, -0.36, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.12, 6]} /></mesh>
    <group position={[0, -0.4, 0]} rotation={[fore, 0, 0]}>
      <mesh material={M.skin} position={[0, -0.2, 0]} castShadow><cylinderGeometry args={[0.095, 0.085, 0.4, 6]} /></mesh>
      <group position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}><Hand /></group>
    </group>
  </group>
);
export const Host: React.FC<{ pose: Pose; pos?: V3; rot?: number; scale?: number }> = ({ pose, pos = [0, 0, 0], rot = 0, scale = 1 }) => {
  const open = pose.mood === "shock" ? 0.9 : 0.12 + 0.75 * pose.talk;
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={scale}>
      {pose.standing ? <group position={[0, -1.25, 0]}>
        {[-0.22, 0.22].map((x) => <group key={x}><mesh material={M.jeans} position={[x, 0.55, 0]} castShadow><cylinderGeometry args={[0.17, 0.15, 1.1, 6]} /></mesh>
          <mesh material={M.shoe} position={[x, 0.0, 0.08]} castShadow><boxGeometry args={[0.26, 0.14, 0.4]} /></mesh></group>)}
      </group> : null}
      {/* torso: white shirt, collar, black tie */}
      <mesh material={M.white} castShadow position={[0, -0.25, 0]}><cylinderGeometry args={[0.6, 0.5, 1.1, 7]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={M.white} position={[s * 0.13, 0.33, 0.27]} rotation={[0.3, 0, s * 0.6]} castShadow><boxGeometry args={[0.22, 0.04, 0.18]} /></mesh>)}
      <mesh material={M.black} position={[0, 0.27, 0.4]} castShadow><boxGeometry args={[0.1, 0.09, 0.06]} /></mesh>
      <mesh material={M.black} position={[0, -0.12, 0.44]} rotation={[0.08, 0, 0]} castShadow><boxGeometry args={[0.12, 0.72, 0.03]} /></mesh>
      <mesh material={M.skin} position={[0, 0.42, 0]}><cylinderGeometry args={[0.15, 0.17, 0.2, 6]} /></mesh>
      <Arm side={-1} a={pose.armR} fore={pose.foreR} />
      <Arm side={1} a={pose.armL} fore={pose.foreL} />
      {/* head */}
      <group position={[0, 0.88, 0.02]} rotation={pose.head}>
        <mesh material={M.skin} castShadow scale={[1, 1.05, 0.95]}><icosahedronGeometry args={[0.46, 1]} /></mesh>
        <mesh material={M.beard} position={[0, -0.23, -0.01]} scale={[0.96, 0.42, 0.95]}><icosahedronGeometry args={[0.45, 1]} /></mesh>
        <mesh material={M.hair} position={[0, 0.25, -0.05]} scale={[1.04, 0.56, 1.0]}><icosahedronGeometry args={[0.46, 1]} /></mesh>
        {/* face */}
        {[-0.15, 0.15].map((x) => <group key={x} position={[x, 0.03, 0.41]}>
          <mesh material={M.eye} scale={[0.85, Math.max(0.08, 1.15 - pose.blink), 0.6]}><sphereGeometry args={[0.062, 12, 10]} /></mesh>
          <mesh material={M.shine} position={[0.02, 0.025, 0.035]} scale={[1, Math.max(0.05, 1 - pose.blink), 1]}><sphereGeometry args={[0.012, 6, 4]} /></mesh>
          <mesh material={M.black} position={[0, 0.12 + (pose.mood === "shock" ? 0.04 : 0), 0.0]} rotation={[0, 0, (x > 0 ? -1 : 1) * (pose.mood === "shock" ? -0.15 : 0.05)]}><boxGeometry args={[0.16, 0.045, 0.04]} /></mesh></group>)}
        <mesh material={flat("#6a3f24")} position={[0, -0.07, 0.45]}><boxGeometry args={[0.1, 0.1, 0.09]} /></mesh>
        <group position={[0, -0.2, 0.41]}>
          <mesh material={M.mouth} scale={[pose.mood === "shock" ? 0.6 : 1, open, 1]}><sphereGeometry args={[0.11, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
          <mesh material={M.teeth} position={[0, -0.005, 0.03]} scale={[pose.mood === "shock" ? 0.55 : 0.9, 1, 1]}><boxGeometry args={[0.15, 0.025, 0.02]} /></mesh>
          <mesh material={M.tongue} position={[0, -0.07 * open, 0.02]} scale={[0.7, 0.35 * open + 0.01, 0.5]}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
        </group>
        {/* headphones */}
        <mesh material={M.black} rotation={[0, 0, 0]} position={[0, 0.06, -0.02]}><torusGeometry args={[0.5, 0.045, 6, 20, Math.PI]} /></mesh>
        {[-1, 1].map((s) => <group key={s} position={[s * 0.5, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={M.red} castShadow><cylinderGeometry args={[0.2, 0.2, 0.15, 14]} /></mesh>
          <mesh material={M.black} position={[0, -s * 0.08, 0]}><cylinderGeometry args={[0.16, 0.16, 0.03, 14]} /></mesh></group>)}
      </group>
    </group>
  );
};

// ---------- the podcast studio ----------
const canvasTex = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 384) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Leaf: React.FC<{ p: V3; r: number; s?: number }> = ({ p, r, s = 1 }) => (
  <mesh position={p} rotation={[0.2, 0.3, r]} scale={[0.16 * s, 0.2 * s, 0.03]} castShadow><sphereGeometry args={[1, 6, 4]} /><meshStandardMaterial color="#5fbf4a" flatShading roughness={0.6} /></mesh>
);
const Globe: React.FC<{ p: V3; r: number; f: number }> = ({ p, r, f }) => (
  <group position={p} rotation={[0.3, f * 0.01, 0]}>
    <mesh><icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color="#2f7be0" flatShading roughness={0.5} /></mesh>
    {[[1, 0.6, 1.2], [-1.4, 1, 0.6], [0.3, -0.9, 1.5], [-0.6, -0.3, -1.6], [1.3, 0.2, -1.1], [0.2, 1.4, -0.4]].map((q, i) => (
      <mesh key={i} position={new THREE.Vector3(...(q as V3)).normalize().multiplyScalar(r * 0.92)}><icosahedronGeometry args={[r * 0.38, 0]} /><meshStandardMaterial color="#47c95a" flatShading /></mesh>))}
  </group>
);
export const Studio2: React.FC<{ screen: "globe" | "offline" | "fix"; fixStep?: number }> = ({ screen, fixStep = 0 }) => {
  const f = useCurrentFrame();
  const off = useMemo(() => canvasTex((g, w, h) => {
    g.fillStyle = "#0d3b2c"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#9ca3af"; g.lineWidth = 18; g.lineCap = "round";
    for (const [r, y] of [[120, 250], [80, 250], [40, 250]]) { g.beginPath(); g.arc(w / 2, y, r, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    g.strokeStyle = "#ef4444"; g.lineWidth = 22; g.beginPath(); g.moveTo(w / 2 - 120, 110); g.lineTo(w / 2 + 120, 280); g.stroke();
    g.fillStyle = "#ffffff"; g.font = "800 52px Poppins, sans-serif"; g.textAlign = "center"; g.fillText("NO INTERNET", w / 2, 350);
  }), []);
  const fixTex = useMemo(() => [0, 1, 2, 3].map((k) => canvasTex((g, w, h) => {
    g.fillStyle = "#0d3b2c"; g.fillRect(0, 0, w, h); g.font = "700 40px Poppins, sans-serif"; g.textAlign = "left";
    ["Restart phone", "Data off and on", "SIM out and in"].forEach((t, i) => {
      const y = 100 + i * 100; const done = i < k;
      g.fillStyle = done ? "#ef4444" : "#334155"; g.beginPath(); g.arc(70, y - 14, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.fillText(done ? "✕" : "", 56, y); g.fillStyle = done ? "#fca5a5" : "#ffffff"; g.fillText(t, 120, y);
      if (done) { g.strokeStyle = "#ef4444"; g.lineWidth = 5; g.beginPath(); g.moveTo(120, y - 14); g.lineTo(120 + g.measureText(t).width, y - 14); g.stroke(); }
    });
  })), []);
  const bars = [0.25, 0.4, 0.55, 0.75, 1.0];
  return (
    <>
      <color attach="background" args={["#08261d"]} />
      <fog attach="fog" args={["#08261d", 9, 22]} />
      <hemisphereLight args={["#ffe6c7", "#1a3a2e", 0.95]} />
      <directionalLight position={[2.0, 3.5, 5]} intensity={2.4} color="#ffd9ad" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={8} shadow-bias={-0.0005}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} />
      <pointLight position={[0, 1.6, -1.6]} intensity={12} distance={6} color="#ffcf8a" />
      <pointLight position={[0, 1.2, 2.5]} intensity={5} distance={6} color="#fff0dc" />
      <pointLight position={[-1.75, 0.8, -0.9]} intensity={6} distance={4} color="#ffb766" />
      <pointLight position={[2.4, 1.4, 0.4]} intensity={3} distance={5} color="#7dffcf" />
      {/* foam wall */}
      {Array.from({ length: 9 }, (_, i) => Array.from({ length: 7 }, (_, j) => (
        <mesh key={`${i}-${j}`} position={[(i - 4) * 0.82, -1.2 + j * 0.82, -2.3]} receiveShadow><boxGeometry args={[0.78, 0.78, 0.18]} /><meshStandardMaterial color={(i + j) % 2 ? "#0f3d2f" : "#0c3328"} roughness={0.95} /></mesh>)))}
      {/* ring light behind the host */}
      <mesh position={[0, 1.0, -2.05]}><torusGeometry args={[1.45, 0.05, 10, 64]} /><meshBasicMaterial color="#ffe2a8" /></mesh>
      <mesh position={[0, 1.0, -2.1]}><torusGeometry args={[1.45, 0.22, 10, 64]} /><meshBasicMaterial color="#ffc86b" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      {/* shelves, books, plant, lamp on the left */}
      {[0.1, 1.05].map((y) => <mesh key={y} position={[-1.75, y, -1.7]} castShadow receiveShadow><boxGeometry args={[1.3, 0.07, 0.5]} /><meshStandardMaterial color="#3b2b22" /></mesh>)}
      {[["#f1e7c9", 0.62], ["#2d6a6a", 0.56], ["#4f8a5b", 0.5]].map(([c, h], i) => <mesh key={i} position={[-2.1 + i * 0.16, 1.09 + (h as number) / 2, -1.7]} castShadow><boxGeometry args={[0.13, h as number, 0.36]} /><meshStandardMaterial color={c as string} /></mesh>)}
      <mesh position={[-1.75, 0.38, -1.62]}><sphereGeometry args={[0.24, 16, 12]} /><meshBasicMaterial color="#ffe4a6" /></mesh>
      <mesh position={[-1.75, 0.38, -1.62]}><sphereGeometry args={[0.55, 16, 12]} /><meshBasicMaterial color="#ffc46b" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <Leaf key={i} p={[-1.55 + Math.sin(i * 1.7) * 0.25, 2.3 - i * 0.12, -1.55 + Math.cos(i) * 0.1]} r={i * 0.7} s={0.9 + (i % 3) * 0.12} />)}
      <mesh position={[-1.6, 2.35, -1.65]}><boxGeometry args={[0.4, 0.3, 0.3]} /><meshStandardMaterial color="#e9e2d0" /></mesh>
      {/* monitor on the right */}
      <group position={[1.55, 1.55, -1.25]} rotation={[0, -0.4, 0]}>
        <mesh castShadow><boxGeometry args={[1.6, 1.15, 0.08]} /><meshStandardMaterial color="#1f2328" roughness={0.4} /></mesh>
        <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.5, 1.05]} /><meshBasicMaterial color="#0d3b2c" /></mesh>
        <mesh position={[0, 0, 0.042]}><planeGeometry args={[1.58, 1.13]} /><meshBasicMaterial color="#ffcf7a" transparent opacity={0.5} /></mesh>
        <mesh position={[0, 0, 0.047]}><planeGeometry args={[1.5, 1.05]} /><meshBasicMaterial color="#0d3b2c" /></mesh>
        {screen === "globe" ? <>
          <Globe p={[0.15, 0.18, 0.25]} r={0.3} f={f} />
          {bars.map((b, i) => <mesh key={i} position={[-0.25 + i * 0.13, -0.42 + (b * 0.35) / 2, 0.06]}><boxGeometry args={[0.09, b * 0.35, 0.01]} /><meshBasicMaterial color="#86efac" /></mesh>)}
        </> : <mesh position={[0, 0, 0.05]}><planeGeometry args={[1.5, 1.05]} /><meshBasicMaterial map={screen === "offline" ? off : fixTex[Math.min(3, fixStep)]} /></mesh>}
      </group>
      {/* desk with mug, book, boom mic */}
      <mesh position={[0, -0.55, 0.55]} castShadow receiveShadow><boxGeometry args={[5.5, 0.12, 1.5]} /><meshStandardMaterial color="#26262c" roughness={0.35} metalness={0.1} /></mesh>
      <group position={[-0.95, -0.27, 0.75]}>
        <mesh castShadow><cylinderGeometry args={[0.17, 0.16, 0.42, 20]} /><meshStandardMaterial color="#f5f5f2" roughness={0.3} /></mesh>
        <mesh position={[-0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.09, 0.03, 8, 16]} /><meshStandardMaterial color="#f5f5f2" /></mesh>
        <mesh position={[0, -0.22, 0]}><cylinderGeometry args={[0.27, 0.27, 0.03, 24]} /><meshStandardMaterial color="#1f6b45" /></mesh>
      </group>
      <mesh position={[1.05, -0.42, 0.85]} rotation={[0, 0.3, 0]} castShadow><boxGeometry args={[0.8, 0.16, 0.55]} /><meshStandardMaterial color="#1f6b45" /></mesh>
      <mesh position={[1.05, -0.42, 0.85]} rotation={[0, 0.3, 0]}><boxGeometry args={[0.76, 0.12, 0.56]} /><meshStandardMaterial color="#f1e7c9" /></mesh>
      <group position={[0.95, -0.49, 0.45]}>
        <mesh><cylinderGeometry args={[0.25, 0.28, 0.06, 20]} /><meshStandardMaterial color="#111" roughness={0.3} /></mesh>
        <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.035, 0.035, 0.8, 8]} /><meshStandardMaterial color="#1a1a1e" metalness={0.5} roughness={0.3} /></mesh>
        <mesh position={[-0.3, 1.05, 0.1]} rotation={[0.2, 0, 0.9]} castShadow><capsuleGeometry args={[0.13, 0.34, 6, 14]} /><meshStandardMaterial color="#1b1b20" roughness={0.9} /></mesh>
        <mesh position={[0.0, 0.95, 0.0]} rotation={[0, 0, 0.55]}><cylinderGeometry args={[0.03, 0.03, 0.6, 8]} /><meshStandardMaterial color="#1a1a1e" metalness={0.5} /></mesh>
      </group>
    </>
  );
};

// ---------- the stage ----------
const crowdColors = ["#7c3aed", "#f59e0b", "#3b82f6", "#ef4444", "#10b981", "#ec4899", "#eab308", "#6366f1"];
export const Stage: React.FC<{ checks: number; week: number }> = ({ checks, week }) => {
  const f = useCurrentFrame();
  const crowd = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: ((i * 37) % 70) / 70 * 9 - 4.5, z: 2.2 + Math.floor(i / 14) * 0.7 + ((i * 13) % 7) * 0.05, c: crowdColors[i % 8], ph: i * 1.7, up: i % 3 !== 0 })), []);
  const screen = useMemo(() => [0, 1, 2, 3].map((k) => canvasTex((g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, "#0e4a3a"); grad.addColorStop(1, "#062a22"); g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.textAlign = "center"; const items = [["SLOW?", false], ["NETWORK ISSUES?", false], ["COMPLETELY GONE", true]] as const;
    items.forEach(([t, ok], i) => {
      const x = 170 + i * 340, y = 250; const on = i < k;
      g.fillStyle = on ? (ok ? "#16a34a" : "#b91c1c") : "#14532d"; g.strokeStyle = on ? (ok ? "#86efac" : "#fca5a5") : "#3f6f5b"; g.lineWidth = 8;
      g.beginPath(); g.roundRect(x - 150, y - 110, 300, 220, 36); g.fill(); g.stroke();
      g.fillStyle = "#fff"; g.font = "900 110px Poppins, sans-serif"; g.fillText(on ? (ok ? "✓" : "✕") : "?", x, y + 20);
      g.font = "800 34px Poppins, sans-serif"; g.fillText(t, x, y + 160);
    });
  }, 1024, 512)), []);
  const weekTex = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => canvasTex((g, w, h) => {
    g.fillStyle = "#062a22"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "800 46px Poppins, sans-serif"; g.fillText("INTERNET STATUS: THIS WEEK", w / 2, 90);
    "MTWTFSS".split("").forEach((d, i) => { const x = 90 + i * 140; g.fillStyle = i < k ? "#7f1d1d" : "#14532d"; g.beginPath(); g.roundRect(x - 55, 160, 110, 200, 24); g.fill();
      g.fillStyle = "#fff"; g.font = "800 44px Poppins, sans-serif"; g.fillText(d, x, 230); if (i < k) { g.fillStyle = "#f87171"; g.font = "900 80px Poppins, sans-serif"; g.fillText("✕", x, 330); } });
  }, 1024, 512)), []);
  return (
    <>
      <color attach="background" args={["#05140f"]} />
      <fog attach="fog" args={["#05140f", 12, 30]} />
      <hemisphereLight args={["#b9ffe6", "#05140f", 0.45]} />
      <directionalLight position={[-3, 6, 6]} intensity={1.8} color="#ffe0b0" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-3} />
      <pointLight position={[0, 3, 3]} intensity={10} distance={10} color="#ffd59a" />
      <directionalLight position={[0, 2, 12]} intensity={1.4} color="#ffd8b0" />
      {/* truss and spotlights */}
      <mesh position={[0, 6.2, -1]}><boxGeometry args={[14, 0.25, 0.25]} /><meshStandardMaterial color="#2a2f35" metalness={0.6} roughness={0.4} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <group key={i} position={[-5.25 + i * 1.5, 5.95, -1]}>
        <mesh><cylinderGeometry args={[0.13, 0.16, 0.3, 10]} /><meshStandardMaterial color="#111" /></mesh>
        <mesh position={[0, -0.16, 0]}><circleGeometry args={[0.12, 12]} /><meshBasicMaterial color="#fff3c4" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -2.2, 0.4]} rotation={[0.18, 0, 0]}><coneGeometry args={[0.9, 4.2, 18, 1, true]} /><meshBasicMaterial color="#ffe7a8" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </group>)}
      {/* curved giant screen */}
      <mesh position={[0, 3.0, -3.2]}><cylinderGeometry args={[9, 9, 4.2, 48, 1, true, Math.PI - 0.62, 1.24]} /><meshStandardMaterial color="#0b3a2d" side={THREE.BackSide} roughness={0.5} /></mesh>
      <mesh position={[0, 3.2, -2.75]}><planeGeometry args={[5.6, 2.8]} /><meshBasicMaterial map={week > 0 ? weekTex[Math.min(7, week)] : screen[Math.min(3, checks)]} /></mesh>
      <mesh position={[0, 3.2, -2.77]}><planeGeometry args={[5.8, 3.0]} /><meshBasicMaterial color="#86efac" transparent opacity={0.45} /></mesh>
      <mesh position={[-4.2, 3.4, -2.6]}><torusGeometry args={[0.85, 0.13, 10, 40]} /><meshBasicMaterial color="#fff1c9" /></mesh>
      {/* stage floor with a glowing edge */}
      <mesh position={[0, -0.05, -0.5]} receiveShadow><boxGeometry args={[12, 0.1, 4.5]} /><meshStandardMaterial color="#14201c" roughness={0.4} metalness={0.2} /></mesh>
      <mesh position={[0, 0.0, 1.76]}><boxGeometry args={[12, 0.05, 0.05]} /><meshBasicMaterial color="#facc15" /></mesh>
      <mesh position={[0, -3, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 12]} /><meshStandardMaterial color="#0a0f0d" /></mesh>
      {/* crowd */}
      {crowd.map((p, i) => { const b = Math.max(0, Math.sin(f * 0.25 + p.ph)) * 0.12; return (
        <group key={i} position={[p.x, -1.3 + b, p.z]}>
          <mesh material={flat(p.c)}><cylinderGeometry args={[0.24, 0.28, 0.7, 6]} /></mesh>
          <mesh material={M.skin} position={[0, 0.55, 0]}><icosahedronGeometry args={[0.2, 1]} /></mesh>
          <mesh material={M.beard} position={[0, 0.66, -0.03]} scale={[1.05, 0.6, 1.05]}><icosahedronGeometry args={[0.2, 1]} /></mesh>
          {p.up ? <mesh material={M.skin} position={[0.25, 0.55 + Math.sin(f * 0.3 + p.ph) * 0.08, 0]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.06, 0.06, 0.6, 5]} /></mesh> : null}
        </group>); })}
    </>
  );
};

// ---------- captions in the reference styles ----------
/** Hook: white bold italic, key words on a yellow pill, green swoosh underline, little spark lines. */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => ({ opacity: f >= W[i].at - 1 ? 1 : 0, transform: `scale(${interpolate(f, [W[i].at - 1, W[i].at + 4], [0.6, 1], clamp)})`, display: "inline-block", marginRight: 18 });
  const txt: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontStyle: "italic", color: "#fff", textShadow: "0 6px 18px rgba(0,0,0,0.55)", letterSpacing: -1 };
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1270, textAlign: "center" }}>
    <svg viewBox="0 0 60 60" style={{ position: "absolute", left: 150, top: -10, width: 70, height: 70, opacity: f >= W[0].at ? 1 : 0 }}>
      {[[10, 40, 28, 30], [22, 10, 30, 26], [4, 22, 22, 24]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#facc15" strokeWidth="6" strokeLinecap="round" />)}</svg>
    <div style={{ ...txt, fontSize: 104 }}><span style={w(0)}>What</span><span style={w(1)}>if</span></div>
    <div style={{ display: "inline-block", marginTop: 12, background: "#fde047", borderRadius: 28, padding: "4px 30px 10px", opacity: f >= W[2].at - 1 ? 1 : 0, transform: `scale(${interpolate(f, [W[2].at - 1, W[2].at + 5], [0.7, 1], clamp)}) rotate(-1deg)` }}>
      <span style={{ ...txt, color: "#111", textShadow: "none", fontSize: 108 }}>the internet</span></div>
    <div style={{ ...txt, fontSize: 92, marginTop: 14 }}>{[4, 5, 6, 7, 8, 9].map((i) => <span key={i} style={w(i)}>{W[i].w}</span>)}</div>
    <svg viewBox="0 0 400 30" style={{ width: 520, height: 40, marginTop: 6, opacity: ramp(f, W[9].at, W[9].at + 8) }}>
      <path d="M10 20 Q120 4 220 14 T390 10" fill="none" stroke="#4ade80" strokeWidth="9" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - ramp(f, W[9].at, W[9].at + 10))} /></svg>
  </div>;
};
/** Running captions: dark glass box with green corners, white text, key word yellow, a small waveform below. */
const PHR: { a: number; b: number; key?: number }[] = (() => {
  const out: { a: number; b: number }[] = []; let a = 10;
  for (let i = 10; i < W.length; i++) { const end = /[.,?!:;"]$|\.\.\.$/.test(W[i].w) || i - a >= 5; if (end) { out.push({ a, b: i }); a = i + 1; } }
  return out;
})();
const KEY = new Set(["internet", "gone.", "phone,", "week.", "panic.", "SIM", "Completely", "slow.", "network", "restart", "data"]);
const Caption: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  if (f < F(10) - 2 || f >= until) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2));
  if (!ph) return null;
  const k = ramp(f, W[ph.a].at - 2, W[ph.a].at + 4);
  const corner = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 44, height: 44, borderColor: "#4ade80", borderStyle: "solid", ...s }} />;
  return <div style={{ position: "absolute", left: 70, right: 70, top: 1400, opacity: 0.4 + 0.6 * k, transform: `translateY(${(1 - k) * 14}px)` }}>
    <div style={{ position: "relative", background: "rgba(10,18,16,0.72)", borderRadius: 30, padding: "30px 30px", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontStyle: "italic", fontSize: 60, lineHeight: 1.15, color: "#fff" }}>
      {corner({ left: 0, top: 0, borderWidth: "6px 0 0 6px", borderTopLeftRadius: 30 })}{corner({ right: 0, top: 0, borderWidth: "6px 6px 0 0", borderTopRightRadius: 30 })}
      {corner({ left: 0, bottom: 0, borderWidth: "0 0 6px 6px", borderBottomLeftRadius: 30 })}{corner({ right: 0, bottom: 0, borderWidth: "0 6px 6px 0", borderBottomRightRadius: 30 })}
      {W.slice(ph.a, ph.b + 1).map((x, i) => <span key={i} style={{ color: KEY.has(x.w) || KEY.has(x.w.replace(/[.,]/g, "")) ? "#fde047" : "#fff" }}>{x.w} </span>)}
    </div>
    <svg viewBox="0 0 400 40" style={{ display: "block", margin: "18px auto 0", width: 460, height: 46 }}>
      {Array.from({ length: 41 }, (_, i) => { const v = VOICE_ENV[Math.max(0, f - Math.abs(i - 20))] ?? 0; const h = 4 + v * 30 * (1 - Math.abs(i - 20) / 24);
        return <rect key={i} x={i * 10 - 2} y={20 - h / 2} width={5} height={h} rx={2.5} fill={Math.abs(i - 20) < 7 ? "#4ade80" : "rgba(255,255,255,0.55)"} />; })}
    </svg>
  </div>;
};

// ---------- shots ----------
const voiceAt = (f: number) => VOICE_ENV[Math.max(0, Math.min(VOICE_ENV.length - 1, f))] ?? 0;
const blinkAt = (f: number) => { const p = f % 97; return p < 4 ? Math.sin((p / 4) * Math.PI) : 0; };
const Rig: React.FC<{ p: V3; l: V3; p2?: V3; l2?: V3; len: number }> = ({ p, l, p2, l2, len }) => {
  const f = useCurrentFrame(); const { camera } = useThree(); const t = ease(Math.min(1, f / len));
  camera.position.copy(new THREE.Vector3(...p).lerp(new THREE.Vector3(...(p2 ?? p)), t)); camera.lookAt(new THREE.Vector3(...l).lerp(new THREE.Vector3(...(l2 ?? l)), t)); return null;
};
const Desk: React.FC<{ start: number; len: number; screen: "globe" | "offline" | "fix"; cam: { p: V3; l: V3; p2?: V3; l2?: V3 }; shock?: number; gestureAt?: number[]; fix?: number[] }> = ({ start, len, screen, cam, shock, gestureAt = [], fix = [] }) => {
  const f = useCurrentFrame(); const g = start + f;
  const gest = Math.max(0, ...gestureAt.map((a) => ramp(g, a, a + 10) * (1 - ramp(g, a + 40, a + 55))));
  const shocked = shock !== undefined && g >= shock;
  const pose: Pose = {
    talk: shocked ? 0 : voiceAt(g), blink: blinkAt(g + 13), mood: shocked ? "shock" : "talk",
    head: [Math.sin(g * 0.11) * 0.04 + voiceAt(g) * 0.05 - (shocked ? 0.08 : 0), Math.sin(g * 0.05) * 0.12 + gest * 0.12, Math.sin(g * 0.07) * 0.03],
    armR: [-0.25 - gest * 0.5, 0, 0.1 - gest * 0.55], foreR: -1.45 - gest * 0.55,
    armL: [-0.3, 0, -0.08], foreL: -1.35,
  };
  const step = fix.filter((a) => g >= a).length;
  return <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true, toneMappingExposure: 1.05 }}>
    <Rig {...cam} len={len} /><Studio2 screen={screen} fixStep={step} /><Host pose={pose} pos={[0, 0.2, -0.15]} />
  </ThreeCanvas>;
};
const StageShot: React.FC<{ start: number; len: number }> = ({ start, len }) => {
  const f = useCurrentFrame(); const g = start + f;
  const checks = [F(27), F(31), F(33)].filter((a) => g >= a).length;
  const week = g >= F(36) ? Math.min(7, 1 + Math.floor((g - F(36)) / 5)) : 0;
  const pointing = ramp(g, F(26), F(26) + 12);
  const pose: Pose = { talk: voiceAt(g), blink: blinkAt(g), mood: "talk", standing: true,
    head: [0.05, -0.35 * pointing + Math.sin(g * 0.06) * 0.05, 0], armR: [-0.2, 0, -0.3], foreR: -1.5, armL: [-1.4 * pointing - 0.2, 0.3, 0.9 * pointing + 0.1], foreL: -0.25 };
  return <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <Rig p={[-0.6, 2.0, 13.5]} l={[0, 2.2, -1]} p2={[-0.4, 1.9, 12.0]} len={len} /><Stage checks={checks} week={week} /><Host pose={pose} pos={[-1.2, 1.3, 0.6]} rot={0.3} />
  </ThreeCanvas>;
};

export const PREVIEW_END = F(70) - 2;
export const PREVIEW_FRAMES = PREVIEW_END + 15;
type S = { a: number; b: number; el: (start: number, len: number) => React.ReactNode };
const SHOTS: S[] = [
  { a: 0, b: F(10) - 2, el: (s, l) => <Desk start={s} len={l} screen="globe" cam={{ p: [0.15, 1.3, 9.4], l: [0, 0.75, -0.4], p2: [0.1, 1.25, 8.4] }} gestureAt={[F(3)]} /> },
  { a: F(10) - 2, b: F(19) - 2, el: (s, l) => <Desk start={s} len={l} screen="globe" cam={{ p: [1.2, 1.35, 7.2], l: [0.1, 0.85, -0.6], p2: [1.0, 1.3, 6.4] }} gestureAt={[F(13)]} /> },
  { a: F(19) - 2, b: F(26) - 2, el: (s, l) => <Desk start={s} len={l} screen="offline" shock={F(24)} cam={{ p: [-0.9, 1.35, 6.4], l: [0.5, 1.0, -0.9], p2: [-0.7, 1.3, 5.6] }} /> },
  { a: F(26) - 2, b: F(43) - 2, el: (s, l) => <StageShot start={s} len={l} /> },
  { a: F(43) - 2, b: F(50) - 2, el: (s, l) => <Desk start={s} len={l} screen="globe" cam={{ p: [0, 1.3, 8.6], l: [0, 0.8, -0.4], p2: [0, 1.25, 7.6] }} gestureAt={[F(45)]} /> },
  { a: F(50) - 2, b: PREVIEW_FRAMES, el: (s, l) => <Desk start={s} len={l} screen="fix" fix={[F(51) + 10, F(57) + 8, F(68)]} cam={{ p: [1.5, 1.35, 7.4], l: [0.5, 0.9, -0.7], p2: [1.3, 1.3, 6.6] }} gestureAt={[F(51), F(60)]} /> },
];

export const PodcastPreview: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill>{s.el(s.a, s.b - s.a)}</AbsoluteFill></Sequence>)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    {f < F(10) - 2 ? <Hook /> : null}
    <Caption until={PREVIEW_END} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [PREVIEW_END, PREVIEW_FRAMES], [0, 1], clamp) }} />
    <Audio src={staticFile("media/voice.mp3")} endAt={PREVIEW_END} />
    <Audio src={staticFile("music_ponpon.wav")} volume={(x) => (x < 6 ? x / 6 : 1) * (x > PREVIEW_END ? Math.max(0, 1 - (x - PREVIEW_END) / 15) : 1) * 0.3} />
  </AbsoluteFill>;
};
