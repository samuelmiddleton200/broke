// The town in 3D. Reads the business from sim.js and only draws; it never changes anything.
import * as THREE from 'three';
import * as S from './sim.js';
const { PX, PZ, RW, COLS, ROWS, W, D, MAP, ZN, BIG } = S;

const hash = (a, b = 1) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return s - Math.floor(s); };
const col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const ROOF = new THREE.CylinderGeometry(0, .707, 1, 4).rotateY(Math.PI / 4);
const BALL = new THREE.IcosahedronGeometry(.5, 0);
const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });

let renderer, scene, camera, host, sun, hemi, statics, lawns, rain, snowfall, pins, sel, stripes;
let lotPins = [], actors = new Map(), key = '';
export const cam = { x: W * .2, z: D * .25, dist: 260, yaw: .0, pitch: .92 };

// many boxes, few draw calls
function batch() {
  const lists = new Map([[BOX, []], [ROOF, []], [BALL, []]]);
  return {
    add(geo, color, x, y, z, sx, sy, sz, ry = 0) { lists.get(geo).push([color, x, y, z, sx, sy, sz, ry]); },
    box(c, x, y, z, sx, sy, sz, ry) { this.add(BOX, c, x, y + sy / 2, z, sx, sy, sz, ry); },
    build() {
      const g = new THREE.Group();
      for (const [geo, list] of lists) {
        const m = new THREE.InstancedMesh(geo, mat, list.length || 1); m.count = list.length;
        list.forEach(([c, x, y, z, sx, sy, sz, ry], i) => { M.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, ry), Sc.set(sx, sy, sz)); m.setMatrixAt(i, M); m.setColorAt(i, col.set(c)); });
        m.castShadow = m.receiveShadow = true; g.add(m);
      }
      return g;
    },
  };
}

const SEASON = [
  { ground: '#7fbf55', leaf: ['#3f8f43', '#56a84c', '#2f7d48'] },
  { ground: '#86bd4e', leaf: ['#2f7a37', '#47923f', '#2a6e3e'] },
  { ground: '#b9a455', leaf: ['#d9822b', '#c4532a', '#d6b13a'] },
  { ground: '#e9eff3', leaf: ['#dfe8ee', '#b9c8c6', '#eef4f7'] },
];
const WALL = ['#e8dcc4', '#c9d8e4', '#d9b8a0', '#cfd9c0', '#e4c9c9', '#f0ead8', '#b9c6cf'];
const ROOFS = ['#8a4a3a', '#47525c', '#6b5846', '#3f5a52', '#7a3f48'];

