// Your place, seen like a dollhouse. You walk to whatever you are doing.
import * as THREE from 'three';
import * as V from './view.js';
import { HOMES, L } from './life.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#2b3138');
const camera = new THREE.PerspectiveCamera(30, 1, 1, 300);
const hemi = new THREE.HemisphereLight('#fff6e4', '#54483c', 1.7); scene.add(hemi);
const lamp = new THREE.DirectionalLight('#ffd9a0', 1.5); lamp.position.set(8, 18, 12); lamp.castShadow = true;
Object.assign(lamp.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); lamp.shadow.mapSize.set(1024, 1024); scene.add(lamp);
let room = new THREE.Group(), key = '', spots = {}, me, target = new THREE.Vector3(), legs = [], doing = 0;
scene.add(room);
const mats = new Map();
const mat = c => mats.get(c) || mats.set(c, new THREE.MeshLambertMaterial({ color: c })).get(c);
function box(g, c, x, y, z, sx, sy, sz) { const m = new THREE.Mesh(BOX, mat(c)); m.position.set(x, y + sy / 2, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; g.add(m); return m; }

function build() {
  const l = L(), h = HOMES[l.home], f = l.furn, W = h.w, D = h.d, x0 = -W / 2, z0 = -D / 2;
  room.clear(); spots = {};
  box(room, h.floor, 0, -.4, 0, W, .4, D);
  for (let x = x0 + 1; x < W / 2; x += 1) box(room, '#00000022' && '#7a5c3e', x, 0, 0, .04, .02, D);
  box(room, h.wall, 0, 0, z0 - .15, W, 4.6, .3); box(room, h.wall, x0 - .15, 0, 0, .3, 4.6, D);
  // window and door
  const win = l.home === 3 ? 6 : 3; box(room, '#f4f1e8', 0, 1.6, z0, win + .3, 2.3, .1); box(room, l.home === 3 ? '#4aa6d6' : '#27405e', 0, 1.75, z0 + .06, win, 2, .06); box(room, '#f4f1e8', 0, 1.75, z0 + .12, .12, 2, .05);
  box(room, '#6b4330', x0 + .05, 0, D / 2 - 2, .15, 3.4, 1.8); spots.door = [x0 + 1.2, D / 2 - 2];
  // bed: a mattress on the floor until you buy one
  const bx = x0 + 1.8, bz = z0 + 2.4;
  if (f.bed) { box(room, '#6b4a31', bx, 0, bz, 3, .6, 4.3); box(room, '#e9e4d8', bx, .6, bz, 2.8, .45, 4.1); box(room, '#3d6a8c', bx, 1.05, bz + .7, 2.85, .12, 2.6); box(room, '#ffffff', bx, 1.05, bz - 1.45, 2, .28, .9); box(room, '#6b4a31', bx, 0, bz - 2.2, 3.1, 2, .25); }
  else { box(room, '#b9b2a2', bx, 0, bz, 2.4, .35, 3.8); box(room, '#7d8a74', bx, .35, bz + .6, 2.45, .1, 2.2); box(room, '#e8e4da', bx, .35, bz - 1.3, 1.5, .2, .8); }
  spots.bed = [bx + 2.1, bz];
  if (f.kitchen) { const kx = W / 2 - 2.6; box(room, '#d9d4c6', kx, 0, z0 + .8, 4.4, 1.8, 1.4); box(room, '#5b5f66', kx, 1.8, z0 + .8, 4.5, .15, 1.5); box(room, '#e6e8ea', W / 2 - .9, 1.95, z0 + .8, 1.3, 1.9, 1.3); box(room, '#2b2f33', kx - 1, 1.95, z0 + .8, 1.2, .08, .9); box(room, '#c9574a', kx - 1, 2.03, z0 + .8, .5, .35, .5); spots.kitchen = [kx - .5, z0 + 2.4]; }
  if (f.couch) { const cz = D / 2 - 2.2, cx = W > 10 ? 1 : .6; box(room, '#9a5a4a', cx, 0, cz, 3.8, .8, 1.6); box(room, '#9a5a4a', cx, .8, cz + .65, 3.8, 1.1, .4); for (const o of [-1.75, 1.75]) box(room, '#8a4d3e', cx + o, .8, cz, .4, .5, 1.6); spots.couch = [cx, cz - .2]; box(room, '#7d8a74', cx, 0, cz - 2.1, 4, .06, 2.4); }
  if (f.tv) { box(room, '#3a2e26', 1, 0, z0 + 3.4 - (W > 10 ? 1.4 : 0), 2.6, .9, .8); box(room, '#111418', 1, .9, z0 + 3.4 - (W > 10 ? 1.4 : 0), 2.8, 1.6, .18); }
  if (f.desk) { const dz = .2; box(room, '#8a6a45', W / 2 - 1.1, 1.3, dz, 1.6, .15, 2.8); for (const o of [-1.2, 1.2]) box(room, '#4a3a2a', W / 2 - 1.1, 0, dz + o, 1.4, 1.3, .15); box(room, '#2b2f33', W / 2 - .9, 1.45, dz, .1, .9, 1.3); box(room, '#6f9fd0', W / 2 - .97, 1.55, dz, .05, .7, 1.1); box(room, '#47525c', W / 2 - 2.4, 0, dz, 1, .9, 1); spots.desk = [W / 2 - 2.4, dz]; }
  if (f.bench) { const wz = D / 2 - 1; box(room, '#7a5a3c', W / 2 - 2, 0, wz, 2.8, 1.5, 1.3); box(room, '#d33b2f', W / 2 - 2.4, 1.5, wz, .9, .7, .8); box(room, '#9aa0a6', W / 2 - 1.3, 1.5, wz, .9, .2, .3); spots.bench = [W / 2 - 2, wz - 1.5]; }
  if (f.weights) { const wx = x0 + 2, wz = .6; box(room, '#2b2f33', wx, .5, wz, 2.6, .12, .12); for (const o of [-1.3, 1.3]) box(room, '#17191b', wx + o, .1, wz, .3, .9, .9); box(room, '#3b4249', wx, 0, wz + 1, 1.2, .08, 2); }
  if (f.plant) for (const [px, pz] of [[x0 + .8, D / 2 - .8], [W / 2 - .8, -1.8], [-2.6, z0 + .7]]) { box(room, '#b96a45', px, 0, pz, .7, .7, .7); box(room, '#3f8f43', px, .7, pz, 1, 1, 1); box(room, '#56a84c', px, 1.7, pz, .6, .6, .6); }
  // you
  me = new THREE.Group(); legs = [];
  for (const o of [-.28, .28]) legs.push(box(me, '#3b4a63', o, 0, 0, .4, 1.2, .45));
  box(me, '#ffc91f', 0, 1.2, 0, 1.1, 1.3, .65); box(me, '#e5b48c', 0, 2.55, 0, .85, .8, .8); box(me, '#5a3d28', 0, 3.3, -.05, .92, .28, .88);
  for (const o of [-.2, .2]) box(me, '#20262b', o, 2.95, .42, .12, .12, .05);
  me.position.set(0, 0, 1); target.copy(me.position); room.add(me);
  const far = Math.max(W, D);
  camera.position.set(far * 1.05, far * 1.25, far * 1.45); camera.lookAt(0, .6, 0);
}
export function refresh() {
  const k = L().home + Object.keys(L().furn).join();
  if (k !== key) { const at = me && me.position.clone(); key = k; build(); if (at) { me.position.copy(at); target.copy(at); } }
}
export function goTo(spot) { refresh(); const s = spots[spot] || spots.bed; target.set(s[0], 0, s[1]); doing = 3; }
export function frame(dt, time, hour) {
  refresh();
  const dx = target.x - me.position.x, dz = target.z - me.position.z, dist = Math.hypot(dx, dz);
  if (dist > .15) {
    const step = Math.min(dist, dt * 7); me.position.x += dx / dist * step; me.position.z += dz / dist * step; me.rotation.y = Math.atan2(dx, dz);
    legs.forEach((m, i) => { m.position.z = Math.sin(time * 12 + i * Math.PI) * .3; }); me.position.y = Math.abs(Math.sin(time * 12)) * .12;
  } else {
    legs.forEach(m => { m.position.z = 0; }); me.position.y = doing > 0 ? Math.abs(Math.sin(time * 6)) * .1 : 0;
    doing -= dt; if (doing <= 0 && Math.random() < dt * .25) { const l = Object.values(spots); const s = l[Math.floor(Math.random() * l.length)]; target.set(s[0], 0, s[1]); doing = 4; }
  }
  V.draw(scene, camera);
}
