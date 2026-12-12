// The casino-clocks short: cast and small props of our own. Scenes import from here and from ./engine.js.
import { THREE, OUTFITS } from './engine.js';

export const HERO = { name: 'you', skin: 'brown', hair: 'buzzed', outfit: { top: '#2f5d8a', sleeves: 'long', bottom: '#23252c', shoes: '#15151a' } };
export const DEALER = { role: 'dealer', name: 'the dealer' };
export const ROLLER = { name: 'big player', skin: 'light', hair: 'simpleparted', outfit: 'suit' };
export const OWNER = { name: 'the owner', skin: 'tan', hair: 'buzzed', outfit: 'business' };
export const AUTHOR = { name: 'the designer', skin: 'pale', hair: 'simpleparted', outfit: 'sweater' };
export const CLIPS = ['Walk_Loop', 'Idle_Talking_Loop', 'KK_Interact', 'G_Typing_Standing_Loop', 'G_Typing_Seated_Loop', 'G_Point_Forward',
  'G_Hands_On_Head', 'G_Shrug', 'G_Thrust_Prop_Loop', 'Walk_Carry_Loop', 'Idle_TalkingPhone_Loop', 'Idle_No_Loop'];

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0, ...o });

/** a round wall clock, face toward +z, centre at the origin: wallClock({ r, h, m }) */
export function wallClock(o = {}) {
  const r = o.r ?? .26, g = new THREE.Group(); g.name = 'wall clock'; g.userData.kind = 'clock';
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .05, 28), mat(o.rim ?? 0x6b4a22, { metalness: .3 })); rim.rotation.x = Math.PI / 2; g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * .86, 28), mat(0xe9e2cf)); face.position.z = .026; g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, t = new THREE.Mesh(new THREE.BoxGeometry(.012, i % 3 ? .03 : .05, .004), mat(0x15151a));
    t.position.set(Math.sin(a) * r * .72, Math.cos(a) * r * .72, .03); t.rotation.z = -a; g.add(t); }
  const hand = (len, w, ang) => { const p = new THREE.Group(); p.position.z = .034; p.rotation.z = -ang; const b = new THREE.Mesh(new THREE.BoxGeometry(w, len, .005), mat(0x101014)); b.position.y = len / 2; p.add(b); g.add(p); return p; };
  const hr = o.h ?? 4, mn = o.m ?? 0;
  g.userData.hands = { hour: hand(r * .45, .02, (hr % 12 + mn / 60) / 12 * Math.PI * 2), minute: hand(r * .68, .014, mn / 60 * Math.PI * 2) };
  return g;
}
/** the faded circle a removed clock leaves on a wall, plus its nail */
export function clockGhost(r = .26) {
  const g = new THREE.Group(); g.name = 'clock mark'; g.userData.kind = 'mark'; g.userData.noCheck = true;
  const c = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ color: 0x2a3b5c, roughness: 1 })); c.position.z = .004; g.add(c);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .04, 6), mat(0x9a9a9a, { metalness: .6 })); n.rotation.x = Math.PI / 2; n.position.set(0, r * .55, .02); g.add(n);
  return g;
}
/** a fat hardback book lying flat: cream page block, dark cover; sits on y = 0 */
export function bigBook(o = {}) {
  const w = o.w ?? .5, d = o.d ?? .66, h = o.h ?? .2, g = new THREE.Group(); g.name = 'thick book'; g.userData.kind = 'book';
  const cover = mat(o.color ?? 0x5a1a22), pages = mat(0xe6dcc4);
  const add = (geo, m, x, y, z) => { const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  add(new THREE.BoxGeometry(w, .012, d), cover, 0, .006, 0); add(new THREE.BoxGeometry(w, .012, d), cover, 0, h - .006, 0);
  add(new THREE.BoxGeometry(.016, h, d), cover, -w / 2 + .008, h / 2, 0); add(new THREE.BoxGeometry(w - .03, h - .024, d - .02), pages, .006, h / 2, 0);
  const band = add(new THREE.BoxGeometry(w * .7, .002, .06), mat(0xc9a24a, { metalness: .5 }), 0, h + .001, -d * .25);
  g.userData.top = h; return g;
}
/** a phone lock screen that shows a late hour: draw function for phone(ui) */
export function lockScreen(x, w, h, d) {
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a55'); gr.addColorStop(1, '#3a1840'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = `800 ${w * .34}px Inter, Arial`; x.fillText(d.time || '4:12', w / 2, h * .34);
  x.font = `600 ${w * .1}px Inter, Arial`; x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(d.sub || 'AM', w / 2, h * .43);
}
export { THREE, OUTFITS };
