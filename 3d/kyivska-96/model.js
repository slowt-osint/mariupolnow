import * as THREE from 'three';
import { BURNING, GREY_N, SEEN } from './data.js?v=641a29e2';
import { marks } from './soot.js?v=641a29e2';
export const H = 2.8, BASE = 1, L = 89, D = 12.4;
const W = 89 / 32, x0 = -L / 2, zN = -D / 2, zS = D / 2;
const NW = [3.3, 2.9, 2.9, 4.05, 2.9, 2.9, 3.3];
export const NX = [], SX = Array.from({ length: 32 }, (_, i) => [i * W, (i + 1) * W]); { let x = x0; for (let s = 0; s < 4; s++) for (const w of NW) { NX.push([x, x + w]); x += w; } }
const C = h => new THREE.Color(h);
const col = { cream:C('#d8cdb0'), white:C('#d2d0c8'), salmon:C('#cf9f83'), pink:C('#b5746a'), grey:C('#666a70'), blue:C('#46567c'), slate:C('#85868a'), concrete:C('#a8a59d'), slab:C('#8f8c85'),
  rooms:['#c9cfc4','#c6c2b4','#a98563','#b3bfb2','#cfcabd','#bdb5a2','#c4c8bf','#aaa596'].map(C), dark:C('#3a3835'), soot:C('#131211'), glass:C('#6f8794'), frame:C('#e6e4dd'), roof:C('#5c5d60'), fire:C('#ff7a1c') };
export const CERT = [C('#c65a78'), C('#e0b04a'), C('#4d94ae')];
export const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; this.s = []; this.skin = 1; }
  // Axis-aligned box. s0/s1 = soot at the bottom and the top. k = certainty 0..2. m = optional matrix
  box(ax, bx, ay, by, az, bz, color, k, s0 = 0, s1 = s0, m) {
    if (bx - ax < .001 || by - ay < .001 || bz - az < .001) return;
    const F = [[[1,0,0],[[bx,ay,bz],[bx,ay,az],[bx,by,az],[bx,by,bz]]], [[-1,0,0],[[ax,ay,az],[ax,ay,bz],[ax,by,bz],[ax,by,az]]],
      [[0,1,0],[[ax,by,bz],[bx,by,bz],[bx,by,az],[ax,by,az]]], [[0,-1,0],[[ax,ay,az],[bx,ay,az],[bx,ay,bz],[ax,ay,bz]]],
      [[0,0,1],[[ax,ay,bz],[bx,ay,bz],[bx,by,bz],[ax,by,bz]]], [[0,0,-1],[[bx,ay,az],[ax,ay,az],[ax,by,az],[bx,by,az]]]];
    const lo = color, hi = color, q = CERT[k], v = new THREE.Vector3(), nm = m && new THREE.Matrix3().getNormalMatrix(m);
    for (const [n, vs] of F) {
      const b = this.p.length / 3; v.set(...n); if (nm) v.applyMatrix3(nm).normalize(); const nn = [v.x, v.y, v.z];
      for (const a of vs) { const c = a[1] === by ? hi : lo; v.set(...a); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.n.push(...nn); this.c.push(c.r, c.g, c.b); this.k.push(q.r, q.g, q.b); this.s.push(this.skin); }
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry(), A = (a, s) => new THREE.Float32BufferAttribute(a, s);
    g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 3)); g.setAttribute('color', A(this.c, 3)); g.setAttribute('skin', A(this.s, 1)); g.setIndex(this.i);
    g.userData = { real: g.getAttribute('color'), cert: A(this.k, 3) }; return g;
  }
}
const lookup = (list, i, f) => list[i]?.[f] || 0;

