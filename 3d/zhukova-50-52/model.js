import * as THREE from 'three';
import { FACADES, BLOCKS, POLY, RUBBLE, SAND, ROADS, H, BASE, FL, TOP, ROOF, PH, PB, PTOP, PROOF } from './data.js?v=cc58fb9e';
import { slot } from './soot.js?v=cc58fb9e';
const C = h => new THREE.Color(h);
const col = { wall:C('#aca79f'), wall2:C('#b4afa7'), conc:C('#a09c94'), slab:C('#b5b1a8'), white:C('#e3e1dc'), beige:C('#d8cbb4'), grey:C('#b9bbbd'), blue:C('#9dabbd'), orange:C('#c98a6c'), salmon:C('#d9a78d'), dark:C('#1d1d1e'), dim:C('#34312e'), glass:C('#7d919c'), frame:C('#e4e2dc'), brown:C('#6a4038'), base:C('#c9c0a4'), base2:C('#c79a80'),
  cream:C('#d6c9a6'), ochre:C('#d3b273'), pale:C('#d2cfc6'), mint:C('#a5c4bb'), tan:C('#a98c6a'), teal:C('#4fa493'), stripe:C('#3f8fc0'), wood:C('#c79a5f'), red:C('#b3282d'), roof:C('#5a5c60'), steel:C('#7f8488'), bark:C('#5d5348'), twig:C('#6f655a'), bush:C('#6d7450'), green:C('#2e6b50') };
const ROOMS = ['#cfc9bd','#c7b99a','#d3cba6','#bfc6bd','#d8d3ca','#c4a98a','#b9c4c9','#cbb7a0'].map(C), VIVID = ['#d9cf62','#d8a76a','#dedad2','#c9d08a'].map(C);
export const CERT = [C('#c65a78'), C('#e0b04a'), C('#4d94ae'), C('#a4a6a3')];
export const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.s = []; this.i = []; }
  quad(pts, n, c, k, s) { const b = this.p.length / 3, q = CERT[k]; for (let j = 0; j < 4; j++) { this.p.push(...pts[j]); this.n.push(...n); this.c.push(c.r, c.g, c.b); this.k.push(q.r, q.g, q.b); this.s.push(...(s ? s[j] : [0, 0, -1])); } this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  box(ax, bx, ay, by, az, bz, c, k = 3, m) { // box in world axes, or placed by a matrix
    const F = [[[1,0,0],[[bx,ay,bz],[bx,ay,az],[bx,by,az],[bx,by,bz]]],[[-1,0,0],[[ax,ay,az],[ax,ay,bz],[ax,by,bz],[ax,by,az]]],[[0,1,0],[[ax,by,bz],[bx,by,bz],[bx,by,az],[ax,by,az]]],[[0,-1,0],[[ax,ay,az],[bx,ay,az],[bx,ay,bz],[ax,ay,bz]]],[[0,0,1],[[ax,ay,bz],[bx,ay,bz],[bx,by,bz],[ax,by,bz]]],[[0,0,-1],[[bx,ay,az],[ax,ay,az],[ax,by,az],[bx,by,az]]]];
    const v = new THREE.Vector3(); for (const [n, ps] of F) { if (!m) { this.quad(ps, n, c, k); continue; } v.set(...n).transformDirection(m); const nn = v.toArray(); this.quad(ps.map(a => v.set(...a).applyMatrix4(m).toArray()), nn, c, k); }
  }
  geometry() { const g = new THREE.BufferGeometry(), A = (a, s) => new THREE.Float32BufferAttribute(a, s); g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 3)); g.setAttribute('color', A(this.c, 3)); g.setAttribute('so', A(this.s, 3)); g.setIndex(this.i); g.userData = { real: g.getAttribute('color'), cert: A(this.k, 3) }; return g; }
}
const euler = (a, b, c, x, y, z) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a, b, c)).setPosition(x, y, z);

