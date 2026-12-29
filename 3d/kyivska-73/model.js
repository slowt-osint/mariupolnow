import * as THREE from 'three';
import { SEEN, SOUTH, NORTH, X0, ZS, ZN } from './data.js?v=34decc1d';
export const H = 2.8, BASE = 2, L = 48.8, TOP = 10;
const run = list => { let x = X0; return list.map(([, w]) => [x, x += w]); };
export const SX = run(SOUTH), NX = run(NORTH);
const C = h => new THREE.Color(h);
const col = { wall:C('#c9cec1'), pale:C('#d4d4c9'), cream:C('#d9cda6'), brick:C('#b4573f'), tan:C('#a99f8c'), mint:C('#8fc4ae'), teal:C('#5f9e8c'), red:C('#8a4146'), white:C('#d8d6cd'), brown:C('#8d7f63'), concrete:C('#a8a59d'), slab:C('#8f8c85'),
  rooms:['#c9cfc4','#c6c2b4','#a98563','#b3bfb2','#cfcabd','#bdb5a2','#b9c6cf','#aaa596'].map(C), dark:C('#3a3835'), glass:C('#6f8794'), frame:C('#e6e4dd'), roof:C('#5c5d60') };
export const CERT = [C('#c65a78'), C('#e0b04a'), C('#4d94ae')];
export const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; this.s = []; this.skin = 1; }
  // Axis-aligned box. k = certainty 0..2, m = optional matrix
  box(ax, bx, ay, by, az, bz, color, k, m) {
    if (bx - ax < .001 || by - ay < .001 || bz - az < .001) return;
    const F = [[[1,0,0],[[bx,ay,bz],[bx,ay,az],[bx,by,az],[bx,by,bz]]], [[-1,0,0],[[ax,ay,az],[ax,ay,bz],[ax,by,bz],[ax,by,az]]],
      [[0,1,0],[[ax,by,bz],[bx,by,bz],[bx,by,az],[ax,by,az]]], [[0,-1,0],[[ax,ay,az],[bx,ay,az],[bx,ay,bz],[ax,ay,bz]]],
      [[0,0,1],[[ax,ay,bz],[bx,ay,bz],[bx,by,bz],[ax,by,bz]]], [[0,0,-1],[[bx,ay,az],[ax,ay,az],[ax,by,az],[bx,by,az]]]];
    const q = CERT[k], v = new THREE.Vector3(), nm = m && new THREE.Matrix3().getNormalMatrix(m);
    for (const [n, vs] of F) {
      const b = this.p.length / 3; v.set(...n); if (nm) v.applyMatrix3(nm).normalize(); const nn = [v.x, v.y, v.z];
      for (const a of vs) { v.set(...a); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.n.push(...nn); this.c.push(color.r, color.g, color.b); this.k.push(q.r, q.g, q.b); this.s.push(this.skin); }
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry(), A = (a, s) => new THREE.Float32BufferAttribute(a, s);
    g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 3)); g.setAttribute('color', A(this.c, 3)); g.setAttribute('skin', A(this.s, 1)); g.setIndex(this.i);
    g.userData = { real: g.getAttribute('color'), cert: A(this.k, 3) }; return g;
  }
}
// Balcony parapets and glazing as seen on the south side: [bay, floor]
const PARAPET = { 6:{ 1:'teal', 10:'mint' }, 7:{ 1:'teal', 10:'mint' }, 8:{ 5:'red', 4:'white' }, 9:{ 5:'red', 4:'white' } };
const GLAZED = { 6:[1,2,4,5,7,8,9,10], 7:[1,2,4,6,7,8,9,10], 0:[8], 1:[8] };
const HOLES = { 5:[7], 7:[3,5], 6:[2,3,4] }; // blown-out openings on the north side