export function build(st) {
  const { S: SOOT_S = {}, N: SOOT_N = {} } = marks(st) || {}, M = new Mesher(), R = rand(96), seen = SEEN[st.id], lost = st.id !== 'before', broken = lost && st.id !== 'fire';
  const cert = (side, i) => { for (const [a, b, k] of seen[side] || []) if (i >= a && i <= b) return k; return 0; };
  const kin = seen.in || 0, y = f => BASE + (f - 1) * H;

  // One outer wall panel. dir = -1 north, 1 south
  function panel(side, i, f, a, b, type) {
    const dir = side === 'S' ? 1 : -1, z = side === 'S' ? zS : zN, k = cert(side, i), soot = (side === 'S' ? SOOT_S : SOOT_N);
    const s = st.soot ? lookup(soot, i, f) : 0, sUp = st.soot ? Math.max(s, lookup(soot, i, f + 1) * .7) : 0, r = R(), r2 = R();
    const grey = side === 'N' && i >= GREY_N[0] && i <= GREY_N[1] && f >= GREY_N[2] && f <= GREY_N[3];
    const blue = side === 'S' && i > 19 && i < 23 && f === 9, slate = side === 'S' && ((i > 25 && i < 28 && f > 2 && f < 6) || (i > 19 && i < 22 && f === 4));
    const c = (blue ? col.blue : grey ? col.grey : slate ? col.slate : f === 1 && side === 'S' && i < 16 ? col.salmon : f < 5 ? col.cream : col.white).clone().multiplyScalar(.95 + r * .08);
    const y0 = y(f), y1 = y0 + H, t = .3, g = .03, za = dir > 0 ? z - t : z, zb = dir > 0 ? z : z + t, w = b - a;
    const wall = (x1, x2, ya, yb, so = [s * .9, s]) => M.box(x1, x2, ya, yb, za, zb, c, k, so[0], so[1]);
    const top = f === (side === 'S' ? st.FS : st.FN)[i] && f < 9, chip = top && broken ? .25 + r * .9 : 0;
    let o; // opening: left, right, bottom, top
    if (type === 'w') o = [a + w * .26, b - w * .26, y0 + .85, y0 + 2.3];
    if (type === 'd') o = f === 1 ? [a + w * .22, b - w * .22, y0 + .02, y0 + 2.2] : [a + w * .26, b - w * .26, y0 + .85, y0 + 2.3];
    if (type === 'st') o = f === 1 ? [a + w * .3, b - w * .3, y0 + .02, y0 + 2.2] : [a + w * .14, b - w * .14, y0 + .55, y0 + 1.25];
    if (type === 'B') o = [a + w * .1, b - w * .1, y0 + .5, y0 + 2.35];
    const blown = broken && side === 'N' && ((i === 10 && (f === 7 || f === 5)) || (i === 17 && f === 3) || (i === 19 && f === 8) || (i === 12 && f === 4));
    if (blown) o = [o[0] - .45, o[1] + .35, o[2] - .35, o[3] + .75];
    wall(a + g, b - g, y0 + g, o[2]); wall(a + g, o[0], o[2], Math.min(o[3], y1 - chip)); wall(o[1], b - g, o[2], Math.min(o[3], y1 - chip * .4));
    if (!chip) wall(a + g, b - g, o[3], y1 - g, [s, sUp]); else if (chip < .5) wall(a + g, a + w * .6, o[3], y1 - chip, [s, s]);
    const zm = (za + zb) / 2, door = f === 1 && (type === 'd' || type === 'st');
    const burning = st.fire && side === 'S' && BURNING.some(q => i >= q[0] && i <= q[1] && f >= q[2] && f <= q[3]);
    if (burning) { M.skin = 0; M.box(o[0], o[1], o[2], o[3], zm - .05, zm + .05, col.fire, k); M.skin = 1; }
    else if (door) M.box(o[0], o[1], o[2], o[3], zm - .04, zm + .04, C(side === 'N' ? '#4e7d5a' : '#7f9cab'), k, s * .5);
    else if (!lost || (s < .3 && r2 < .16 && !blown && !chip)) M.box(o[0], o[1], o[2], o[3], zm - .03, zm + .03, col.glass, k, lost ? .45 : .1);
    if (!door && !burning && s < .5 && !blown && !chip && r2 < .75) { const m = (o[0] + o[1]) / 2; M.box(m - .04, m + .04, o[2], o[3], zm - .06, zm + .06, col.frame, k, s); M.box(o[0], o[1], o[2], o[2] + .07, zm - .06, zm + .06, col.frame, k, s); }
    if (door) M.box(a, b, y0 + 2.35, y0 + 2.55, dir > 0 ? z : z - 1.7, dir > 0 ? z + 1.7 : z, col.concrete, k, s * .5);
    if (type === 'B') { // balcony: floor, parapet, side
      const p = 1.15, q1 = dir > 0 ? z : z - p, q2 = dir > 0 ? z + p : z, front = dir > 0 ? [q2 - .1, q2] : [q1, q1 + .1], gone = broken && !top && r2 > .93 && side === 'N';
      M.box(a, b, y0 - .12, y0 + .06, q1, q2, col.slab, k, s * .8);
      if (!gone) M.box(a + .02, b - .02, y0 + .06, y0 + 1.05, front[0], front[1], c, k, s * .8, s * .95);
      if (i % (side === 'S' ? 2 : 7) === 0) M.box(a, a + .1, y0 + .06, y0 + (chip ? 1 : H - .12), q1, q2, c, k, s * .8);
      if (i % (side === 'S' ? 2 : 7) !== 0) M.box(b - .1, b, y0 + .06, y0 + (chip ? 1 : H - .12), q1, q2, c, k, s * .8);
      if (r < .4 && s < .5 && !chip) M.box(a + .1, b - .1, y0 + 1.05, y0 + H - .15, front[0] + .02, front[1] - .02, !lost || r < .12 ? col.glass : col.frame, k, s, s), 0;
    }
  }

  const Stype = i => 'BBwdwwBB'[i % 8], Ntype = i => ['B','w','w','st','w','w','B'][i % 7];
  const half = (side, i, a, b, hR, hF, type) => {
    const S = side === 'S', za = S ? .1 : zN + .3, zb = S ? zS - .3 : -.1, rooms = S ? st.HS : st.HN, face = S ? st.FS : st.FN, n = rooms.length;
    if (Math.max(hR, hF) > 0) M.box(a, b, 0, BASE, S ? zS - .35 : zN, S ? zS : zN + .35, col.pink, cert(side, i), st.soot ? .15 : 0);
    for (let f = 1; f <= hF; f++) panel(side, i, f, a, b, type);
    // the wall behind which the other half has gone is open to view
    const mid = (a + b) / 2, other = S ? st.HN[NX.findIndex(q => mid >= q[0] && mid < q[1])] : st.HS[Math.min(31, Math.floor((mid - x0) / W))];
    for (let f = 1; f <= hR; f++) {
      const y0 = y(f), open = other < f, k = open ? kin : 0, soot = st.soot ? Math.max(lookup(S ? SOOT_S : SOOT_N, i, f) * .75, broken && open ? R() * R() * .7 : 0) : 0, shade = open ? 1 : .5, r = R();
      const c = col.rooms[Math.floor(r * 8)].clone().multiplyScalar(shade), cs = col.slab.clone().multiplyScalar(shade + .1);
      M.box(a, b, y0 - .2, y0, za, zb, cs, k, soot);
      if (f === hR) M.box(a, b, y0 + H - .2, y0 + H, za, zb, cs, f === 9 && seen.roof ? 1 : k, soot);
      // spine wall in the middle of the building, drawn once with the south half; open-fronted where the photos show rooms
      if (S) { const openRoom = broken && open && ((i > 5 && i < 8) || (i > 7 && i < 11 && (f === 3 || f === 2)) || i === 24 || i === 19);
        if (!openRoom) { const d = i % 2 ? a + .3 : b - 1.2; M.box(a, d, y0, y0 + H - .2, -.1, .1, c, k, soot, soot); M.box(d + .9, b, y0, y0 + H - .2, -.1, .1, c, k, soot, soot); M.box(d, d + .9, y0 + 2.05, y0 + H - .2, -.1, .1, c, k, soot, soot); } }
      else if (other < f) M.box(a, b, y0, y0 + H - .2, -.1, .1, c, k, soot);
      const step = S ? i % 2 === 0 : [0, 1, 3, 4, 6].includes(i % 7), prev = i ? rooms[i - 1] : 0, next = i < n - 1 ? rooms[i + 1] : 0;
      const cw = (x, kk) => M.box(x - .09, x + .09, y0, y0 + H - .2, za, zb, (prev < f || next < f ? col.rooms[(i + f) % 2 ? 0 : 4] : c).clone().multiplyScalar(prev < f || next < f ? 1 : .55), kk, soot * .6);
      if ((step || prev < f) && i) cw(a, prev < f ? kin : 0);
      if (next < f && i < n - 1) cw(b, kin);
      // broken floor slabs hanging down beside a collapse (illustrative)
      if (broken && (prev < f || next < f) && i && i < n - 1 && r > .62 && !(face[i] > hR && S)) {
        const side2 = next < f ? 1 : -1, xx = next < f ? b : a, len = 1.2 + r * 1.8, m = new THREE.Matrix4().makeRotationZ(-side2 * (.5 + r * .8)).setPosition(xx, y0 - .1, 0);
        M.box(side2 > 0 ? 0 : -len, side2 > 0 ? len : 0, -.12, .1, za + r * 1.5, za + r * 1.5 + 2.4 + R() * 1.6, col.slab, kin, .15, .15, m);
      }
    }
    if (broken && hR > 0 && hR < 9) for (let q = 0; q < 9; q++) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((R() - .5) * 1.1, R() * 6, (R() - .5) * 1.1)).setPosition(a + R() * (b - a), y(hR + 1) + R() * .5, za + .4 + R() * (zb - za - .8)), l = .3 + R() * .9; M.box(-l, l, -.1, .12, -l * .6, l * .6, col.concrete.clone().multiplyScalar(.55 + R() * .45), kin, .1, .1, m); }
    if (hF === 9 && !(broken && S && i === 29)) { const S1 = S ? SOOT_S : SOOT_N, so = st.soot ? lookup(S1, i, 9) * .7 : 0, z = S ? zS : zN; M.box(a, b, y(10), y(10) + 1.7, S ? z - .3 : z, S ? z : z + .3, col.concrete, cert(side, i), so); if (S ? side : 1) M.box(a, b, y(10) + 1.7, y(10) + 1.82, S ? z - .5 : z - .15, S ? z + .15 : z + .5, col.roof, cert(side, i)); }
    if (hR === 9) M.box(a, b, y(10) + 1.55, y(10) + 1.75, za, zb, col.roof, seen.roof || kin, broken && other < 9 ? .3 : 0);
  };
  for (let i = 0; i < 32; i++) half('S', i, x0 + i * W, x0 + (i + 1) * W, st.HS[i], st.FS[i], Stype(i));
  NX.forEach(([a, b], i) => half('N', i, a, b, st.HN[i], st.FN[i], Ntype(i)));
  NX.forEach(([a, b], i) => { if (i % 7 === 3 && st.HN[i] === 9) M.box(a - .3, b + .3, y(10) + 1.7, y(10) + 4.1, zN + 1.2, zN + 5, col.concrete, seen.roof || kin); });
  // end walls, panel by panel
  const gable = (parts, x, k, side) => {
    if (!parts) return; let from = 0;
    for (const [to, floors] of parts) {
      const cells = Math.max(1, Math.round((to - from) * D / 3.1)), dz = (to - from) * D / cells;
      for (let q = 0; q < cells; q++) { const a = zN + from * D + q * dz;
        for (let f = 0; f < floors; f++) { const y0 = f === 0 ? 0 : y(f + 1), y1 = Math.min(y(f + 2), BASE + floors * H), n = (q * 7 + f * 3 + Math.round(from * 10)) % 5;
          const patch = lost && (f + n) % 4 === 0 ? col.white : f < 4 ? col.cream : col.white; M.box(x - .17, x + .17, y0 + .02, y1 - .02, a + .02, a + dz - .02, patch.clone().multiplyScalar(.96 + n * .015), k, broken && f + 1 >= floors - .5 ? .25 : 0); } }
      from = to;
    }
  };
  gable(st.gw, x0, seen.W || 0); gable(st.ge, -x0, seen.E || 0);
  // rubble: heights follow the photos, the single pieces are illustrative
  M.skin = 0; const kr = st.id === 'april' ? 1 : 0;
  for (const [cx, cz, rx, rz, h] of st.rubble) {
    const rings = 5; for (let q = 0; q < rings; q++) { const s = 1 - q / rings, n = 14; for (let j = 0; j < n * s + 3; j++) { const a = R() * 6.28, d = Math.sqrt(R()) * s * .85, m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(R() * .7 - .35, R() * 3, R() * .7 - .35)).setPosition(cx + Math.cos(a) * d * rx, h * q / rings * .85, cz + Math.sin(a) * d * rz); const e = 1.6 + R() * 1.6; M.box(-e, e, -h / rings * .8, h / rings * .75, -e * .8, e * .8, col.dark.clone().lerp(col.concrete, R() * .5), kr, 0, 0, m); } }
    const count = Math.round(rx * rz * 3.2);
    for (let j = 0; j < count; j++) { const a = R() * 6.283, d = Math.sqrt(R()) * 1.12, x = cx + Math.cos(a) * d * rx, z = cz + Math.sin(a) * d * rz, yy = Math.max(.1, h * (1 - Math.pow(Math.min(1, d), 1.6)) + .1), big = R() < .22;
      const l = big ? 1.1 + R() * 1.5 : .2 + R() * .7, w = big ? .7 + R() : .15 + R() * .5, t = big ? .11 : .06 + R() * .2;
      const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((R() - .5) * 1.5, R() * 6.28, (R() - .5) * 1.5)).setPosition(x, yy, z);
      M.box(-l, l, -t, t, -w, w, (R() < .1 ? col.rooms[2] : R() < .3 ? col.white : col.concrete).clone().multiplyScalar(.65 + R() * .4), kr, 0, 0, m); }
  }
  return M.geometry();
}
