// Smoke and burn marks, read from the photos bay by bay: 'floor:strength in percent'. Painted onto one texture that the walls sample by position.
import * as THREE from 'three';
const parse = o => { const r = {}; for (const k in o) r[k] = Object.fromEntries(o[k].split(' ').map(p => { const [f, s] = p.split(':'); return [f, s / 100]; })); return r; };
// South side, footage of 4 April to 7 May and 13 May (posts 5055, 8728, 9508, 10215).
const S = parse({ 0:'2:95 3:95', 1:'2:55 3:40 4:50 5:55', 2:'4:45 5:25 6:60', 3:'4:97 5:97 6:97', 4:'5:70', 5:'5:75 8:70 9:55',
  6:'3:35 4:40 5:75 6:80 7:80 8:85 9:80 10:40', 7:'2:80 3:85 4:90 5:95 6:97 7:97 8:97 9:97 10:55', 8:'2:85 3:95 4:95 5:97 6:97 7:97 8:95 9:90 10:50', 9:'3:90 4:92 5:95 6:97 7:95 8:85 9:60 10:30',
  10:'3:95 4:97 5:97 6:95 7:60 8:25', 11:'3:97 4:97 5:97 6:95 7:55 8:20', 12:'5:15 6:97 7:45', 13:'5:10 6:97 7:45',
  14:'6:90 7:92 8:55 9:35 10:10', 15:'6:90 7:92 8:55 9:38 10:15', 16:'3:45 4:92 5:97 6:50 7:45 8:55 9:85 10:65', 17:'3:45 4:92 5:97 6:45 7:42 8:50 9:80 10:50',
  18:'3:85 4:88 5:70 6:30 7:30 8:42 9:40 10:35', 19:'3:75 4:80 5:55 6:20 8:30 9:20 10:15', 20:'3:20 4:22', 21:'3:15 4:12', 22:'2:60 3:65 4:42 9:48', 23:'2:70 3:70 4:48 9:52', 24:'1:35 2:75 3:78 4:48 9:58 10:15', 25:'1:45 2:75 3:78 4:52 9:52 10:25',
  26:'2:62 3:65 4:35 7:12', 27:'2:70 3:75 4:45 7:75 8:50', 28:'2:35 3:70 4:88 5:82 6:25 7:60 8:40', 29:'2:30 3:60 4:82 5:88 6:20 7:45 8:25', 30:'3:45 4:58 5:62 6:48 7:52 8:18', 31:'3:40 4:52 5:55 6:42 7:45 8:12' });
// The photo of the fire (post 3201): above the lowest burned floor everything is black
const F = (() => { const low = { 0:5,1:5,2:5,3:4,4:8,5:8,6:5,7:5,8:5,9:4,10:4,11:4,12:6,13:6,14:6,15:5,16:4,17:4,18:3,19:2,20:4,21:5 }, r = {}; for (const b in low) { r[b] = {}; for (let f = low[b]; f <= 10; f++) r[b][f] = f === 10 ? .8 : .97; }
  Object.assign(r[4], { 5:.35 }); Object.assign(r[5], { 5:.5 }); Object.assign(r[7], { 2:.8, 3:.9, 4:.8 }); Object.assign(r[8], { 2:.9, 3:.9, 4:.85 }); Object.assign(r[9], { 2:.5 }); return r; })();
// North side: the part that stands in both March and April (posts 3201, 5866, 6628, 9635)
const mid = { 9:'1:65 5:80', 10:'5:12 7:35', 11:'4:65 5:75 6:40', 12:'4:85 5:92 6:70 7:35', 13:'3:25 4:85 5:97 6:70 7:30 9:55', 14:'3:55 4:92 5:97 6:60 7:25 8:92 9:60', 15:'3:35 4:92 5:55 8:35 9:65 10:15', 16:'3:15 4:95 5:50 8:80 9:35' };
const N = parse({ ...mid, 0:'2:35 4:30', 1:'2:85 3:35 4:30', 2:'2:92 3:55', 22:'1:92 2:85 3:45', 23:'1:92 2:88 3:45' });
const NM = parse({ ...mid, 7:'2:55 3:50 6:90 7:92 8:85 9:90 10:40', 8:'6:30 9:35', 20:'1:35 2:95 8:35 9:95 10:55', 21:'1:85 2:97 3:55 8:60 9:95 10:60', 22:'1:95 2:88 3:45 8:80 9:88 10:45', 23:'1:95 2:90 3:55 4:25 8:97 9:88 10:40', 24:'5:45 6:55', 25:'5:85 6:95' });
// Inner walls that lie open to the north, by south bay (posts 5866, 6628, 9635)
const I = parse({ 5:'5:50 6:55', 6:'3:60 6:45 7:35 8:30 9:30', 7:'3:70 4:45 5:50 6:50 7:35', 8:'2:80 3:88 4:60 5:55 6:80', 9:'2:85 3:90 4:55 5:55 6:85 7:20', 10:'2:80 3:85 4:55 5:50 6:80', 11:'3:70 6:60',
  18:'8:35 9:45', 19:'8:40 9:55', 20:'8:60 9:75', 21:'7:40 8:70 9:85', 22:'7:65 8:95 9:97', 23:'7:70 8:95 9:97', 24:'6:95 7:75 8:55 9:80', 25:'6:40 7:35', 26:'5:25 6:30 7:45', 27:'4:55 5:80 6:85 7:65', 28:'3:60 4:70 5:88 6:97 7:40', 29:'2:70 3:70 4:75 5:85 6:95 7:35', 30:'3:55 4:60 5:55', 31:'3:40 4:50' });
