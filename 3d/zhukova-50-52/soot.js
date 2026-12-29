// Smoke, bare walls and insulation, painted onto one texture. Every wall with damage has its own strip in it.
import * as THREE from 'three';
import { FACADES, H, BASE, PH, PB } from './data.js?v=cc58fb9e';
const PX = 9, WM = 94, HM = 31, W = PX * WM, ROW = PX * HM, len = F => Math.hypot(F.q[0] - F.p[0], F.q[1] - F.p[1]);
const slots = new Map(); let rows = 1; { let x = 1; for (const F of FACADES.filter(F => F.soot && Object.keys(F.soot).length || F.peel).sort((a, b) => len(b) - len(a))) { const l = len(F) + 2; if (rows === 1 || x + l > WM) { rows++; x = 1; } slots.set(F, [x, rows - 1]); x += l; } }
export const slot = F => slots.get(F);
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true; let made;
export function sootTexture(lost, rand) {
  if (!lost) return blank; if (made) return made;
  const n = 128, g = Float32Array.from({ length: n * n }, rand(11)), at = (x, y) => g[(y & 127) * n + (x & 127)], one = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }, N2 = (x, y) => one(x, y) * .55 + one(x * 2.1 + 17, y * 2.1 + 5) * .28 + one(x * 4.3 + 41, y * 4.3 + 23) * .17;
  const T = ROW * rows, out = new Uint8Array(W * T * 4), over = (i, v) => { out[i] = 255 - (255 - out[i]) * (1 - clamp(v, 0, .99)); };
  for (let j = 0; j < T; j += 3) for (let i = 0; i < W; i += 3) { const v = clamp(N2(i / PX * 2.6 + (j / ROW | 0) * 31, (j % ROW) / PX * .25) * N2(i / PX * .3, j / PX * .3) * .5 - .08) * 255; for (let b = 0; b < 3 && j + b < T; b++) for (let a = 0; a < 3 && i + a < W; a++) out[((j + b) * W + i + a) * 4] = v; }
  for (const [F, [ox, row]] of slots) {
    const L = len(F), p = F.kind === 'p', h = p ? PH : H, base = p ? PB : BASE, total = F.bays.reduce((a, b) => a + b[1], 0); let u = 0; const B = F.bays.map(([t, w]) => { const a = u; u += w * L / total; return [t, a, u]; });
    const scan = (x0, x1, y0, y1, fn) => { for (let j = Math.max(0, Math.floor(y0 * PX)); j < Math.min(ROW, y1 * PX); j++) for (let i = Math.max(0, Math.floor((Math.max(-.9, x0) + ox) * PX)); i < Math.min(W, (Math.min(L + .9, x1) + ox) * PX); i++) fn(i / PX - ox, j / PX, ((row * ROW + j) * W + i) * 4); };
    for (const [x0, x1, y0, y1, kind] of F.peel || []) scan(x0 - 1, x1 + 1, y0 - 1, y1 + 1, (x, y, k) => { const e = (N2(x * 1.1 + row * 7, y * 1.1) - .5) * 2.4, d = Math.min(x - x0, x1 - x, y - y0, y1 - y) + e * Math.min(1, (x1 - x0) / 4), v = ease(-.06, .1, d) * (kind === 1 ? ease(.36, .5, N2(x * 1.6 + 60, y * 1.3)) : 1); if (!v) return;
      if (kind === 3 && N2(x * 1.3 + 9, y * 1.7) > .36) out[k + 2] = Math.max(out[k + 2], v * 170); else if (kind !== 3) { out[k + 1] = Math.max(out[k + 1], v * (kind === 1 ? 120 : 255)); if (kind === 4) over(k, v * .8); if (kind !== 1) { const a = (x * 2.2 % 1 + 1) % 1 - .5, b = (y * 2.4 % 1 + 1) % 1 - .5; if (a * a + b * b < .06 && N2(x * 3, y * 3) > (kind === 4 ? .62 : .4)) out[k + 2] = 215; if (d < .22) out[k + 2] = Math.max(out[k + 2], kind === 4 ? 60 : 225); } } });
    for (const b in F.soot || {}) { const [type, a, e] = B[b], w = e - a, mx = (a + e) / 2, S = Object.fromEntries(F.soot[b].split(' ').map(q => q.split(':').map(Number)));
      for (const f in S) { const s = S[f] / 100, y0 = base + (f - 1) * h, up = S[+f + 1] / 100 || 0, open = F.open?.[b]?.includes(+f), wide = open || 'LLoBb'.includes(type), reach = 1.3 + s * s * 2.3;
        scan(a - 2, e + 2, y0 - 1.2, y0 + 2.4 + reach, (x, y, k) => { const r = y - y0, m = N2(x * 1.4 + row * 50, y * .5), fine = N2(x * 5 + 9, y * 1.1), d = Math.abs(x - mx) + (m - .5) * .5;
          if (+f === 10) { over(k, 255 / 255 * s * ease(1.9, .3, r + (m - .5)) * ease(-.2, .1, r) * ease(w / 2 + 1, w / 2 - .5, d)); return; }
          if (wide) { if (r >= 0 && r < h) over(k, s * ease(w / 2 + .15, w / 2 - .3, Math.abs(x - mx)) * (r < 1.05 && !open ? clamp(-.02 + s * .35 + (m - .5) * 1.6) : .8 + fine * .3)); else if (r >= h) { const t = (r - h) / (reach * .8); over(k, s * (up > .4 ? .5 : .8) * clamp(1 - t) * ease(.25, .7, m * .8 + .35 - t * .35) * ease(w / 2 + .5, w / 2 - .5, d + t * .5)); } }
          else { const half = type === 'W' ? 1.08 : .76; if (r > .88 && r < 2.52) over(k, s * ease(half + .15, half - .05, Math.abs(x - mx))); if (r > 1) { const t = clamp((r - 1.8) / reach), ww = half + .15 - (up > .5 ? 0 : t * .5); over(k, s * (up > .5 ? 1 - t * .3 : Math.pow(1 - t, .7)) * ease(ww + .3 + t * .5, ww - .35 - t * .3, d + (fine - .5) * .4) * (.8 + fine * .3) * ease(1, 1.7, r)); } }
          over(k, s * s * .4 * ease(w * .95, w * .3, d) * ease(-.4, 1.4, r) * ease(1.8 + reach, 1.5, r) * (.35 + m)); }); } }
  }
  const t = new THREE.DataTexture(out, W, T, THREE.RGBAFormat); t.anisotropy = 4; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return made = t;
}
export function sootMaterial() {
  const u = { soot: { value: blank }, on: { value: 1 } }, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  mat.onBeforeCompile = s => { s.uniforms.soot = u.soot; s.uniforms.sootOn = u.on;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 so; varying vec3 vSo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSo = so;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D soot; uniform float sootOn; varying vec3 vSo;').replace('#include <color_fragment>', `#include <color_fragment>
      if (vSo.z > -.5 && sootOn > .5) { vec4 k = texture2D(soot, vec2(vSo.x / ${WM}., (floor(vSo.z + .5) + clamp(vSo.y / ${HM}., .003, .997)) / ${rows}.));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105, .1, .095), k.g * .9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74, .73, .7), k.b); float d = smoothstep(-.05, .93, k.r);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.10, .082, .066), vec3(.006, .0055, .005), smoothstep(.25, .8, d)), d * .975); }`); };
  mat.userData.u = u; return mat;
}
