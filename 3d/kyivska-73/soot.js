// Smoke and burn marks, read from the photos bay by bay: 'floor:strength in percent'. Painted onto one texture that the walls sample by position.
import * as THREE from 'three';
const parse = o => { const r = {}; for (const k in o) r[k] = Object.fromEntries(o[k].split(' ').map(p => { const [f, s] = p.split(':'); return [f, s / 100]; })); return r; };
// South side, west block (bays 0-7) and east block (8-15), posts 7097, 9251 and 10109. Floor 11 is the wall above the top floor.
const S = parse({ 0:'1:35 2:75 3:90 4:92 5:95 6:97 7:92 8:95 9:92 10:70 11:15', 1:'1:35 2:75 3:92 4:95 5:97 6:97 7:95 8:97 9:95 10:80 11:20',
  2:'2:60 3:90 4:85 5:88 6:92 7:88 8:92 9:85 10:88 11:65', 3:'2:12 3:20 4:92 5:97 6:97 7:95 8:90 9:97 10:97 11:85', 4:'9:12 10:22 11:12',
  6:'2:40 3:88 4:55 5:25 6:30 7:12', 7:'2:60 3:92 4:50 5:20 6:15', 8:'1:80 2:78 3:95 4:30 5:18 6:55', 9:'1:80 2:78 3:95 4:30 5:18 6:60', 10:'1:55 2:45', 13:'1:35 2:55', 14:'1:45 2:75' });
const S0 = Object.fromEntries(Object.entries(S).filter(([b]) => b < 8));
// North side of the west block (posts 5919, 7097, 9969)
const N = parse({ 0:'4:25 5:90 6:97 7:60 8:25 9:15', 3:'4:45 5:70 6:75 7:45 9:50 10:55', 4:'7:15 9:35 10:35', 5:'2:20 6:15 7:35', 6:'2:80 3:92 4:88 5:45 6:35 9:40', 7:'2:45 3:60 4:35' });
// Rooms that lie open: the gap on the north side (bays 1 and 2) and what is left of the east block (8 and 9)
const I = parse({ 1:'2:60 3:85 4:88 5:95 6:97 7:85 8:40 9:45 10:92', 2:'2:55 3:80 4:75 5:92 6:95 7:80 8:25 9:50 10:95', 8:'1:60 2:65 3:92 4:25 6:55', 9:'1:60 2:65 3:92 4:25 6:55' });
export const marks = st => st.id === 'before' ? null : st.id === 'july' ? { key: 'july', S: S0, N, I, ends: 1 } : { key: 'late', S, N, I, ends: 1 };

