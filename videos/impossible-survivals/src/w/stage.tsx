// The 3D stage for the survival channel's "graphic novel" look (27 Dec 2026).
// One shot = one three.js scene built once (build) and posed every frame (pose). Post chain, the same in every shot so the
// whole channel stays consistent: ink lines (world outlines) -> lens blur (depth of field) -> bloom (lamps, light shafts)
// -> neutral tone mapping -> colour grade (teal shadows, warm highlights) -> comic hatching in the shadows -> film grain.
// Ink, lens and grade come from the cartoon-3d-short engine (src/w/ink.ts, lensblur.ts, grade.ts).
import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, Effect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GradeParams } from "./grade";

export { NOINK };
export const W = 1920, H = 1080, FPS = 24;

/** the channel's colour grade: gentle S-curve, teal-blue shadows, warm highlights, vignette */
export const GRADE_GN: GradeParams = { ky: [0, 0.075, 0.23, 0.52, 0.79, 0.93, 1], sat: [0.95, 1.08, 1.1], tintS: [0.035, -0.03], tintM: [0, 0], tintH: [-0.02, 0.012], vig: [0.3, 0.38] };

// Comic hatching: diagonal lines in the shadows, crossed in the deepest shadows. Fixed screen size (lines every 7 px at
// 1080 high), drawn in display space after the grade, so every shot of the channel gets the same pen.
const hatchFrag = /* glsl */ `
uniform float amount;
float lineAt(vec2 p, float ang, float period, float w) { float c = cos(ang), s = sin(ang); float d = p.x * c + p.y * s; float f = abs(fract(d / period) - 0.5) * period; return 1.0 - smoothstep(w * 0.5, w * 0.5 + 0.9, f); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 px = uv * resolution * (1080.0 / resolution.y);
  vec3 g = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
  float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
  float h1 = lineAt(px, 0.785, 7.0, 1.3) * (1.0 - smoothstep(0.10, 0.24, l));
  float h2 = lineAt(px, -0.785, 7.0, 1.3) * (1.0 - smoothstep(0.035, 0.11, l));
  float k = max(h1, h2) * amount;
  g = mix(g, g * 0.25, k);
  outputColor = vec4(pow(g, vec3(2.2)), inputColor.a);
}`;
export class HatchEffect extends Effect {
  constructor(amount = 0.55) { super("HatchEffect", hatchFrag, { blendFunction: BlendFunction.NORMAL, uniforms: new Map([["amount", new THREE.Uniform(amount)]]) }); }
  set amount(v: number) { (this.uniforms.get("amount") as THREE.Uniform).value = v; }
}

const makeBloom = (H0: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((H0 * w) / Math.max(h, 1)), H0);
  return b;
};

export type ShotView = { pos: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number; focus?: number; cInf?: number; hatch?: number; exposure?: number; far?: number };
export type ShotDef<T> = {
  build: () => { root: THREE.Object3D; bg?: THREE.ColorRepresentation; fog?: THREE.Fog | THREE.FogExp2; data: T };
  pose: (t: number, data: T, root: THREE.Object3D) => ShotView; // t = seconds since the start of this shot
};

const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
function Inner<T>({ def, from }: { def: ShotDef<T>; from: number }) {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const built = useMemo(() => def.build(), [def]);
  const cam = camera as THREE.PerspectiveCamera; const { height: VH } = useVideoConfig();
  const fx = useMemo(() => ({
    ink: new InkPass(scene, cam, { widthNear: 9.5, widthFar: 5.5, distNear: 3, distFar: 60, fadeNear: 90, fadeFar: 300 }),
    lens: new LensBlur({ maxCoC: Math.round(26 * VH / 1080), nearScale: 1.2 }),
    bloom: makeBloom(VH),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADE_GN, 1),
    hatch: new HatchEffect(0.55),
    grain: new GrainEffect({ amount: 0.018, cellPx: 1.6 }),
  }), [scene, cam, VH]);
  scene.background = new THREE.Color(built.bg ?? "#071012");
  scene.fog = built.fog ?? null;
  const v = def.pose((f - from) / FPS, built.data, built.root);
  cam.position.set(...v.pos); cam.up.set(0, 1, 0); cam.lookAt(...v.look);
  if (v.roll) cam.rotateZ((v.roll * Math.PI) / 180);
  cam.fov = v.fov ?? 40; cam.far = v.far ?? 600; cam.near = cam.far > 1000 ? 0.15 : 0.05; cam.updateProjectionMatrix();
  gl.toneMappingExposure = v.exposure ?? 1;
  cam.getWorldDirection(fwd);
  fx.lens.focus = v.focus ?? Math.max(0.3, tmp.set(...v.look).sub(cam.position).dot(fwd));
  fx.lens.cInf = v.cInf ?? 0;
  fx.hatch.amount = v.hatch ?? 0.55;
  fx.grain.seed = f;
  return <>
    <primitive object={built.root} dispose={null} />
    <EffectComposer multisampling={VH >= 1080 ? 4 : 2}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
      <primitive object={fx.hatch} dispose={null} />
      <primitive object={fx.grain} dispose={null} />
    </EffectComposer>
  </>;
}

/** one 3D shot; `from` = the composition frame where this shot starts (it is mounted inside a <Sequence>, so frames are local) */
export function Shot<T>({ def }: { def: ShotDef<T> }) {
  const { width, height } = useVideoConfig();
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 600 }}>
      <Inner def={def} from={0} />
    </ThreeCanvas>
  </AbsoluteFill>;
}