function tree(b, x, z, s, leaf) {
  b.box('#7a5a3c', x, 0, z, .7 * s, 2.6 * s, .7 * s);
  b.add(BALL, leaf, x, 3.9 * s, z, 4.4 * s, 4.2 * s, 4.4 * s, hash(x, z) * 6);
}
function house(b, l) {
  const x = l.x + (l.side || 1) * -Math.max(0, (l.w - l.hw) / 2 - 2) * .6, z = l.z + l.dz * (l.hz + l.hd / 2);
  const h = l.type >= 2 ? 6.4 : 4.2, wall = WALL[Math.floor(hash(l.id, 2) * WALL.length)], roof = ROOFS[Math.floor(hash(l.id, 7) * ROOFS.length)];
  b.box(wall, x, 0, z, l.hw, h, l.hd);
  b.add(ROOF, roof, x, h + 1.7, z, l.hw + 1.2, 3.4, l.hd + 1.2);
  const front = z - l.dz * (l.hd / 2 + .06);
  b.box('#6b4330', x, 0, front, 1.5, 2.6, .15);
  for (const o of [-.3, .3]) b.box('#4d6b7d', x + l.hw * o, 1.5, front, 1.6, 1.5, .12);
  const dx = l.x + (l.side || 1) * (l.w / 2 - 1.9);
  b.box('#b9b7b0', dx, .05, l.z + l.dz * (l.hz / 2), 3, .12, l.hz);                // driveway
  b.box('#dcd8cc', x, .06, l.z + l.dz * (l.hz / 2), 1.2, .1, l.hz);                 // path
}
function bigPlace(b, l, leaf) {
  const cx = l.x, cz = l.z + l.d / 2, k = l.k;
  if (k === 'S') { b.box('#c46a4f', cx, 0, cz - 8, 62, 10, 18); b.box('#8d4534', cx, 10, cz - 8, 63, 1, 19); b.box('#c46a4f', cx - 22, 0, cz + 8, 18, 8, 16); b.box('#888c90', cx + 22, .05, cz + 14, 34, .15, 22); b.box('#dddddd', cx + 30, 0, cz - 1, .4, 14, .4); b.box('#d33b3b', cx + 32, 12, cz - 1, 4, 2, .2); for (let i = -3; i <= 3; i++) b.box('#f2ead0', cx + i * 7.5, 3, cz + 1.1, 3, 3.4, .2); }
  else if (k === 'C') { b.box('#eee7d8', cx, 0, cz, 22, 11, 30); b.add(ROOF, '#5b4a54', cx, 15, cz, 24, 8, 32); b.box('#eee7d8', cx, 0, cz - 17, 8, 22, 8); b.add(ROOF, '#5b4a54', cx, 26, cz - 17, 9, 9, 9); b.box('#c9a23a', cx, 30, cz - 17, .5, 4, .5); b.box('#c9a23a', cx, 32, cz - 17, 2.4, .5, .5); }
  else if (k === 'D' || k === 'E') { b.box('#8f9498', cx, .05, cz + 12, l.w - 6, .15, 26); ['#c9574a', '#3f7fa8', '#d8a23c', '#4f8f62', '#8763a5'].forEach((c, i) => { const x = cx - 36 + i * 18; b.box('#e6ddcb', x, 0, cz - 14, 17, 7 + (i % 2) * 2, 16); b.box(c, x, 4.2, cz - 5.4, 16, 1.2, 2.4); b.box('#4d6b7d', x, .6, cz - 5.9, 11, 3, .2); }); }
  else if (k === 'G') { b.box('#f1ead6', cx - 30, 0, cz - 14, 30, 8, 16); b.add(ROOF, '#2f5a48', cx - 30, 10.5, cz - 14, 33, 5, 19); b.box('#4aa6d6', cx + 28, .1, cz + 12, 22, .2, 14); b.box('#9fd66e', cx + 6, .1, cz - 2, 24, .25, 24); b.box('#ffffff', cx + 6, 0, cz - 2, .3, 7, .3); b.box('#e2483d', cx + 8, 5.6, cz - 2, 3.6, 1.6, .2); for (let i = 0; i < 14; i++) tree(b, cx - 46 + i * 7, cz + 28, .9, leaf[i % 3]); }
  else if (k === 'P') { b.box('#d9cfae', cx, .08, cz, l.w, .12, 4); b.box('#d9cfae', cx, .08, cz, 4, .12, l.d); b.box('#4aa6d6', cx + 24, .1, cz - 14, 24, .2, 18); b.box('#b0b4b8', cx, 0, cz, 8, 1.4, 8); b.box('#4aa6d6', cx, 1.4, cz, 6, .3, 6); for (let i = 0; i < 22; i++) tree(b, cx - 46 + hash(i, 4) * 92, cz - 29 + hash(i, 9) * 58, .8 + hash(i) * .5, leaf[i % 3]); }
  else { for (const o of [-30, 8]) { b.box('#c9a889', cx + o, 0, cz - 12, 28, 13, 18); b.box('#6d5142', cx + o, 13, cz - 12, 29, 1, 19); for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) b.box('#4d6b7d', cx + o + i * 8, 2 + j * 3.6, cz - 2.9, 3, 2, .2); } b.box('#8f9498', cx + 36, .05, cz, 22, .15, 50); }
}