const PX = 22, WM = 53, HM = 34, W = PX * WM, ROW = PX * HM, H = 2.8;
const cache = {}, blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
function noiseField(rand) { // smooth noise, 0..1, looked up by position
  const n = 128, a = Float32Array.from({ length: n * n }, rand(11)), at = (x, y) => a[(y & 127) * n + (x & 127)];
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  return (x, y) => one(x, y) * .55 + one(x * 2.1 + 17, y * 2.1 + 5) * .28 + one(x * 4.3 + 41, y * 4.3 + 23) * .17;
}
let dirt; // the same on every stage, so it is made once, at a quarter of the size and then smoothed up
function dirtLayer(N2) {
  const q = 4, w = Math.ceil(W / q) + 1, h = Math.ceil(ROW / q) + 1, a = new Float32Array(w * h), out = new Float32Array(W * ROW * 4);
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i * q / PX, y = j * q / PX; a[j * w + i] = clamp(N2(x * 2.6 + row * 31, y * .28) * N2(x * .3, y * .3 + row * 9) * .62 - .1) * (row === 2 ? 1.3 : 1); }
    for (let j = 0; j < ROW; j++) { const J = j >> 2, v = (j & 3) / q; for (let i = 0; i < W; i++) { const k = J * w + (i >> 2), u = (i & 3) / q; out[(row * ROW + j) * W + i] = (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + w] * (1 - u) + a[k + w + 1] * u) * v; } }
  }
  return out;
}
export function sootTexture(st, southBays, northBays, rand) {
  const m = marks(st); if (!m) return blank; if (cache[m.key]) return cache[m.key];
  const out = new Float32Array(W * ROW * 4), N2 = noiseField(rand), over = (i, v) => { if (v > .004) out[i] = 1 - (1 - out[i]) * (1 - Math.min(.99, v)); };
  // general dirt and faint streaks on every wall
  out.set(dirt ||= dirtLayer(N2));
  const wall = (row, data, bays, kind) => { for (const b in data) for (const key in data[b]) {
    const f = +key, s = data[b][f], [a, e] = bays[b], w = e - a, mx = (a + e) / 2, y0 = 2 + (f - 1) * H, type = kind(+b), wide = type !== 'w', up = data[b][f + 1] || 0;
    const sideL = data[b - 1]?.[f] || 0, sideR = data[+b + 1]?.[f] || 0, x0 = mx - w / 2 - 2, x1 = mx + w / 2 + 2, reach = (wide ? 1.6 : 1.5) + s * s * 2.6;
    for (let j = Math.max(0, Math.floor((y0 - 1.3) * PX)); j < Math.min(ROW, (y0 + 2.3 + reach) * PX); j++) for (let i = Math.max(0, Math.floor((x0 + 2) * PX)); i < Math.min(W, (x1 + 2) * PX); i++) {
      const x = i / PX - 2, y = j / PX, r = y - y0, idx = (row * ROW + j) * W + i, n = N2(x * 1.5 + row * 50, y * .55), fine = N2(x * 5 + 9, y * 1.1 + row * 7), warp = (n - .5) * .9;
      if (f === 11) { over(idx, s * ease(1.9, .2, r + warp) * ease(-.25, .1, r) * ease(w / 2 + .9, w / 2 - .5, Math.abs(x - mx)) * (.45 + fine * .7)); continue; }
      const d = Math.abs(x - mx - warp * .25);
      if (wide) { // balcony, loggia or open room: the recess is black, the parapet only stained
        const gl = sideL > .3 ? .02 : .45, gr = sideR > .3 ? .02 : .45, inX = ease(-gl, gl * .4 + .02, x - a) * ease(-gr, gr * .4 + .02, e - x);
        if (r >= 0 && r < H) { const parapet = r < 1.06 && type === 'B'; const v = type === 'room' ? s * ease(.18, .62, s * .62 + (n - .5) * .9 + (fine - .5) * .5 + r * .06) : parapet ? s * clamp(.1 + s * .26 + (n - .5) * 1.5 + (fine - .5) * .4) : s * (.9 + fine * .15); over(idx, v * inX); }
        else if (r >= H) { const t = (r - H) / (reach * .8); over(idx, s * (up > .4 ? .55 : .8) * clamp(1 - t) * ease(.25, .7, n * .8 + .35 - t * .35) * ease(w / 2 + .5, w / 2 - .45, d + t * .5)); }
        over(idx, s * .22 * ease(w / 2 + 1.7, w / 2 - .2, d) * ease(-.6, .8, r) * ease(H + reach, H * .6, r) * (.4 + n));
      } else {
        const half = w * .25; // the opening itself
        if (r > .8 && r < 2.35) over(idx, s * ease(half + .16, half - .02, d));
        // smoke tongue: starts at the opening's full width, then narrows unless the floor above burned too
        if (r > .9) { const t = clamp((r - 1.7) / reach), wide2 = up > .5 ? .36 + .08 * Math.sin(t * 3) : .42 * (1 - t * t * .75), soft = .12 + t * .55; over(idx, s * (up > .5 ? 1 - t * .35 : Math.pow(1 - t, .7)) * ease(w * wide2 + soft + .12, w * wide2 - soft * .8 - .1, d + (fine - .5) * (.3 + .35 * t) + (n - .5) * .8) * (.82 + fine * .3) * ease(.9, 1.5, r)); }
        if (r <= .9) over(idx, s * .55 * ease(-.7 - n * .5, .8, r) * ease(half + .1, half - .35, d) * ease(.35, .65, fine)); // run-off below the sill
        over(idx, s * s * .38 * ease(w * .95, w * .2, d) * ease(-.2, 1.6, r) * ease(1.8 + reach, 1.6, r) * (.35 + n)); // grey haze around it
      }
    } } };
  wall(0, m.S, southBays, b => 'BBBwwwBBBBBwwwwB'[b]); wall(1, m.N, northBays, b => b === 6 ? 'B' : 'w'); wall(2, m.I, northBays, () => 'room');
  if (m.ends) for (let j = 0; j < ROW; j++) for (let i = 0; i < W; i++) { // end walls: west at 0..13 m, east at 40..53 m, from the north corner
    const x = i / PX - 2, y = j / PX, n = N2(x * 1.3, y * .7), k = (3 * ROW + j) * W + i;
    if (x < 14) over(k, .9 * ease(3.2, .2, x + (n - .5) * 2.4 + Math.abs(y - 17) * .12) * ease(12.5, 14.5, y + (n - .5) * 2) * ease(22.5, 18.5, y)); // west end wall, from the north corner
    else if (x > 19 && x < 34) { over(k, .6 * ease(7, 9, y + (n - .5) * 2) * ease(15, 11.5, y)); over(k, .4 * n * ease(17, 24, y)); } // wall between the two blocks
  }
  const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out[i] * 255;
  const t = new THREE.DataTexture(bytes, W, ROW * 4, THREE.RedFormat); t.unpackAlignment = 1; t.anisotropy = 4; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return cache[m.key] = t;
}
// The standing parts (skin = 1) take their soot from the texture; rubble keeps its own colour
export function sootMaterial() {
  const u = { soot: { value: blank }, on: { value: 1 } }, mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = s => { s.uniforms.soot = u.soot; s.uniforms.sootOn = u.on;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float skin; varying vec3 vAt; varying vec3 vN; varying float vSkin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vN = normal; vSkin = skin;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D soot; uniform float sootOn; varying vec3 vAt; varying vec3 vN; varying float vSkin;\nfloat at(float x, float row) { return texture2D(soot, vec2((x + 2.) / 53., (row + clamp(vAt.y / 34., .002, .998)) / 4.)).r; }')
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vSkin > .5 && sootOn > .5) { float x = vAt.x + 24.3, k; bool west = vAt.x < .2; float zs = west ? 8.4 : 2.9, zn = west ? -4. : -8.3, mid = west ? 2.2 : -2.7;
        if (abs(vAt.x + 24.3) < .3 && abs(vN.x) > .5) k = at(vAt.z + 4., 3.);
        else if (abs(vAt.x) < .3 && abs(vN.x) > .5) k = at(vAt.z + 24., 3.);
        else if (vAt.z > zs - 1.7) k = at(x, 0.); else if (vAt.z < zn + .35) k = at(x, 1.);
        else if (vAt.z > mid + .15) k = max(at(x, 0.) * .92, west ? 0. : at(x, 2.)); else { float xs = x + abs(vN.x) * (vAt.z - zn) * .3; k = max(at(xs, 2.), at(xs, 1.) * .9); }
        k = smoothstep(-.05, .93, k); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.10, .082, .066), vec3(.006, .0055, .005), smoothstep(.25, .8, k)), k * .975); }`); };
  mat.userData.u = u; return mat;
}