export function build(st) {
  const M = new Mesher(), R = rand(73), seen = SEEN[st.id], lost = st.id !== 'before', y = f => BASE + (f - 1) * H, kin = seen.in || 0;
  const cert = (side, i) => { for (const [a, b, k] of seen[side] || []) if (i >= a && i <= b) return k; return 0; };
  const blk = i => i < 8 ? 0 : 1, mid = i => (ZS[blk(i)] + ZN[blk(i)]) / 2;
  const euler = (a, b, c, x, yy, z) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a, b, c)).setPosition(x, yy, z);

  function windowIn(o, z, k, i, f, o2 = {}) { // glass or a bare frame in an opening [x1, x2, y1, y2]
    const r = R(), r2 = R(); if (!lost || (!o2.burnt && r < (k && i < 8 && z < 0 ? .1 : .3))) M.box(...o, z - .03, z + .03, col.glass, k);
    if (!o2.burnt && r2 < .85) { const n = o[1] - o[0] > 2 ? 3 : 2; for (let q = 1; q < n; q++) { const m = o[0] + (o[1] - o[0]) * q / n; M.box(m - .035, m + .035, o[2], o[3], z - .06, z + .06, col.frame, k); } M.box(o[0], o[1], o[2], o[2] + .07, z - .06, z + .06, col.frame, k); M.box(o[0], o[1], o[3] - .06, o[3], z - .06, z + .06, col.frame, k); }
  }
  const burntS = (i, f) => lost && ((i < 2 && f > 1 && f !== 8) || (i === 2 && f > 1) || (i === 3 && f > 3 && f !== 8) || (i > 5 && i < 10 && f === 3) || (i > 7 && f < 4));
  function panel(side, i, f, a, b, type) {
    const S = side === 'S', dir = S ? 1 : -1, z = (S ? ZS : ZN)[blk(i)], k = cert(side, i), w = b - a, y0 = y(f), y1 = y0 + H, r = R(), g = .03;
    const top = lost && f === (S ? st.FS : st.FN)[i] && f < TOP, chip = top ? .3 + r * .7 : 0;
    const base = (S && (i === 4 || i === 5) && f === 3) || (!S && i === 0 && (f === 4 || f === 5)) ? col.cream : f > 5 ? col.wall : col.pale, c = base.clone().multiplyScalar(.95 + r * .07);
    const at = (d1, d2) => dir > 0 ? [z + d1, z + d2] : [z - d2, z - d1]; // depth from the outer face, outwards positive
    const wall = (x1, x2, ya, yb, d = [-.3, 0], cc = c) => M.box(x1, x2, ya, yb, ...at(...d), cc, k);
    const frame = (o, d, cc) => { wall(a + g, b - g, y0 + g, o[2], d, cc); wall(a + g, o[0], o[2], Math.min(o[3], y1 - chip), d, cc); wall(o[1], b - g, o[2], Math.min(o[3], y1 - chip * .5), d, cc); if (!chip) wall(a + g, b - g, o[3], y1 - g, d, cc); };
    if (type === 'L') { // built-in balcony: the room wall lies 1.35 m behind the face of the building
      const o = [a + w * .16, b - w * .2, y0 + .5, y0 + 2.2], first = i === 0 || i === 6 || i === 8 || i === 15; frame(o, [-1.5, -1.3], col.rooms[(i * 3 + f * 5) % 8].clone().lerp(col.wall, .45)); windowIn(o, at(-1.42, -1.38)[0], k, i, f, { burnt: burntS(i, f) || R() < .4 });
      wall(a, b, y0 - .14, y0 + .05, [-1.4, .05], col.slab); if (!chip) wall(a, b, y1 - .5, y1 - .14, [-.12, 0]);
      const pc = PARAPET[i]?.[f]; if (!(lost && i === 6 && f === 5)) wall(a + .02, b - .02, y0 + .05, y0 + 1.05, [-.1, 0], pc ? col[pc] : col.tan.clone().multiplyScalar(.92 + r * .12)); else for (let q = 0; q < 9; q++) wall(a + q * w / 9, a + q * w / 9 + .06, y0 + .05, y0 + 1.05, [-.08, -.02], col.frame);
      if (first) wall(a - .02, a + .14, y0, y1 - (chip ? 1.4 : 0), [-1.4, 0]); else wall(b - .14, b + .02, y0, y1 - (chip ? 1.4 : 0), [-1.4, 0]);
      const gl = lost ? GLAZED[i]?.includes(f) : i % 3 !== f % 4; if (gl) windowIn([a + .08, b - .08, y0 + 1.05, y1 - .5], at(-.06, 0)[0], k, i, f);
      return;
    }
    if (type === 'p') { wall(a + g, b - g, y0 + g, y1 - g - chip); return; }
    let o = type === 'W' ? [a + w * .17, b - w * .17, y0 + .85, y0 + 2.3] : type === 'st' ? [a + w * .12, b - w * .12, y0 + .15, y1 - .35] : type === 'B' ? [a + w * .2, b - w * .2, y0 + .3, y0 + 2.3] : [a + w * .27, b - w * .27, y0 + .85, y0 + 2.3];
    const hole = lost && !S && HOLES[i]?.includes(f); if (hole) o = [o[0] - .4, o[1] + .4, o[2] - .45, o[3] + .3];
    frame(o);
    if (type === 'st') { for (let q = 1; q < 4; q++) { const m = o[0] + (o[1] - o[0]) * q / 4; if (!(lost && f > 8 && q === 2)) wall(m - .06, m + .06, o[2], o[3], [-.22, -.06], col.white); } for (let q = 1; q < 5; q++) { const m = o[2] + (o[3] - o[2]) * q / 5; wall(o[0], o[1], m - .05, m + .05, [-.2, -.08], col.white); } return; }
    if (!hole && !chip) windowIn(o, at(-.16, -.14)[0], k, i, f, { burnt: S ? burntS(i, f) : lost && (i === 0 && (f === 5 || f === 6) || i === 6 && f < 5) });
    if (type === 'B') {
      const p = 1.1, broken = lost && !S && [4, 7, 9].includes(f); wall(a, b, y0 - .12, y0 + .06, [0, p], col.slab);
      if (!broken) wall(a + .02, b - .02, y0 + .06, y0 + 1.05, [p - .09, p], (S && (f === 9 || f === 7) ? col.tan.clone().lerp(col.cream, .25) : col.tan).clone().multiplyScalar(.95));
      if (!broken) { wall(a, a + .08, y0 + .06, y0 + 1.05, [0, p], col.tan); wall(b - .08, b, y0 + .06, y0 + 1.05, [0, p], col.tan); }
      if (f === TOP) wall(a, b, y1 - .05, y1 + .08, [0, p], col.slab);
    }
  }

  const half = (side, i, a, b, type) => {
    const S = side === 'S', bl = blk(i), zm = mid(i), za = S ? zm + .1 : ZN[bl] + .3, zb = S ? ZS[bl] - (type === 'L' ? 1.5 : .3) : zm - .1, rooms = S ? st.HS : st.HN, hR = rooms[i], hF = (S ? st.FS : st.FN)[i], k0 = cert(side, i);
    if (Math.max(hR, hF) > 0) { const z = (S ? ZS : ZN)[bl]; if (S && type === 'L') { M.box(a, b, 0, BASE, z - 1.6, z - 1.3, col.brick, k0); if (i !== 7 || !lost) M.box(a, b, 0, BASE - .1, z - .3, z, col.brick, k0); } else M.box(a, b, 0, BASE, S ? z - .35 : z, S ? z : z + .35, S && i === 2 ? col.mint : col.brick, k0); }
    for (let f = 1; f <= hF; f++) panel(side, i, f, a, b, type);
    const cx = (a + b) / 2, other = S ? st.HN[NX.findIndex(q => cx >= q[0] && cx < q[1])] : st.HS[SX.findIndex(q => cx >= q[0] && cx < q[1])], start = i % 8 === 0, end = i % 8 === 7, prev = start ? 0 : rooms[i - 1], next = end ? 0 : rooms[i + 1];
    for (let f = 1; f <= hR; f++) {
      const y0 = y(f), open = other < f, k = open ? kin : 0, r = R(), shade = open ? 1 : .5, c = col.rooms[Math.floor(r * 8)].clone().multiplyScalar(shade), cs = col.slab.clone().multiplyScalar(shade + .1);
      const see = lost && bl && f > 3; // sky visible through the back of the rooms
      M.box(a, b, y0 - .2, y0, za, zb, cs, k); if (f === hR) M.box(a, b, y0 + H - .2, y0 + H, za, zb, cs, f === TOP && seen.roof ? 1 : k);
      if (S) { const d = i % 2 ? a + .25 : b - 1.2, z1 = zm - .1, z2 = zm + .1; if (see) { M.box(a, a + .7, y0, y0 + H - .2, z1, z2, c, k); M.box(b - .5, b, y0, y0 + H - .2, z1, z2, c, k); M.box(a, b, y0, y0 + .75, z1, z2, c, k); } else { M.box(a, d, y0, y0 + H - .2, z1, z2, c, k); M.box(d + .95, b, y0, y0 + H - .2, z1, z2, c, k); M.box(d, d + .95, y0 + 2.05, y0 + H - .2, z1, z2, c, k); } }
      else if (other < f) M.box(a, b, y0, y0 + H - .2, zm - .1, zm + .1, c, k);
      const cw = (x, bare) => M.box(x - .09, x + .09, y0, y0 + H - .2, za, zb, col.rooms[(i + f * 3) % 8].clone().multiplyScalar(bare ? 1 : .55), bare ? kin : 0);
      if (!start && (i % 2 === 0 || prev < f)) cw(a, prev < f); if (!end && next < f) cw(b, true); if (start && bl) cw(a + .2, false);
      if (end && !bl && !S) M.box(b - .26, b, y0, y0 + H, za, zb, col.wall, seen.M || 0); // blank wall towards the east block
      if (end && bl && S && !lost) M.box(b - .26, b, y0, y0 + H, ZN[1], ZS[1], f > 5 ? col.wall : col.pale, 0);
      if (lost && (prev < f || next < f) && !(start && prev === 0) && !(end && next === 0) && r > .45) { const s = next < f ? 1 : -1, len = 1 + r * 1.6, m = new THREE.Matrix4().makeRotationZ(-s * (.5 + r * .9)).setPosition(s > 0 ? b : a, y0 - .1, 0); M.box(s > 0 ? 0 : -len, s > 0 ? len : 0, -.12, .1, za + r, za + r + 2 + R() * 1.8, col.slab, kin, m); }
    }
    if (lost && hR > 0 && hR < TOP) for (let q = 0; q < (bl ? 13 : 7); q++) { const l = .3 + R() * .9; M.box(-l, l, -.1, .12, -l * .6, l * .6, col.concrete.clone().multiplyScalar(.6 + R() * .45), kin, euler((R() - .5) * 1.3, R() * 6, (R() - .5) * 1.3, a + R() * (b - a), y(hR + 1) + R() * (bl && hR > 4 ? 1.7 : .5), za + .4 + R() * (zb - za - .8))); }
    if (hF === TOP) { const z = (S ? ZS : ZN)[bl]; M.box(a, b, y(11), y(11) + 1.7, S ? z - .3 : z, S ? z : z + .3, col.wall, k0); if (!lost || !S || i < 5) M.box(a, b, y(11) + 1.7, y(11) + 1.82, S ? z - .5 : z - .15, S ? z + .18 : z + .5, col.roof, k0); }
    if (hR === TOP) M.box(a, b, y(11) + 1.5, y(11) + 1.7, za, S ? ZS[bl] - .3 : zb, col.roof, seen.roof || kin);
  };
  SX.forEach(([a, b], i) => half('S', i, a, b, SOUTH[i][0])); NX.forEach(([a, b], i) => half('N', i, a, b, NORTH[i][0]));
  // the wall of the west block that sticks out past the east block, with its thin edge on the south side
  for (let f = 0; f < TOP; f++) { const ya = f ? y(f + 1) : 0; M.box(-.26, .06, ya + .02, y(f + 2) - .02, 2.2, 8.75, f ? col.wall : col.brick, seen.M || 0); } M.box(-.26, .06, y(11), y(11) + 2, 2.2, 8.75, col.wall, seen.M || 0);
  M.box(X0 - .2, X0 + .06, 0, y(11) + 2, 8.35, 8.75, col.wall, seen.W || 0);
  // west end wall in panels
  { let from = 0; const D = ZS[0] - ZN[0]; for (const [to, fl] of st.gw) { const cells = Math.max(1, Math.round((to - from) * D / 3.1)), dz = (to - from) * D / cells;
    for (let q = 0; q < cells; q++) for (let f = 0; f < fl; f++) { const a = ZN[0] + from * D + q * dz, y0 = f ? y(f + 1) : 0, y1 = Math.min(y(f + 2), BASE + fl * H), n = (q * 7 + f * 3) % 5, yellow = f === 3 || f === 4; M.box(X0 - .17, X0 + .17, y0 + .02, y1 - .02, a + .02, a + dz - .02, (yellow ? col.cream : f > 4 ? col.wall : col.pale).clone().multiplyScalar(.95 + n * .015), seen.W || 0); }
    from = to; } }
  // collapsed roof hanging into the gap (photos of 9 April and 11 May)
  if (lost) { const k = kin; for (const [x, yy, z, rz, rx, l] of [[-20.2, 29.6, -.6, .42, .35, 2.6], [-16.6, 29.9, -.2, -.3, .5, 2.2], [-18.6, 27.4, -1.2, .7, .5, 1.9], [-16.4, 21.4, -1.4, -.9, .3, 2], [-19.8, 15.8, -1.6, 1, .3, 1.8]]) M.box(-l, l, -.12, .12, -1.6, 1.6, col.slab, k, euler(rx, 0, rz, x, yy, z)); }
  // low annex around the north-west corner
  const ka = seen.A || 0, brown = col.brown, seg = (x1, x2, z1, z2) => { const alongX = x2 - x1 > z2 - z1, len = alongX ? x2 - x1 : z2 - z1, n = Math.round(len / 3.2); for (let q = 0; q < n; q++) { const u1 = q / n * len, u2 = (q + 1) / n * len, w = u2 - u1, P = (a, b, ya, yb, c = brown) => alongX ? M.box(x1 + a, x1 + b, ya, yb, z1, z2, c, ka) : M.box(x1, x2, ya, yb, z1 + a, z1 + b, c, ka);
    P(u1, u2, 0, 1); P(u1, u1 + w * .28, 1, 2.8); P(u2 - w * .28, u2, 1, 2.8); P(u1, u2, 2.8, 4.1); P(u1 + w * .48, u1 + w * .52, 1, 2.8, col.frame);  const e = .3; alongX ? M.box(x1 + u1, x1 + u2, .9, 2.9, z2 + e, z2 + e + .05, col.dark, ka) : M.box(x2 + e, x2 + e + .05, .9, 2.9, z1 + u1, z1 + u2, col.dark, ka); } };
  M.skin = 0; seg(-31.4, -31.1, -10.1, 7.4); if (!lost) seg(-31.4, 0, -10.2, -9.9); else { seg(-31.4, -21.8, -10.2, -9.9); seg(-14, -2, -10.2, -9.9); } M.box(-31.4, X0 - .2, 0, 4.1, 7.1, 7.4, brown, ka);
  M.box(-31.2, X0 - .2, 3.5, 3.75, -10, 7.2, col.slab, ka); if (!lost) M.box(X0 - .2, 0, 3.5, 3.75, -10, -4, col.slab, ka); else { M.box(X0 - .2, -21.8, 3.5, 3.75, -10, -4, col.slab, ka); M.box(-12, -5, 3.3, 3.55, -10, -4, col.slab, ka); }
  // entrance under the balconies on the south side
  { const k = cert('S', 2), [a, b] = SX[2]; M.box(a - .4, b + .2, 2.6, 2.8, 8.4, 10.9, col.concrete, k); M.box(b - .1, b + .2, 0, 2.6, 8.4, 10.9, col.teal, k); M.box(a + .8, a + 1.9, 0, 2.2, 8.4, 8.47, C('#6b4a3c'), k); M.box(b + .2, b + 3.2, 0, 1.9, 8.4, 8.5, C('#5fae78'), k); M.box(-9.2, -8.2, 0, 1.75, 8.4, 8.47, C('#4d7487'), k); }
  // rubble: heights follow the photos, the single pieces are illustrative
  const kr = seen.rub ? 1 : 0;
  for (const [cx, cz, rx, rz, h] of st.rubble) {
const rings = Math.ceil(h / 1.1); for (let q = 0; q < rings; q++) { const s = Math.pow(1 - q / rings, .62), n = 5 + rx * rz * .16; for (let j = 0; j < n * s; j++) { const a = R() * 6.28, d = Math.sqrt(R()) * s * .9, e = 1.2 + R() * 1.4; M.box(-e, e, -.9, .35, -e * .8, e * .8, col.dark.clone().lerp(col.concrete, .1 + R() * .6), kr, euler(R() * .9 - .45, R() * 3, R() * .9 - .45, cx + Math.cos(a) * d * rx, h * q / rings * .93, cz + Math.sin(a) * d * rz)); } }
    const count = Math.round(rx * rz * 4);
    for (let j = 0; j < count; j++) { const a = R() * 6.283, d = Math.sqrt(R()) * 1.12, big = R() < .22, l = big ? 1.1 + R() * 1.5 : .2 + R() * .7, w = big ? .7 + R() : .15 + R() * .5, t = big ? .11 : .06 + R() * .2, yy = Math.max(.1, h * (1 - Math.pow(Math.min(1, d), 1.6)) + .1);
      M.box(-l, l, -t, t, -w, w, (R() < .05 ? col.mint : R() < .08 ? col.rooms[2] : R() < .35 ? col.white : col.concrete).clone().multiplyScalar(.68 + R() * .4), kr, euler((R() - .5) * 1.5, R() * 6.28, (R() - .5) * 1.5, cx + Math.cos(a) * d * rx, yy, cz + Math.sin(a) * d * rz)); }
  }
  return M.geometry();
}