function buildStatics() {
  if (statics) { scene.remove(statics); statics.traverse(o => o.isInstancedMesh && o.dispose()); }
  const b = batch(), P = SEASON[S.season()], G = S.G;
  b.box(P.ground, W / 2, -2.2, D / 2, W + 520, 2, D + 520);
  for (let r = 0; r <= ROWS; r++) { const z = r * PZ; b.box('#b9bcb6', W / 2, -.2, z, W + RW + 3, .24, RW + 3); b.box('#3b4249', W / 2, -.1, z, W + RW, .2, RW); for (let x = 4; x < W; x += 9) b.box('#e8c23a', x, .1, z, 4, .04, .35); }
  for (let c = 0; c <= COLS; c++) { const x = c * PX; b.box('#b9bcb6', x, -.19, D / 2, RW + 3, .24, D + RW + 3); b.box('#3b4249', x, -.09, D / 2, RW, .2, D + RW); }
  for (const l of S.LOTS) {
    const h = G.h[l.id];
    if (l.big) { bigPlace(b, l, P.leaf); continue; }
    if (h.st === 'future') { b.box('#a89474', l.x, 0, l.z + l.dz * 15, l.w - 2, .15, 24); for (const o of [-1, 1]) b.box('#e2852f', l.x + o * (l.w / 2 - 2), 0, l.z + l.dz * 4, .5, 1.6, .5); continue; }
    house(b, l);
    if (hash(l.id, 13) < .75) tree(b, l.x - (l.side || 1) * (l.w / 2 - 3), l.z + l.dz * (25 + hash(l.id, 4) * 2), .75 + hash(l.id, 8) * .45, P.leaf[l.id % 3]);
    b.box('#d8cdb6', l.x, 0, l.z + l.dz * l.d, l.w, 1.4, .3);                          // back fence
  }
  // the yard your company is based in
  const yx = 56, yz = 4 * PZ + PZ / 2;
  b.box('#8e8a80', yx, .05, yz, PX - RW - 10, .2, PZ - RW - 8);
  if (G.base) { b.box(G.base === 2 ? '#00674a' : '#9aa0a6', yx - 24, 0, yz + 6, 34, 9 + G.base * 2, 22); b.add(ROOF, '#3f464c', yx - 24, 12 + G.base * 2, yz + 6, 36, 4, 24); }
  else for (let i = 0; i < 6; i++) tree(b, yx - 40 + i * 16, yz + 16, 1, P.leaf[i % 3]);
  for (let i = 0; i < 150; i++) {                                                       // woods around town
    const side = i % 4, t = hash(i, 3), far = 18 + hash(i, 5) * 120;
    const x = side < 2 ? t * (W + 200) - 100 : side === 2 ? -far : W + far, z = side < 2 ? (side ? D + far : -far) : t * (D + 160) - 80;
    tree(b, x, z, 1 + hash(i, 8) * .9, P.leaf[i % 3]);
  }
  statics = b.build(); scene.add(statics);
  const lm = new THREE.MeshLambertMaterial({ color: 0xffffff });
  if (lawns) { scene.remove(lawns); lawns.dispose(); }
  lawns = new THREE.InstancedMesh(BOX, lm, S.LOTS.length); lawns.receiveShadow = true; scene.add(lawns);
}

const LAWN = ['#63b447', '#5aa840', '#b5a04a', '#f2f6f8'], WILD = ['#8d9a3d', '#7f8f35', '#937a3a', '#dfe7ec'];
function paintLawns() {
  const G = S.G, s = S.season();
  let n = 0;
  for (const l of S.LOTS) {
    const h = G.h[l.id];
    const w = l.big ? l.w : l.w - .3, d = l.d - .3, z = l.big ? l.z + l.d / 2 : l.z + l.dz * l.d / 2;
    const height = h.st === 'future' ? .05 : s === 3 ? .15 + Math.min(1.6, h.sn * .25) : .12 + Math.max(0, h.g - 2.5) * .15;
    M.compose(V.set(l.x, height / 2 - .02, z), Q.identity(), Sc.set(w, height, d)); lawns.setMatrixAt(n, M);
    col.set(h.st === 'future' ? '#a89474' : LAWN[s]).lerp(new THREE.Color(WILD[s]), Math.max(0, Math.min(1, (h.g - 4) / 4)));
    col.offsetHSL(0, 0, (hash(l.id, 21) - .5) * .05); lawns.setColorAt(n++, col);
  }
  lawns.instanceMatrix.needsUpdate = true; if (lawns.instanceColor) lawns.instanceColor.needsUpdate = true;
}