function facade(M, F, lost, R) {
  const [x0, z0] = F.p, len = Math.hypot(F.q[0] - x0, F.q[1] - z0), dx = (F.q[0] - x0) / len, dz = (F.q[1] - z0) / len, nx = -dz, nz = dx, panel = F.kind === 'p', k = lost ? F.c : 0;
  const h = panel ? PH : H, base = panel ? PB : BASE, top = panel ? PTOP : TOP, roof = panel ? PROOF : ROOF, sl = slot(F), fr = F.brown ? col.brown : col.frame;
  const W = (u, y, d) => [x0 + u * dx + d * nx, y, z0 + u * dz + d * nz], S = (u, y) => sl ? [u + sl[0], y, sl[1]] : [(u + x0 * .7 + 200) % 40, y, 0];
  const front = (u1, u2, y1, y2, d, c, kk = k) => { if (u2 - u1 > .005 && y2 - y1 > .005) M.quad([W(u1,y1,d),W(u2,y1,d),W(u2,y2,d),W(u1,y2,d)], [nx,0,nz], c, kk, [S(u1,y1),S(u2,y1),S(u2,y2),S(u1,y2)]); };
  const side = (u, y1, y2, d1, d2, c, dir, kk = k) => M.quad([W(u,y1,d1),W(u,y1,d2),W(u,y2,d2),W(u,y2,d1)], [dx*dir,0,dz*dir], c, kk, [S(u,y1),S(u,y1),S(u,y2),S(u,y2)]);
  const flat = (u1, u2, y, d1, d2, c, dir, kk = k) => M.quad([W(u1,y,d2),W(u2,y,d2),W(u2,y,d1),W(u1,y,d1)], [0,dir,0], c, kk, [S(u1,y),S(u2,y),S(u2,y),S(u1,y)]);
  const box = (u1, u2, y1, y2, d1, d2, c, kk = k) => { front(u1,u2,y1,y2,d2,c,kk); side(u1,y1,y2,d1,d2,c,-1,kk); side(u2,y1,y2,d1,d2,c,1,kk); flat(u1,u2,y2,d1,d2,c,1,kk); flat(u1,u2,y1,d1,d2,c,-1,kk); };
  const hot = (i, f) => { const s = F.soot?.[i]; if (!s || !lost) return 0; const m = s.split(' ').find(q => q.startsWith(f + ':')); return m ? m.split(':')[1] / 100 : 0; };
  const window_ = (a, b, y1, y2, d, f, i, n = 2, o = {}) => { // reveals, dark room, frame, glass
    const D = d - .22, c = o.c || col.wall; side(a, y1, y2, D, d, c, 1); side(b, y1, y2, D, d, c, -1); flat(a, b, y1, D, d, c, 1); flat(a, b, y2, D, d, c, -1);
    if (lost && F.boards?.[i]?.includes(f)) { front(a, b, y1, y2, D + .05, col.wood); return; }
    const burnt = hot(i, f) > .45, r = R(), g = !lost || (!burnt && r < (F.no === '56' || panel ? .5 : F.no === '62a' ? .5 : .24)); front(a, b, y1, y2, D - .9, burnt ? C('#0c0b0b') : r < .8 ? col.dark : col.dim, g ? k : k);
    side(a, y1, y2, D - .9, D, col.dim, 1); side(b, y1, y2, D - .9, D, col.dim, -1); flat(a, b, y1, D - .9, D, col.dim, 1); flat(a, b, y2, D - .9, D, col.dim, -1);
    if (burnt && r < .5) return; const t = .07, cc = burnt ? col.dim : fr; front(a, b, y1, y1 + t, D, cc); front(a, b, y2 - t, y2, D, cc); front(a, a + t, y1, y2, D, cc); front(b - t, b, y1, y2, D, cc);
    for (let q = 1; q < n; q++) { const m = a + (b - a) * q / n; front(m - .04, m + .04, y1, y2, D, cc); if (g || R() < .22) front(m - (b - a) / n, m, y1, y2, D - .03, col.glass.clone().multiplyScalar(.75 + R() * .4)); } if (g) front(b - (b - a) / n, b, y1, y2, D - .03, col.glass.clone().multiplyScalar(.75 + R() * .4));
    if (o.grid) for (let q = 1; q < 6; q++) { const m = a + (b - a) * q / 6; front(m - .025, m + .025, y1, y2, d + .02, col.dim); } };
  const tint = f => { if (F.no === '62a') return col.wall; if (F.band) return f === 9 ? col.mint : f === 3 ? col.tan : f === 2 ? col.pale : f < 2 ? col.ochre : col.cream; if (F.grey) return f < 2 ? col.ochre : col.pale; return panel ? (f > 6 ? col.cream : col.ochre) : col.wall; };
  const total = F.bays.reduce((a, b) => a + b[1], 0); let u = 0; const B = F.bays.map(([t, w]) => { const a = u; u += w * len / total; return [t, a, u]; });
  const isOpen = (i, f) => lost && F.open?.[i]?.includes(f);

  B.forEach(([t, a, b], i) => {
    const w = b - a, mid = (a + b) / 2;
    front(a, b, 0, base, .06, panel ? (F.grey || F.band ? col.ochre : col.base2) : F.no === '62a' ? col.base2 : col.base); flat(a, b, base, 0, .06, col.conc, 1); // plinth
    if (t === 's') { for (let f = 1; f <= FL; f++) { const y0 = base + (f - 1) * h, gone = lost && f > 1; if (gone && f < 9 && R() < .5) { flat(a, b, y0, -4, 0, col.slab, 1); front(a, b, y0, y0 + h, -4, ROOMS[f % 8]); } else front(a, b, y0, y0 + h, -.6, f % 2 ? col.stripe : col.white); } front(a, b, top, roof, 0, col.pale); side(b, base, roof, -5, 0, col.pale, -1); return; }
    for (let f = 1; f <= FL; f++) {
      const y0 = base + (f - 1) * h, y1 = y0 + h, c = tint(f).clone().multiplyScalar(panel ? .96 + R() * .06 : .985 + R() * .02), last = i === B.length - 1;
      if (isOpen(i, f)) { // open room: floor, ceiling, side walls and back wall, with the concrete frame in front
        const D = 4.4, burnt = hot(i, f), rc0 = (t === 'LL' && F.wreck ? VIVID : ROOMS)[Math.floor(R() * (t === 'LL' && F.wreck ? 4 : 8))], rc = rc0.clone().multiplyScalar(.6), up = isOpen(i, f + 1), dn = isOpen(i, f - 1);
        flat(a, b, y0 + .02, -D, 0, col.slab.clone().multiplyScalar(.6), 1); flat(a, b, y1 - .26, -D, 0, col.slab.clone().multiplyScalar(.55), -1); front(a, b, y0, y1, -D, rc);
        const door = a + w * (.2 + R() * .45); front(door, door + .9, y0, y0 + 2.05, -D + .03, col.dark);
        if (i) side(a + .02, y0, y1, -D, isOpen(i - 1, f) ? -.6 : 0, rc, 1); if (!last) side(b - .02, y0, y1, -D, isOpen(i + 1, f) ? -.6 : 0, rc, -1);
        if (t === 'LL') box(mid - .09, mid + .09, y0, y1 - .2, -3.4, -.3, rc);
        box(a, b, y1 - .3, y1, -.45, -.02, col.conc); if (!dn) box(a, b, y0 - .06, y0 + .1, -.45, -.03, col.conc); if (R() < .45 && f > 1) box(a + .1, a + w * (.3 + R() * .5), y0, y0 + .25 + R() * .4, -.4, -.12, col.wall2);
        if (i === 0 || i === B.length - 1 || w > 3.9 || i % 2) { box(a, a + .42, y0, y1, -.5, -.03, col.conc); } if (last) box(b - .42, b, y0, y1, -.5, -.03, col.conc); else if (!isOpen(i + 1, f)) { box(b - .35, b, y0, y1, -.4, -.02, col.conc); }
        const heap = 2 + Math.floor(R() * 4); for (let q = 0; q < heap; q++) { const uu = a + .5 + R() * (w - 1), l = .2 + R() * .55, dd = -.6 - R() * 2.5, hh = .12 + R() * .55; box(uu - l, uu + l, y0, y0 + hh, dd - l * .6, dd + l * .6, (burnt > .5 ? col.dim : R() < .4 ? col.wood : R() < .5 ? col.white : ROOMS[Math.floor(R() * 8)]).clone().multiplyScalar(.6 + R() * .4)); }
        for (let q = 0; q < 2; q++) if (R() < .5) { const uu = a + .4 + R() * (w - .8); box(uu, uu + .03, y1 - .5 - R() * 1.6, y1, -.3, -.27, col.dim); }
        continue;
      }
      const half = lost && F.half?.[i]?.includes(f);
      let o; if (t === 'w' || t === 'W') { const ww = t === 'W' ? 2.15 : panel ? 1.35 : 1.5; o = [mid - ww / 2, mid + ww / 2, y0 + .9, y0 + 2.5]; }
      else if (t === 'st') o = [mid - .85, mid + .85, y0 + 1.5, y0 + 2.75]; else if (t === 'h') o = [mid - 1, mid + 1, y0 + 1.75, y0 + 2.35]; else if (t === 'l') o = [a + .5, b - .5, y0 + 1, y0 + 2.55]; else o = null;
      if (half && o) { front(a, b, o[3], y1, 0, c); front(a, o[0], y0 + 1.3 + R() * .5, o[3], 0, c); front(o[1], b, y0 + 1 + R() * .6, o[3], 0, c); front(a, b, y0, y1, -4, ROOMS[f % 8]); flat(a, b, y0 + .02, -4, 0, col.slab, 1); side(a, y0, y1, -4, 0, ROOMS[2], 1); box(a, b, y0 - .3, y0, -.4, -.02, col.conc); continue; }
      if (t === 'p') { front(a, b, y0, y1, 0, c); continue; }
      if (t === 'w' || t === 'W' || t === 'st' || t === 'h' || (t === 'l' && f === 1)) { if (t === 'l') o = [mid - 1.1, mid + 1.1, y0 + .8, y0 + 2.5];
        const entry = F.porch && f === 1 && t === 'st'; if (entry) o = [mid - 1, mid + 1, y0 + 1.95, y0 + 2.8];
        front(a, b, y0, o[2], 0, c); front(a, b, o[3], y1, 0, c); front(a, o[0], o[2], o[3], 0, c); front(o[1], b, o[2], o[3], 0, c); window_(...o, 0, f, i, t === 'W' ? 3 : t === 'h' ? 3 : 2, { c, grid: f === 1 && !panel && t !== 'st' && (i + F.id.length) % 3 !== 0 });
        if (lost && !panel && t !== 'st' && R() < .2) box(o[0] - .75, o[0] - .1, o[2] - .1, o[2] + .4, 0, .28, col.white); continue; }
      if (t === 'l' || t === 'LL') { // loggias: a white parapet with the opening above it
        const pc = F.no === '52' ? (R() < .55 ? c.clone().multiplyScalar(1.06) : col.grey) : F.no === '50' && f < 5 ? [col.beige, col.blue, col.grey, col.white][Math.floor(R() * 4)] : R() < .12 ? col.beige : col.white, d = t === 'LL' ? .1 : .03, parts = t === 'LL' ? [[a + .12, mid - .06], [mid + .06, b - .12]] : [[a + .45, b - .45]];
        front(a, parts[0][0], y0, y1, 0, c); front(parts.at(-1)[1], b, y0, y1, 0, c); front(parts[0][0], parts.at(-1)[1], y1 - .3, y1, 0, c); if (parts[1]) box(mid - .06, mid + .06, y0, y1, -1.3, 0, c);
        for (const [p, q] of parts) { box(p, q, y0, y0 + 1.05, -.1, d, pc); const gl = R() < (lost ? hot(i, f) > .4 ? 0 : .55 : .75), D = -1.35, rc = hot(i, f) > .5 ? col.dark : tint(f).clone().multiplyScalar(.7); front(p, q, y0, y1, D, rc); flat(p, q, y0 + .02, D, 0, col.slab, 1); flat(p, q, y1 - .3, D, 0, col.slab.clone().multiplyScalar(.7), -1); side(p, y0, y1, D, 0, rc, 1); side(q, y0, y1, D, 0, rc, -1); front(p + .5, p + 1.3, y0 + .1, y0 + 2.2, D + .03, col.dark); front(p + 1.45, q - .3, y0 + .95, y0 + 2.2, D + .03, col.dark);
          if (gl) { const n = 4; for (let j = 0; j <= n; j++) { const m = p + (q - p) * j / n; front(m - .035, m + .035, y0 + 1.05, y1 - .3, -.05, fr); if (j < n && R() < (lost ? .42 : 1)) front(m, m + (q - p) / n, y0 + 1.05, y1 - .3, -.08, col.glass.clone().multiplyScalar(.75 + R() * .4)); } front(p, q, y1 - .37, y1 - .3, -.05, fr); } }
        continue; }
      if (t === 'o') { // orange loggia standing out from the end wall
        const o1 = a + .25, o2 = b - .25, D = 1.05, burnt = hot(i, f) > .6, orange = F.orange?.includes(f) ?? true, pc = burnt ? col.dim : orange ? col.salmon : col.grey, sc = orange ? col.orange : col.grey, bc = c.clone().multiplyScalar(.75);
        front(a, o1, y0, y1, 0, c); front(o2, b, y0, y1, 0, c); front(o1, o2, y0, y1, -.5, burnt ? C('#4a423c') : bc); front(o1 + .5, o1 + 1.7, y0 + .9, y0 + 2.3, -.46, col.dark); front(mid + .4, mid + 1.3, y0 + .1, y0 + 2.2, -.46, col.dark);
        box(o1 - .1, o1 + .12, y0, y1, -.5, D, sc); box(o2 - .1, o2 + .08, y0, y1, -.5, D, orange ? col.salmon : col.grey); box(o1, o2, y0 - .13, y0 + .05, -.5, D, col.slab); if (f === FL) box(o1 - .1, o2 + .08, y1 - .1, y1 + .15, -.5, D, sc);
        if (!burnt || R() < .3) box(o1 + .1, o2 - .1, y0 + .05, y0 + 1.05, D - .1, D, pc); if (!orange && !burnt) for (let j = 0; j <= 6; j++) { const m = o1 + (o2 - o1) * j / 6; front(m - .04, m + .04, y0 + 1.05, y1 - .1, D - .04, fr); if (j < 6 && R() < .6) front(m, m + (o2 - o1) / 6, y0 + 1.05, y1 - .1, D - .07, col.glass); }
        continue; }
      if (t === 'B' || t === 'b') { // balconies of the panel buildings
        const D = 1.1, o1 = a + .15, o2 = b - .15, burnt = hot(i, f) > .5, pc = burnt ? col.dim : R() < .75 ? col.salmon : col.white, yy = f === 1; front(a, b, y0, y0 + .9, 0, c); front(a, b, y0 + 2.4, y1, 0, c); front(a, a + .6, y0 + .9, y0 + 2.4, 0, c); front(b - .6, b, y0 + .9, y0 + 2.4, 0, c); window_(a + .6, b - .6, y0 + .9, y0 + 2.4, 0, f, i, 3, { c });
        if (yy) continue; box(o1, o2, y0 - .1, y0 + .06, 0, D, col.slab); box(o1, o2, y0 + .06, y0 + 1.05, D - .08, D, pc); box(o1, o1 + .06, y0 + .06, y0 + 1.05, 0, D, pc); box(o2 - .06, o2, y0 + .06, y0 + 1.05, 0, D, pc);
        if (R() < .7 && !burnt) { for (let j = 0; j <= 4; j++) { const m = o1 + (o2 - o1) * j / 4; front(m - .035, m + .035, y0 + 1.05, y1 - .14, D - .03, col.frame); if (j < 4 && R() < (lost ? .55 : 1)) front(m, m + (o2 - o1) / 4, y0 + 1.05, y1 - .14, D - .06, col.glass.clone().multiplyScalar(.8 + R() * .3)); } box(o1, o2, y1 - .16, y1 - .1, 0, D, col.slab); } }
    }
    front(a, b, top, roof, 0, tint(9)); if (!panel && t !== 'p') front(mid - .16, mid + .16, top + .75, top + 1, .01, col.dim); if (panel) for (let q = 0; q < w; q += .55) front(a + q, a + q + .16, top + .35, top + .75, .01, col.dim);
    if (F.porch && t === 'st') { const pc = F.porch === 'white' ? col.white : col.salmon, p1 = a - .7, p2 = b + 1.3; box(p1, p2, 2.75, 3.25, 0, 2.7, pc); box(p1, p1 + .35, 0, 2.75, 0, 2.7, pc); box(p2 - .35, p2, 0, 2.75, 0, 2.7, pc); box(mid + .5, mid + .8, 0, 2.75, .1, 2.6, pc); front(mid - 1, mid + .2, 0, 2.15, .07, col.dark); }
    if (F.red && t === 'LL') { box(mid - .4, b + .4, .4, 3.7, 0, 2.6, col.red); front(mid + .2, b - .2, .5, 2.6, 2.63, col.glass); }
    if (panel && t === 'h' && !F.band) { box(a - .5, b + .5, 2.3, 2.55, 0, 1.9, col.teal); box(a - .5, a - .3, 0, 2.3, 0, 1.9, col.teal); front(mid - .8, mid + .8, 0, 2.1, .08, col.dark); front(a - .4, b + .4, 0, 2.3, .07, col.teal); }
  });
  if (!panel) box(0, len, base + h - .06, base + h + .06, 0, .05, col.wall2); // ledge above the first floor
  box(-.1, len + .1, roof - .02, roof + .12, -.4, .16, col.roof);
  if (!panel && F.bays.length > 6) { const s = B.find(q => q[0] === 'st'); if (s) box(s[1] - .2, s[2] + .6, roof, roof + 1.7, -5.5, -.05, col.wall2); }
}

