// Designed stickman bodies drawn from Aj's skeleton every frame (world space). Every part has its own shape:
// an egg head, a shaped torso, tapered arms and legs, real hands with five moving fingers, and feet.
// Styles: "ink" (chalk figure), "mannequin" (artist's wooden model), "shadow" (black figure, glowing edge), "hoodie" (dressed figure).
import * as THREE from "three";

export type FigStyle = "ink" | "mannequin" | "shadow" | "hoodie";
export type FigLook = { style: FigStyle; skin?: string; rim?: string; cloth?: string; pants?: string; shoe?: string; eyes?: boolean };

const UP = new THREE.Vector3(0, 1, 0);
// rim-lit flat material: dark body, a glowing edge where the surface turns away from the camera
const rimMat = (base: string, rim: string) => new THREE.ShaderMaterial({
  uniforms: { base: { value: new THREE.Color(base) }, rim: { value: new THREE.Color(rim) } },
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform vec3 base; uniform vec3 rim; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.2); gl_FragColor = vec4(mix(base, rim, smoothstep(0.15, 0.95, f)), 1.0); }`,
});

export const makeFigure = (look: FigLook, by: (n: string) => THREE.Object3D[]) => {
  const bone = (n: string) => by("mixamorig" + n)[0] as THREE.Object3D | undefined;
  const st = look.style;
  const std = (c: string, r = 0.55, e = 0.25, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: c, emissiveIntensity: e });
  const skinC = look.skin ?? (st === "mannequin" ? "#c79f74" : "#ece8dd");
  const SK = st === "shadow" ? rimMat("#07080b", look.rim ?? "#ff5a4a") : std(skinC, st === "mannequin" ? 0.45 : 0.55, st === "mannequin" ? 0.12 : 0.28);
  const JOINT = st === "mannequin" ? std("#6b4a30", 0.4, 0.05) : SK;
  const CLOTH = st === "hoodie" ? std(look.cloth ?? "#2a2f3a", 0.95, 0.08) : SK;
  const PANTS = st === "hoodie" ? std(look.pants ?? "#16181d", 0.9, 0.06) : SK;
  const SHOE = st === "hoodie" ? std(look.shoe ?? "#e9e6df", 0.6, 0.15) : st === "mannequin" ? JOINT : SK;
  const root = new THREE.Group(); const ups: (() => void)[] = [];
  const P = (o?: THREE.Object3D) => (o ? o.getWorldPosition(new THREE.Vector3()) : null);
  const Q = (o?: THREE.Object3D) => (o ? o.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion());
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = false; root.add(x); return x; };
  // a tapered limb from bone a to bone b (radius ra at a, rb at b), optionally stopping short of b
  const limb = (a: string, b: string, ra: number, rb: number, m: THREE.Material, k = 1, from = 0) => {
    const x = mesh(new THREE.CylinderGeometry(rb, ra, 1, 18), m); const A = bone(a), Bb = bone(b);
    ups.push(() => { const pa = P(A), pb = P(Bb); if (!pa || !pb) { x.visible = false; return; } const d = pb.clone().sub(pa); const s = pa.clone().addScaledVector(d, from); const e = pa.clone().addScaledVector(d, k);
      const dd = e.clone().sub(s); x.position.copy(s).addScaledVector(dd, 0.5); x.scale.set(1, Math.max(1e-4, dd.length()), 1); x.quaternion.setFromUnitVectors(UP, dd.normalize()); });
  };
  // an egg / pod between two bones (rx, rz across, length along)
  const pod = (a: string, b: string, rx: number, rz: number, m: THREE.Material, len = 1.0, shift = 0.5, refBone?: string) => {
    const x = mesh(new THREE.SphereGeometry(1, 24, 16), m); const A = bone(a), Bb = bone(b), R = refBone ? bone(refBone) : undefined;
    ups.push(() => { const pa = P(A), pb = P(Bb); if (!pa || !pb) { x.visible = false; return; } const d = pb.clone().sub(pa); const L = d.length();
      x.position.copy(pa).addScaledVector(d, shift); x.scale.set(rx, (L * len) / 2, rz);
      if (R) { x.quaternion.copy(Q(R)); } else x.quaternion.setFromUnitVectors(UP, d.normalize()); });
  };
  const ball = (b: string, r: number, m: THREE.Material) => { const x = mesh(new THREE.SphereGeometry(r, 16, 12), m); const B = bone(b); ups.push(() => { const p = P(B); if (p) x.position.copy(p); else x.visible = false; }); };

  // ---- torso ----
  if (st === "mannequin") {
    pod("Spine1", "Neck", 0.23, 0.16, SK, 1.05, 0.55, "Spine2");      // chest block
    pod("Hips", "Spine1", 0.19, 0.14, SK, 0.9, 0.3, "Hips");             // pelvis
    limb("Spine", "Spine2", 0.09, 0.1, JOINT);                            // waist
    limb("Neck", "Head", 0.07, 0.065, SK);
  } else if (st === "hoodie") {
    limb("Hips", "Neck", 0.24, 0.3, CLOTH, 1.02, -0.06);                 // hoodie body, wider at the shoulders
    pod("Spine2", "Neck", 0.34, 0.22, CLOTH, 1.6, 0.35, "Spine2");       // shoulders
    pod("Hips", "Spine", 0.27, 0.2, PANTS, 1.6, 0.0, "Hips");            // waistband
    limb("Neck", "Head", 0.06, 0.055, SK, 0.9);
  } else {
    // ink / shadow: a slim teardrop torso, broad at the chest, narrow at the waist
    pod("Spine1", "Neck", 0.2, 0.13, SK, 1.35, 0.5, "Spine2");
    limb("Hips", "Spine1", 0.09, 0.12, SK);
    pod("Hips", "Spine", 0.17, 0.12, SK, 1.2, 0.1, "Hips");
    limb("Neck", "Head", 0.055, 0.05, SK, 0.9);
  }
  // ---- arms: shoulder -> elbow -> wrist, tapered; ball joints ----
  for (const s of ["Left", "Right"]) {
    const arm = st === "hoodie" ? CLOTH : SK;
    if (st === "hoodie") { limb(`${s}Arm`, `${s}ForeArm`, 0.13, 0.11, arm); limb(`${s}ForeArm`, `${s}Hand`, 0.11, 0.1, arm, 0.86); ball(`${s}ForeArm`, 0.11, arm); ball(`${s}Arm`, 0.13, arm); }
    else { limb(`${s}Arm`, `${s}ForeArm`, 0.085, 0.062, arm); limb(`${s}ForeArm`, `${s}Hand`, 0.06, 0.042, arm);
      ball(`${s}Arm`, st === "mannequin" ? 0.1 : 0.086, JOINT); ball(`${s}ForeArm`, st === "mannequin" ? 0.075 : 0.062, JOINT); ball(`${s}Hand`, st === "mannequin" ? 0.055 : 0.045, JOINT); }
    // hand: a palm and five fingers, three segments each (the thumb thicker)
    pod(`${s}Hand`, `${s}HandMiddle1`, 0.085, 0.035, SK, 1.25, 0.5, `${s}Hand`);
    for (const fn of ["Thumb", "Index", "Middle", "Ring", "Pinky"]) { const r = fn === "Thumb" ? 0.03 : fn === "Pinky" ? 0.021 : 0.025;
      limb(`${s}Hand${fn}1`, `${s}Hand${fn}2`, r, r * 0.92, SK); limb(`${s}Hand${fn}2`, `${s}Hand${fn}3`, r * 0.92, r * 0.85, SK); limb(`${s}Hand${fn}3`, `${s}Hand${fn}4`, r * 0.85, r * 0.7, SK);
      ball(`${s}Hand${fn}2`, r * 0.95, SK); ball(`${s}Hand${fn}3`, r * 0.88, SK); ball(`${s}Hand${fn}4`, r * 0.7, SK); }
    // legs
    const leg = st === "hoodie" ? PANTS : SK;
    if (st === "hoodie") { limb(`${s}UpLeg`, `${s}Leg`, 0.14, 0.11, leg); limb(`${s}Leg`, `${s}Foot`, 0.11, 0.095, leg); ball(`${s}Leg`, 0.11, leg); ball(`${s}UpLeg`, 0.14, leg); }
    else { limb(`${s}UpLeg`, `${s}Leg`, 0.11, 0.075, leg); limb(`${s}Leg`, `${s}Foot`, 0.072, 0.05, leg);
      ball(`${s}UpLeg`, st === "mannequin" ? 0.12 : 0.1, JOINT); ball(`${s}Leg`, st === "mannequin" ? 0.09 : 0.075, JOINT); ball(`${s}Foot`, st === "mannequin" ? 0.065 : 0.05, JOINT); }
    // foot: a shoe-shaped pod from the ankle to the toe tip, flat underneath
    pod(`${s}Foot`, `${s}Toe_End`, st === "hoodie" ? 0.1 : 0.075, st === "hoodie" ? 0.08 : 0.06, SHOE, 1.2, 0.55);
  }
  // ---- head: an egg, a little narrower at the chin ----
  const head = new THREE.Group(); root.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), SK); hm.castShadow = true; hm.scale.set(0.27, 0.33, 0.29); head.add(hm);
  if (look.eyes !== false && st !== "mannequin") {
    const em = st === "shadow" ? new THREE.MeshBasicMaterial({ color: "#f4f6ff" }) : new THREE.MeshBasicMaterial({ color: "#111" });
    [-1, 1].forEach((k) => { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), em); e.scale.set(0.028, st === "shadow" ? 0.016 : 0.036, 0.02); e.position.set(k * 0.085, 0.03, 0.265); head.add(e); });
  }
  if (st === "hoodie") { const hood = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), CLOTH); hood.rotation.x = -0.75; hood.position.set(0, -0.02, -0.12); hood.castShadow = true;
    (hood.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; head.add(hood); }
  const HB = bone("Head"), TOP = bone("HeadTop_End"), NK = bone("Neck");
  ups.push(() => { const ph = P(HB), pt = P(TOP), pn = P(NK); if (!ph || !pt || !pn) return; const d = pt.clone().sub(ph).normalize();
    head.position.copy(ph).addScaledVector(d, 0.26); head.quaternion.copy(Q(HB)); void pn; });
  return { root, update: () => ups.forEach((u) => u()) };
};