export const marks = st => st.id === 'before' ? null : st.id === 'fire' ? { key: 'fire', S: F, N: {}, I: {}, ends: 0 } : st.id === 'mar21' ? { key: 'mar', S, N: NM, I, ends: 1 } : { key: 'late', S, N, I, ends: 1 };

const PX = 22, WM = 93, HM = 30, W = PX * WM, ROW = PX * HM, H = 2.8;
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
    const f = +key, s = data[b][f], [a, e] = bays[b], w = e - a, mx = (a + e) / 2, y0 = 1 + (f - 1) * H, type = kind(+b), wide = type !== 'w', up = data[b][f + 1] || 0;
    const sideL = data[b - 1]?.[f] || 0, sideR = data[+b + 1]?.[f] || 0, x0 = mx - w / 2 - 2, x1 = mx + w / 2 + 2, reach = (wide ? 1.6 : 1.5) + s * s * 2.6;
    for (let j = Math.max(0, Math.floor((y0 - 1.3) * PX)); j < Math.min(ROW, (y0 + 2.3 + reach) * PX); j++) for (let i = Math.max(0, Math.floor((x0 + 2) * PX)); i < Math.min(W, (x1 + 2) * PX); i++) {
      const x = i / PX - 2, y = j / PX, r = y - y0, idx = (row * ROW + j) * W + i, n = N2(x * 1.5 + row * 50, y * .55), fine = N2(x * 5 + 9, y * 1.1 + row * 7), warp = (n - .5) * .9;
      if (f === 10) { over(idx, s * ease(1.9, .2, r + warp) * ease(-.25, .1, r) * ease(w / 2 + .9, w / 2 - .5, Math.abs(x - mx)) * (.45 + fine * .7)); continue; }
      const d = Math.abs(x - mx - warp * .25);
      if (wide) { // balcony, loggia or open room: the recess is black, the parapet only stained
        const gl = sideL > .3 ? .02 : .45, gr = sideR > .3 ? .02 : .45, inX = ease(-gl, gl * .4 + .02, x - a) * ease(-gr, gr * .4 + .02, e - x);
        if (r >= 0 && r < H) { const parapet = r < 1.06 && type === 'B'; const v = type === 'room' ? s * ease(.18, .62, s * .62 + (n - .5) * .9 + (fine - .5) * .5 + r * .06) : parapet ? s * clamp(-.02 + s * .2 + (n - .5) * 1.5 + (fine - .5) * .5) : s * (.9 + fine * .15); over(idx, v * inX); }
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
  wall(0, m.S, southBays, b => 'BBwwwwBB'[b % 8]); wall(1, m.N, northBays, b => b % 7 === 0 || b % 7 === 6 ? 'B' : 'w'); wall(2, m.I, southBays, () => 'room');
  if (m.ends) for (let j = 0; j < ROW; j++) for (let i = 0; i < W; i++) { // end walls: west at 0..13 m, east at 40..53 m, from the north corner
    const x = i / PX - 2, y = j / PX, n = N2(x * 1.3, y * .7), k = (3 * ROW + j) * W + i;
    if (x < 14) over(k, .8 * ease(8.6, 12.6, x + (n - .5) * 3) * ease(3, 4.6, y) * ease(11, 8.5, y));
    else if (x > 39 && x < 54) { over(k, .75 * ease(10.2, 12.8, y + (n - .5) * 2.4) * ease(39.8, 41.5, x) * ease(48, 46, x)); over(k, .45 * ease(43, 40, x + n * 2) * ease(8, 2, y) * n * 1.6); over(k, .5 * ease(12.5, 14, y + (n - .5) * 2) * ease(50.5, 49, x)); }
  }
  const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out[i] * 255;
  const t = new THREE.DataTexture(bytes, W, ROW * 4, THREE.RedFormat); t.unpackAlignment = 1; t.anisotropy = 4; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return cache[m.key] = t;
}
// The standing parts (skin = 1) take their soot from the texture; rubble keeps its own colour
export function sootMaterial() {
  const u = { soot: { value: blank }, on: { value: 1 } }, mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = s => { s.uniforms.soot = u.soot; s.uniforms.sootOn = u.on;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float skin; varying vec3 vAt; varying vec3 vN; varying float vSkin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vN = normal; vSkin = skin;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D soot; uniform float sootOn; varying vec3 vAt; varying vec3 vN; varying float vSkin;\nfloat at(float x, float row) { return texture2D(soot, vec2((x + 2.) / 93., (row + clamp(vAt.y / 30., .002, .998)) / 4.)).r; }')
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vSkin > .5 && sootOn > .5) { float x = vAt.x + 44.5, k;
        if (abs(vAt.x) > 44.3 && abs(vN.x) > .5) k = at(vAt.z + 6.2 + (vAt.x > 0. ? 40. : 0.), 3.);
        else if (vAt.z > 5.88) k = at(x, 0.); else if (vAt.z < -5.88) k = at(x, 1.);
        else if (vAt.z > -.15) k = max(at(x, 2.), at(x, 0.) * .92 * step(.2, vAt.z)); else k = at(x, 1.) * .92;
        k = smoothstep(-.05, .93, k); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.10, .082, .066), vec3(.006, .0055, .005), smoothstep(.25, .8, k)), k * .975); }`); };
  mat.userData.u = u; return mat;
}