function tree(M, x, z, s, R, bush) {
  const limb = (p, dir, l, w, d) => { const q = new THREE.Vector3(...p).addScaledVector(dir, l), m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).setPosition(...p); M.box(-w, w, 0, l, -w, w, d ? col.twig : col.bark, 3, m); if (d < 3) { const n = bush ? 3 : d ? 4 : 6; for (let j = 0; j < n; j++) { const t = d || bush ? .45 + R() * .55 : .35 + j / n * .65, a = R() * 6.28 + j * 2, tilt = bush ? .5 : .55 + R() * .35, nd = dir.clone().multiplyScalar(1 - tilt * .45).add(new THREE.Vector3(Math.cos(a) * tilt, .18, Math.sin(a) * tilt)).normalize(); limb(new THREE.Vector3(...p).addScaledVector(dir, l * t).toArray(), nd, l * (.48 + R() * .2), Math.max(.011, w * .42), d + 1); } } };
  if (bush) for (let j = 0; j < 5; j++) limb([x + R() - .5, 0, z + R() - .5], new THREE.Vector3(R() - .5, 1, R() - .5).normalize(), s * .5, .025, 1); else limb([x, 0, z], new THREE.Vector3((R() - .5) * .16, 1, (R() - .5) * .16).normalize(), s * .5, s * .015, 0);
}