// ---- flags over houses: who wants a price, who is yours, who has a rival
function sprite(draw, size) {
  const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, depthTest: false });
  return { m, size };
}
const badge = (bg, fg, txt, size) => sprite(x => { x.fillStyle = bg; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = fg; x.stroke(); x.fillStyle = fg; x.font = '900 36px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 32, 35); }, size);
let ICON;
function paintPins() {
  const G = S.G; pins.clear(); lotPins = [];
  for (const l of S.LOTS) {
    const h = G.h[l.id]; let k = null;
    if (l.id === G.home) k = 'home';
    else if (h.st === 'lead') k = 'lead';
    else if (G.bids.some(b => b.id === l.id)) k = 'bid';
    else if (h.st === 'cust') k = 'c' + h.crew;
    else if (h.st === 'rival') k = 'rival';
    if (!k) continue;
    if (!ICON[k]) { const c = G.crews.find(c => 'c' + c.id === k); ICON[k] = badge(c ? c.col : '#777', '#20262b', '✓', 4.6); }
    const s = new THREE.Sprite(ICON[k].m); s.scale.setScalar(ICON[k].size);
    s.position.set(l.x, l.big ? 26 : k === 'rival' ? 11 : 13, l.z + l.dz * (l.big ? l.d / 2 : 15)); s.userData = { y: s.position.y, bob: k === 'lead' || k === 'bid' };
    pins.add(s); lotPins.push(s);
  }
}

// ---- people, mowers, trucks
function part(g, color, x, y, z, sx, sy, sz) { const m = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color })); m.position.set(x, y + sy / 2, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; }
function person(shirt) { const g = new THREE.Group(); part(g, '#3b4a63', 0, 0, 0, .9, 1.3, .6); part(g, shirt, 0, 1.3, 0, 1.3, 1.4, .8); part(g, '#e5b48c', 0, 2.7, 0, .9, .9, .9); part(g, shirt, 0, 3.6, .15, 1, .3, 1.2); return g; }
function mower(color) { const g = new THREE.Group(); part(g, '#d33b2f', 0, .25, 0, 1.7, .7, 2.2); part(g, '#2c2c2c', 0, .9, 0, .9, .5, .9); part(g, '#333', 0, .9, -1.5, 1.2, .15, 1.4); for (const x of [-.95, .95]) for (const z of [-.8, .8]) part(g, '#1c1c1c', x, 0, z, .25, .7, .7); const p = person(color); p.position.z = -2.5; g.add(p); return g; }
function vehicle(kind, color) {
  const g = new THREE.Group();
  if (kind === 'foot') { g.add(mower(color)); return g; }
  if (kind === 'bike') { part(g, '#20262b', 0, .3, .8, .35, .9, 2.6); const p = person(color); p.position.set(0, .7, .6); g.add(p); part(g, '#8a6a45', 0, .7, -2.4, 2.2, .7, 2.4); part(g, '#d33b2f', 0, 1.4, -2.4, 1.4, .8, 1.6); return g; }
  const box = kind === 'box';
  part(g, color, 0, .9, 1.9, 3.4, 2.4, 2.4); part(g, '#9fd0e6', 0, 2.2, 3.12, 3, .9, .1); part(g, color, 0, .9, 3.7, 3.4, 1.3, 1.4);
  part(g, box ? '#f4f4f0' : color, 0, .9, -1.8, 3.6, box ? 4.4 : 1.2, 5);
  if (kind === 'rig') { part(g, '#55595e', 0, .9, -7.4, 3.4, .5, 5.4); part(g, '#d33b2f', 0, 1.4, -7.4, 1.8, 1, 2.2); }
  for (const x of [-1.8, 1.8]) for (const z of kind === 'rig' ? [2.8, -2.4, -7.4] : [2.8, -2.6]) part(g, '#17191b', x, 0, z, .6, 1.4, 1.4);
  return g;
}
function actor(id, make) { let a = actors.get(id); if (!a) { a = make(); actors.set(id, a); scene.add(a); } a.userData.seen = true; return a; }
function paintActors(time) {
  const G = S.G; for (const a of actors.values()) a.userData.seen = false;
  const yard = S.basePos();
  G.crews.forEach((c, i) => {
    const working = c.st === 'work', id = c.stops[c.i], parked = c.st === 'idle';
    if (!parked || S.crewOK(c) || G.people.some(p => p.crew === c.id)) {
      const v = actor('v' + c.id + c.veh, () => vehicle(c.veh, c.col));
      if (parked) { v.position.set(yard.x - 8 + i * 7, 0, yard.z + (G.base ? 10 : 7.5)); v.rotation.y = Math.PI; }
      else if (working) { const l = S.LOTS[id]; v.position.set(c.x, 0, c.z + l.dz * 2.6); v.rotation.y = Math.PI / 2; }
      else { v.position.set(c.x, 0, c.z); v.rotation.y = c.dir; }
      v.visible = !(working && c.veh === 'foot');
    }
    if (working) {                                               // mow in rows across the lawn, front to back
      const l = S.LOTS[id], p = G.h[id].p, n = Math.max(1, (c.nw || []).length);
      for (let k = 0; k < Math.min(n, 3); k++) {
        const m = actor('m' + c.id + '_' + k, () => mower(c.col));
        const rows = l.big ? 8 : 6, t = Math.min(.999, p / 1 + k * .002) * rows, row = Math.floor(t), f = row % 2 ? 1 - (t - row) : t - row;
        const span = l.w / Math.min(n, 3);
        m.position.set(l.x - l.w / 2 + span * k + 1 + f * (span - 2), .2, l.z + l.dz * (2 + (row + .5) / rows * (l.d - 4)));
        m.rotation.y = row % 2 ? -Math.PI / 2 : Math.PI / 2; m.visible = S.season() < 3;
      }
    }
  });
  S.walkers.forEach((w, i) => { if (w.st === 'done') return; const a = actor('w' + i + w.p.id, () => person('#ffc91f')); a.position.set(w.x, Math.abs(Math.sin(time * 9 + i)) * .25, w.z); a.rotation.y = w.dir; });
  if (G.war) { const a = actor('rick', () => vehicle('pickup', '#8e1f1f')); const t = time * .03 % 1; a.position.set(t * W, 0, 2 * PZ); a.rotation.y = Math.PI / 2; }
  for (const [k, a] of actors) if (!a.userData.seen) { scene.remove(a); a.traverse(o => o.isMesh && o.material.dispose()); actors.delete(k); }
}