export function build(st) {
  const M = new Mesher(), R = rand(52), lost = !!st.lost;
  for (const F of FACADES) facade(M, F, lost, R);
  // dark cores keep you from looking through, except where the photos show the sky through the corner
  for (const [x1, x2, z1, z2, kind, no] of BLOCKS) { const p = kind === 'p', r = p ? PROOF : ROOF, i = p ? 2.2 : 4.6, s = i; M.box(x1 + i, x2 - i, 0, r - .3, z1 + s, z2 - s, col.dim, 0); M.box(x1 + .05, x2 - .05, r - .25, r - .05, z1 + .05, z2 - .05, col.roof, 1); }
  for (const pts of POLY) { const ring = pts.map(([x, z]) => [x, PROOF - .05, z]); M.quad(ring, [0,1,0], col.roof, 1); const c = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), l = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); M.box(-l / 2 + 2, l / 2 - 2, 0, PROOF - .3, -3.5, 3.5, col.dim, 0, euler(0, -Math.PI / 4, 0, c[0], 0, c[1])); }
  // the link between building 3 and building 2
  M.box(-37.4, -29, 3, PROOF - .5, -121, -109.6, col.ochre, 1);
  if (!lost) M.box(-3, 3, 0, PROOF, -6, 6, col.ochre, 0, euler(0, -Math.PI / 4, 0, -51.6, 0, -137.7));
  // yard furniture, as in the videos of 2 and 3 April. The exact spots are estimated.
  const bar = (x1, y1, z1, x2, y2, z2, w, c) => { const a = new THREE.Vector3(x1, y1, z1), d = new THREE.Vector3(x2, y2, z2).sub(a), l = d.length(); M.box(-w, w, 0, l, -w, w, c, 1, new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).setPosition(a)); };
  const [sx1, sx2, sz1, sz2] = SAND; for (const [a, b, c, d] of [[sx1, sx2, sz1 - .2, sz1], [sx1, sx2, sz2, sz2 + .2], [sx1 - .2, sx1, sz1, sz2], [sx2, sx2 + .2, sz1, sz2]]) M.box(a, b, 0, .22, c, d, col.slab, 2);
  const tower = (x, z) => { for (const a of [-.7, .7]) for (const b of [-.7, .7]) bar(x + a, 0, z + b, x + a, 2.9, z + b, .06, C('#d9b34a')); M.box(x - .75, x + .75, 1.2, 1.3, z - .75, z + .75, C('#c0392f'), 1); M.box(x - .72, x + .72, 1.3, 2, z - .74, z - .66, C('#c0392f'), 1); for (const s of [-1, 1]) M.box(-1.05, 1.05, -.04, .04, -.68, .68, C('#3b6fb0'), 1, euler(s * .72, 0, 0, x, 3.25, z + s * .5)); };
  tower(14.4, -8.5); tower(14.6, -5.2); M.box(-.35, .35, -.05, .05, -1.7, 1.7, C('#2f9a5b'), 1, euler(0, Math.PI / 2, 0, 12.2, .75, -8.5).multiply(euler(.38, 0, 0, 0, 0, 0))); bar(14.4, 1.3, -7.7, 14.6, 1.3, -6, .35, C('#c98d4f')); M.box(-.4, .4, -.05, .05, -1.7, 1.7, C('#c0392f'), 1, euler(.4, 0, 0, 14.6, .75, -3.2));
  for (const z of [-15.5, -19]) { for (const s of [-1.4, 1.4]) { bar(14.0, 0, z + s, 14.6, 2.3, z + s, .05, C('#34468f')); bar(15.2, 0, z + s, 14.6, 2.3, z + s, .05, C('#34468f')); } bar(14.6, 2.3, z - 1.4, 14.6, 2.3, z + 1.4, .05, C('#34468f')); M.box(14.3, 14.8, .5, .58, z - .8, z + .8, C('#b23a3a'), 1); M.box(14.8, 14.86, .6, 1.1, z - .8, z + .8, C('#b23a3a'), 1); for (const s of [-.8, .8]) bar(14.6, .55, z + s, 14.6, 2.3, z + s, .015, col.steel); }
  for (let q = 0; q < 6; q++) { const x = -1 + q * 2.8, z = -29 + (q % 2) * 2.4; bar(x, 0, z, x, 1.7, z, .08, C('#e0662c')); bar(x - .5, 1.2, z, x + .5, 1.2, z, .05, C('#e0662c')); M.box(x - .25, x + .25, .45, .52, z + .3, z + .8, C('#d9a33a'), 1); } for (let q = 0; q < 5; q++) bar(1 + q * 1.6, 0, -33, 1 + q * 1.6, 2.4, -33, .045, C('#33447a')); bar(1, 2.4, -33, 7.4, 2.4, -33, .035, C('#33447a'));
  for (const [x, z] of [[-3, -6], [-3, -20], [15, -5]]) { M.box(x - .25, x + .25, .42, .48, z - .8, z + .8, C('#2f9a7b'), 1); M.box(x - .3, x - .24, .55, .9, z - .8, z + .8, C('#2f9a7b'), 1); M.box(x - .05, x + .05, 0, .42, z - .7, z + .7, col.steel, 1); }
  M.box(29.2, 30.6, .25, 1.35, -14.4, -12, col.green, 1); M.box(29.1, 30.7, 1.35, 1.5, -14.5, -11.9, C('#3d8064'), 1); for (let q = 0; q < 6; q++) { const z = -26 + q * 3.4; bar(28, 0, z, 28, .5, z, .05, C('#d8a93a')); bar(28, 0, z + 1.6, 28, .5, z + 1.6, .05, C('#d8a93a')); bar(28, .5, z, 28, .5, z + 1.6, .05, C('#c65f45')); }
  const car = (x, z, a, c) => { const m = euler(0, a, 0, x, 0, z); M.box(-.8, .8, .35, .85, -2, 2, c, 1, m); M.box(-.7, .7, .85, 1.38, -1, 1.1, col.dark, 1, m); M.box(-.68, .68, 1.38, 1.44, -.8, .9, c, 1, m); for (const s of [-1.25, 1.25]) M.box(-.84, .84, .02, .6, s - .3, s + .3, C('#17181a'), 1, m); }; car(29, 6, .25, C('#2b2a33')); car(-9.5, 34, .1, C('#33393c')); if (!lost) { car(22.4, -10, 0, C('#8a9298')); car(-3, 30, 0, C('#7a2d2d')); }
  M.box(9.5, 16, .1, 2.9, -71, -68, C('#e9e8e4'), 1); M.box(13.8, 26.3, 0, 3, 29.1, 34.2, col.pale, 0); M.box(13.5, 26.6, 3, 3.2, 28.8, 34.5, col.roof, 0);
  M.box(-75, -65, 0, 5, -1, 60, C('#a9a59b'), 0); M.box(-54.8, -46.2, 0, 4, 41.6, 56, C('#a4826c'), 0); M.box(-140, -127.4, 0, PROOF, -128, -38, col.pale, 0); M.box(-131, -84.5, 0, 5, -4, 4, C('#a9a59b'), 0);
  // trees and bushes
  for (const [x, z, s] of [[-7.8,-32,7],[-7.6,-24,6.5],[-7.5,-14,6],[19.6,-33,6.5],[19.8,-22,6],[20,-12,5],[9,-39,7],[2,-39,6],[15,20,6],[10,44,7],[22,46,6.5],[30,-44.5,0],[32,-9,5],[33.5,6,5.5],[37,24,5.5],[22,-56,7],[19.5,-62,6.5],[21,-76,7],[5,-76,7],[5,-88,8],[-10,-70,7],[-12,-84,8],[-15,-98,8],[-52,-31,8],[-62,-31,8],[-74,-31,8],[-46,-22,8],[-49,-6,8],[-47,14,8],[62,-46,7],[72,-20,7],[56,-62,7],[54,-84,7],[55,-104,7],[44,-124,7],[14,-150,8],[-8,-182,10],[-18,-190,11],[-28,-198,11]]) if (s) tree(M, x, z, s, R);
  for (const [x, z] of [[-8.6,24.5],[-8.9,28],[3.6,28],[3.8,37],[3.7,52],[32.5,-28],[33,-3],[41,10],[46,22],[23.6,-78],[23.8,-70],[-20,-72],[-20,-90],[12,-40.5],[17,2],[7,3]]) tree(M, x, z, 3.2, R, 1);
  if (lost) {
    for (const [cx, cz, rx, rz, h] of RUBBLE) { const n = Math.round(rx * rz * 7 + 14); for (let j = 0; j < n; j++) { const a = R() * 6.283, d = Math.sqrt(R()) * 1.1, big = R() < .16, l = big ? .7 + R() * 1.2 : .12 + R() * .42, w = big ? .5 + R() * .6 : .1 + R() * .3, t = .05 + R() * .1, y = Math.max(.06, h * (1 - Math.pow(Math.min(1, d), 1.5))); M.box(-l, l, -t, t, -w, w, (R() < .06 ? col.beige : R() < .06 ? col.wood : R() < .4 ? col.white : col.conc).clone().multiplyScalar(.62 + R() * .4), 1, euler((R() - .5) * 1.1, R() * 6.28, (R() - .5) * 1.1, cx + Math.cos(a) * d * rx, y, cz + Math.sin(a) * d * rz)); }
      for (let q = 0; q < h * 5; q++) { const s = 1 - q / (h * 5), m = euler(R() * .5, R() * 3, R() * .5, cx + (R() - .5) * rx * s, h * (1 - s) * .8, cz + (R() - .5) * rz * s); M.box(-rx * s * .5, rx * s * .5, -.6, .25, -rz * s * .45, rz * s * .45, col.conc.clone().multiplyScalar(.5), 1, m); } }
    M.box(-.9, .9, -2.7, 2.7, -.09, .09, col.white, 1, euler(0, Math.PI / 2, -.5, -8.6, 3.6, 7.6)); // the long panel that leans against number 52
    if (!0) for (const [k, dx, dy] of [[0, 0, 0], [1, 1.5, 1.4]]) M.box(-2.6, 2.6, -.12, .12, -1.6, 1.6, k ? col.stripe : col.white, 1, euler(.5, .8, -.85 + k * .3, -44 + dx, 3.6 + dy, -146 + dx));
    for (let j = 0; j < 2600; j++) { const t = R(), x = t < .45 ? 22 + R() * 26 : t < .7 ? -12 + R() * 30 : -40 + R() * 80, z = t < .45 ? -60 + R() * 28 : t < .7 ? -16 + R() * 40 : -160 + R() * 180; if (BLOCKS.some(b => x > b[0] - .3 && x < b[1] + .3 && z > b[2] - .3 && z < b[3] + .3)) continue; const l = .05 + R() * R() * .5, w = .03 + R() * .1; M.box(-l, l, -.025, .035, -w, w, (R() < .55 ? col.white : R() < .3 ? col.wood : col.conc).clone().multiplyScalar(.6 + R() * .4), 1, euler((R() - .5) * .3, R() * 6.28, (R() - .5) * .3, x, .1, z)); }
  }
  return M.geometry();
}
// Ground plan: grass, roads and the sandy playground, each a little above the last
export function groundMesh() {
  const M = new Mesher(), road = C('#77777a'), pave = C('#8b8a86'), lift = (pts, w, y, c) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / l, ez = (b[1] - a[1]) / l, px = -ez * w / 2, pz = ex * w / 2, e = w * .25; M.quad([[a[0] - ex * e + px, y, a[1] - ez * e + pz], [b[0] + ex * e + px, y, b[1] + ez * e + pz], [b[0] + ex * e - px, y, b[1] + ez * e - pz], [a[0] - ex * e - px, y, a[1] - ez * e - pz]], [0,1,0], c, 3); } };
  ROADS.forEach(([p, w], i) => { lift(p, w + .35, .02 + i * .002, col.slab); lift(p, w, .05 + i * .002, road); });
  for (const [x1, x2, z1, z2] of [[-31.6,-12.2,-14.6,21.6],[-17.5,1,21.6,58],[36,54.7,-36.6,0],[50,69,0,37],[63.5,82.8,37,73.7],[12.2,31.4,-132,-96],[26,45,-96,-60.4],[-37.2,-23,-109.6,-64],[-91.4,-45,-50.7,-37.3]]) M.quad([[x1-1.7,.03,z2+1.7],[x2+1.7,.03,z2+1.7],[x2+1.7,.03,z1-1.7],[x1-1.7,.03,z1-1.7]], [0,1,0], pave, 3);
  const [a, b, c, d] = SAND; M.quad([[a,.08,d],[b,.08,d],[b,.08,c],[a,.08,c]], [0,1,0], C('#b39c80'), 3); return M.geometry();
}