function drops(n, color, size) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = hash(i, 1) * 340 - 170; p[i * 3 + 1] = hash(i, 2) * 110; p[i * 3 + 2] = hash(i, 3) * 340 - 170; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: .75 })); pts.frustumCulled = false; scene.add(pts); return pts;
}
function fall(p, speed, dt) { const a = p.geometry.attributes.position.array; for (let i = 1; i < a.length; i += 3) { a[i] -= speed * dt; if (a[i] < 0) a[i] += 110; } p.geometry.attributes.position.needsUpdate = true; p.position.set(cam.x, 0, cam.z); }

export function init(el) {
  host = el;
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe0f0'); scene.fog = new THREE.Fog('#bfe0f0', 480, 1100);
  camera = new THREE.PerspectiveCamera(32, 1, 4, 2000);
  hemi = new THREE.HemisphereLight('#ffffff', '#5d7350', 1.5); scene.add(hemi);
  sun = new THREE.DirectionalLight('#fff2d6', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220, near: 10, far: 900 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
  pins = new THREE.Group(); scene.add(pins);
  rain = drops(2600, '#a9c8e8', .7); snowfall = drops(2200, '#ffffff', 1.3);
  sel = new THREE.LineSegments(new THREE.EdgesGeometry(BOX), new THREE.LineBasicMaterial({ color: '#ffc91f' })); sel.visible = false; scene.add(sel);
  ICON = { lead: badge('#ffc91f', '#20262b', '?', 8), bid: badge('#2f6fb5', '#ffffff', '$', 11), rival: badge('#8e1f1f', '#ffffff', 'R', 4), home: badge('#ffffff', '#00674a', '⌂', 6.5) };
  new ResizeObserver(resize).observe(el); resize();
}
function resize() { const w = host.clientWidth || 800, h = host.clientHeight || 600; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
export function reset() { key = ''; ICON = Object.fromEntries(Object.entries(ICON).filter(([k]) => k[0] !== 'c')); for (const a of actors.values()) scene.remove(a); actors.clear(); }

let paintT = 0;
export function select(id) {
  if (id == null) { sel.visible = false; return; }
  const l = S.LOTS[id]; sel.visible = true;
  sel.position.set(l.x, 1.5, l.big ? l.z + l.d / 2 : l.z + l.dz * l.d / 2); sel.scale.set(l.w, 3, l.d);
}
export function dirty() { paintT = 0; }
export function frame(dt, time, running) {
  const G = S.G;
  const k = S.season() + ':' + G.base + ':' + S.LOTS.filter(l => G.h[l.id].st === 'future').length;
  if (k !== key) { key = k; buildStatics(); paintT = 0; }
  if ((paintT -= dt) <= 0) { paintT = running ? .25 : 1.5; paintLawns(); paintPins(); }
  paintActors(time);
  for (const s of lotPins) if (s.userData.bob) s.position.y = s.userData.y + Math.sin(time * 3 + s.position.x) * 1.1;
  cam.x = Math.max(-20, Math.min(W + 20, cam.x)); cam.z = Math.max(-20, Math.min(D + 20, cam.z)); cam.dist = Math.max(70, Math.min(720, cam.dist));
  const flat = Math.cos(cam.pitch) * cam.dist;
  camera.position.set(cam.x + Math.sin(cam.yaw) * flat, Math.sin(cam.pitch) * cam.dist, cam.z + Math.cos(cam.yaw) * flat); camera.lookAt(cam.x, 0, cam.z);
  // time of day and weather
  const day = Math.max(0, Math.min(1, (G.min - 480) / 660)), wx = G.wx[0].k, grey = wx === 'sun' ? 0 : wx === 'cloud' ? .35 : .65;
  const sky = new THREE.Color('#bfe0f0').lerp(new THREE.Color('#f0c59a'), Math.max(0, day - .7) * 3).lerp(new THREE.Color('#9aa6ae'), grey);
  scene.background.copy(sky); scene.fog.color.copy(sky);
  sun.intensity = (1.9 - grey * 1.5) * (1 - Math.max(0, day - .85) * 2.5); hemi.intensity = 1.5 - Math.max(0, day - .85) * 1.6;
  sun.color.set('#fff2d6').lerp(new THREE.Color('#ff9a52'), Math.max(0, day - .65) * 2.2);
  sun.position.set(cam.x - 180 + day * 320, 230 - Math.abs(day - .45) * 180, cam.z + 90); sun.target.position.set(cam.x, 0, cam.z);
  rain.visible = wx === 'rain'; snowfall.visible = wx === 'snow';
  if (rain.visible) fall(rain, 120, dt); if (snowfall.visible) fall(snowfall, 14, dt);
  renderer.render(scene, camera);
}

export function draw(s, c) { c.aspect = camera.aspect; c.updateProjectionMatrix(); renderer.render(s, c); }
const ray = new THREE.Raycaster(), ground = new THREE.Plane(UP, 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
function toGround(cx, cy) { const r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(ground, hit); }
export function pick(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
  const flag = ray.intersectObjects(lotPins)[0];
  const p = flag ? flag.object.position : ray.ray.intersectPlane(ground, hit); if (!p) return null;
  const l = S.LOTS.find(l => Math.abs(p.x - l.x) <= l.w / 2 + .4 && (p.z - l.z) * l.dz >= 0 && (p.z - l.z) * l.dz <= l.d);
  return l ? l.id : null;
}
export function drag(x0, y0, x1, y1) { const a = toGround(x0, y0); if (!a) return; const ax = a.x, az = a.z, b = toGround(x1, y1); if (!b) return; cam.x += ax - b.x; cam.z += az - b.z; }
export function screenOf(l) { V.set(l.x, 8, l.z + l.dz * 12).project(camera); const r = renderer.domElement.getBoundingClientRect(); return V.z > 1 ? null : { x: (V.x + 1) / 2 * r.width, y: (1 - V.y) / 2 * r.height }; }
export function look(id) { const l = S.LOTS[id]; cam.x = l.x; cam.z = l.z + l.dz * 14; cam.dist = Math.min(cam.dist, 170); }
