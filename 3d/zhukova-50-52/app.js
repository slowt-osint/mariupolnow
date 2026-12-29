import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { STAGES, PHOTOS, SPOTS, PLACES, BLOCKS, TG, ROOF, PROOF } from './data.js?v=cc58fb9e';
import { build, groundMesh, rand } from './model.js?v=cc58fb9e';
import { sootMaterial, sootTexture } from './soot.js?v=cc58fb9e';
const $ = s => document.querySelector(s), box = $('#canvas'), panel = $('#panel'), pins = $('#pins');
const el = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, EYE = 1.7;
let stage = STAGES[1], spot = null, certain = false, dirty = true, fly = null, above = false, fov = 62, renderer, yaw = 0, pitch = .15;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { $('#wait').textContent = 'This browser cannot show 3D (WebGL is off). The photos and notes are still in the panel.'; }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, .2, 700);
const sky = new THREE.Color('#bcc5cb'); scene.background = sky; scene.fog = new THREE.Fog(sky, 130, 420);
scene.add(new THREE.HemisphereLight('#edf2f6', '#a09a8e', 2.7));
const sun = new THREE.DirectionalLight('#fff1dc', 1.9); sun.position.set(-95, 105, 70); sun.target.position.set(5, 0, -40); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0007; sun.shadow.normalBias = .09;
Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 125, bottom: -125, near: 10, far: 400 }); scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#dbe6f0', .9); fill.position.set(80, 40, -60); scene.add(fill);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: '#7f8066' })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
const ground = new THREE.Mesh(groundMesh(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); ground.receiveShadow = true; scene.add(ground);
const mat = sootMaterial(), burn = mat.userData.u, body = new THREE.Mesh(new THREE.BufferGeometry(), mat); body.castShadow = body.receiveShadow = true; scene.add(body);

const orbit = new OrbitControls(camera, box); orbit.enabled = false; orbit.maxPolarAngle = 1.45; orbit.minDistance = 25; orbit.maxDistance = 330; orbit.addEventListener('change', () => dirty = true);
const V = new THREE.Vector3(), dir = () => V.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const aim = () => { camera.lookAt(camera.position.x + dir().x, camera.position.y + V.y, camera.position.z + V.z); dirty = true; };
const angles = (c, t) => { const d = [t[0] - c[0], t[1] - c[1], t[2] - c[2]]; return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; };
const vfov = (v, wide) => Math.min(100, Math.atan(Math.tan(v * Math.PI / 360) * Math.max(1, wide / camera.aspect)) * 360 / Math.PI);
function setAbove(on) { above = on; orbit.enabled = on; $('#pad').hidden = on; $('#hint').hidden = on || walked; }
function goto(cam, to, f = vfov(62, .8)) {
  const [y, p] = angles(cam, to); if (above) { camera.position.set(...cam); yaw = y; pitch = p; camera.fov = f; } setAbove(false); const turn = Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)); fov = f;
  fly = { a: camera.position.clone(), b: new THREE.Vector3(...cam), y0: yaw, y1: yaw + turn, p0: pitch, p1: p, f0: camera.fov, f1: f, t0: performance.now(), d: calm ? 1 : 900 }; mark(null);
}
const mark = id => document.querySelectorAll('#places button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
function overview() { fly = null; setAbove(true); fov = vfov(42, 1.3); camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(-95, 125, 95); orbit.target.set(8, 4, -28); orbit.update(); mark('above'); dirty = true; }
const inside = (x, z) => BLOCKS.some(b => x > b[0] - .9 && x < b[1] + .9 && z > b[2] - .9 && z < b[3] + .9);
let walked = false;
function step(f, s) { const p = camera.position, x = p.x + Math.sin(yaw) * f + Math.cos(yaw) * s, z = p.z - Math.cos(yaw) * f + Math.sin(yaw) * s, nx = Math.max(-110, Math.min(110, x)), nz = Math.max(-215, Math.min(95, z)); if (!inside(nx, p.z)) p.x = nx; if (!inside(p.x, nz)) p.z = nz; p.y += (EYE - p.y) * .2; fly = null; mark(null); if (!walked) { walked = true; $('#hint').hidden = true; } aim(); }

// look around by dragging; a click on the ground walks there
let drag = null; const touches = new Map(); let pinch = 0;
box.addEventListener('pointerdown', e => { touches.set(e.pointerId, [e.clientX, e.clientY]); if (above) return; box.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: 0 }; if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
box.addEventListener('pointermove', e => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY]); if (above || !drag) return;
  if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(pinch / d); pinch = d; drag.moved = 99; return; }
  const k = camera.fov / box.clientHeight * Math.PI / 180, dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved < 5) return; fly = null; yaw -= dx * k; pitch = Math.max(-1.2, Math.min(1.35, pitch + dy * k)); drag.x = e.clientX; drag.y = e.clientY; aim(); });
const up = e => { touches.delete(e.pointerId); if (!above && drag && drag.moved < 5 && e.type === 'pointerup') walkTo(e); drag = null; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
const zoom = k => { fov = Math.max(18, Math.min(95, camera.fov * k)); camera.fov = fov; camera.updateProjectionMatrix(); fly = null; dirty = true; };
box.addEventListener('wheel', e => { if (above) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
const ray = new THREE.Ray(), hit = new THREE.Vector3(), boxes = BLOCKS.map(b => new THREE.Box3(new THREE.Vector3(b[0], 0, b[2]), new THREE.Vector3(b[1], b[4] === 'p' ? PROOF : ROOF, b[3])));
function walkTo(e) { const r = box.getBoundingClientRect(); V.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2, .5).unproject(camera).sub(camera.position).normalize(); if (V.y > -.01) return; const t = -camera.position.y / V.y; if (t > 90) return; const x = camera.position.x + V.x * t, z = camera.position.z + V.z * t; ray.origin.copy(camera.position); ray.direction.copy(V); if (inside(x, z) || boxes.some(b => ray.intersectBox(b, hit) && hit.distanceTo(camera.position) < t)) return; walked = true; $('#hint').hidden = true; const d = Math.hypot(x - camera.position.x, z - camera.position.z); fly = { a: camera.position.clone(), b: new THREE.Vector3(x, EYE, z), y0: yaw, y1: yaw, p0: pitch, p1: pitch, f0: camera.fov, f1: camera.fov, t0: performance.now(), d: calm ? 1 : Math.min(1600, 400 + d * 35) }; mark(null); }
const held = new Set(), KEYS = { ArrowUp:'f', KeyW:'f', ArrowDown:'b', KeyS:'b', ArrowLeft:'tl', ArrowRight:'tr', KeyA:'l', KeyD:'r' };
box.addEventListener('keydown', e => { const k = KEYS[e.code]; if (k && !above && !e.metaKey && !e.ctrlKey) { held.add(k); dirty = true; e.preventDefault(); } }); addEventListener('keyup', e => held.delete(KEYS[e.code])); addEventListener('blur', () => held.clear());
document.querySelectorAll('#pad button').forEach(b => { const k = b.dataset.k, off = () => held.delete(k); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held.add(k); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.onclick = e => { if (e.detail === 0) k[0] === 't' ? (yaw += k === 'tl' ? -.3 : .3, aim()) : step(k === 'f' ? 2 : -2, 0); }; b.oncontextmenu = e => e.preventDefault(); });

const marks = [];
for (const [t, x, y, z] of [['No. 52', -8, 33, 14], ['No. 50', 49, 33, -18], ['No. 62a', 35, 33, -78], ['No. 60, building 3', -30, 30, -80], ['No. 56', -66, 30, -44], ['No. 60, building 2', -70, 30, -160]]) { const e = el('span', { textContent: t }); pins.append(e); marks.push({ e, at: new THREE.Vector3(x, y, z) }); }
const spotsNow = () => stage.lost ? SPOTS : [];
function drawPins() { pins.querySelectorAll('button').forEach(b => b.remove()); for (let i = marks.length; i--;) if (marks[i].s) marks.splice(i, 1); spotsNow().forEach((s, i) => { const e = el('button', { textContent: i + 1, title: s.t, ariaLabel: `${i + 1}: ${s.t}`, onclick: () => pick(s) }); e.setAttribute('aria-pressed', s === spot); pins.append(e); marks.push({ e, at: new THREE.Vector3(...s.at), s }); }); dirty = true; }
const hiddenBy = at => { const d = at.distanceTo(camera.position); ray.origin.copy(camera.position); ray.direction.copy(at).sub(camera.position).normalize(); return boxes.some(b => !b.containsPoint(camera.position) && ray.intersectBox(b, hit) && hit.distanceTo(camera.position) < d - 4.5); };
function place() { const w = box.clientWidth, h = box.clientHeight; for (const m of marks) { V.copy(m.at).project(camera); const on = V.z < 1 && Math.abs(V.x) < 1.02 && Math.abs(V.y) < 1.02 && !(m.s ? hiddenBy(m.at) : !above && hiddenBy(m.at)); m.e.hidden = !on; if (on) m.e.style.transform = `translate(${(V.x + 1) / 2 * w}px,${(1 - V.y) / 2 * h}px) translate(-50%,-50%)`; } }

const cache = {};
function setStage(id, keep) { stage = STAGES.find(s => s.id === id); const g = cache[id] ||= build(stage); g.setAttribute('color', certain ? g.userData.cert : g.userData.real); body.geometry = g; burn.soot.value = sootTexture(stage.lost, rand); burn.on.value = certain ? 0 : 1; document.querySelectorAll('#stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); if (!keep) { spot = null; home(); } drawPins(); }
$('#stages').append(...STAGES.map(s => { const b = el('button', { textContent: s.name, onclick: () => setStage(s.id) }); b.dataset.id = s.id; return b; }));
$('#places').append(...PLACES.map(p => { const b = el('button', { textContent: p.s || p.t, title: p.t, onclick: () => { goto(p.cam, p.to); mark(p.id); } }); b.dataset.id = p.id; return b; }), (() => { const b = el('button', { textContent: 'Above', title: 'Look down on the whole yard', onclick: overview }); b.dataset.id = 'above'; return b; })());
$('#cert').onclick = e => { certain = !certain; e.currentTarget.setAttribute('aria-pressed', certain); $('#key').hidden = !certain; setStage(stage.id, true); };

const link = (post, text) => el('a', { className: 'btn', href: TG + post, target: '_blank', rel: 'noopener', textContent: text }), src = p => 'img/' + p.img + '.jpg';
function stand(id) { const p = PHOTOS[id]; if (!stage.lost) setStage('april', true); goto(p.cam, p.to, vfov(p.fov, p.wide || .75)); }
const figure = id => { const p = PHOTOS[id]; return el('figure', {}, el('img', { src: src(p), alt: p.t, loading: 'lazy' }), el('figcaption', {}, p.t + '. ', el('small', { textContent: `Post ${p.post}, ${p.date}` })), el('div', { className: 'row' }, el('button', { textContent: 'Stand where this was taken', onclick: () => stand(id) }), link(p.post, 'Open on Telegram'))); };
const back = () => el('button', { className: 'back', textContent: 'All damage points', onclick: () => { spot = null; home(); drawPins(); } });
function photo(id) { const p = PHOTOS[id]; spot = null; stand(id); drawPins(); panel.replaceChildren(back(), el('h2', { textContent: p.t }), figure(id), el('p', { className: 'dim', textContent: p.own ? 'The camera spot was worked out from the outline of the buildings in the picture.' : 'The camera spot was estimated from the picture and is less exact.' })); panel.scrollTop = 0; }
function pick(s) { spot = s; drawPins(); goto(s.cam, s.at); panel.replaceChildren(back(), el('h2', { textContent: s.t }), el('small', { textContent: 'Certainty: ' + s.c.toLowerCase() }), el('p', { textContent: s.d }), ...s.p.map(figure)); panel.scrollTop = 0; }
function home() {
  const list = spotsNow(); panel.replaceChildren(el('h2', { textContent: stage.name }), el('small', { textContent: stage.date[0].toUpperCase() + stage.date.slice(1) }), el('p', { textContent: stage.text }));
  if (list.length) panel.append(el('ul', { className: 'spots' }, ...list.map((s, i) => el('li', {}, el('button', { onclick: () => pick(s) }, el('b', { textContent: i + 1 }), el('span', {}, s.t, el('small', { textContent: s.c })))))), el('h3', { textContent: 'Photos and video stills' }), el('div', { className: 'thumbs' }, ...Object.keys(PHOTOS).map(k => el('button', { title: PHOTOS[k].t, ariaLabel: PHOTOS[k].t, onclick: () => photo(k) }, el('img', { src: src(PHOTOS[k]), alt: '', loading: 'lazy' })))));
  panel.append(el('h3', { textContent: 'How far to trust this' }), el('p', { textContent: 'The footprints come from the map and the floor count from the photos. Which walls and windows are gone was read from the footage. "Show certainty" marks the sides that nobody filmed: those are assumed. The height assumes about 3 metres per floor. The playground, trees, cars and paving follow the videos and satellite photos, but their exact spots are estimated. Pieces of rubble, room colours and broken panes are only there to make it readable.' })); panel.scrollTop = 0;
}
function size() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer?.setPixelRatio(Math.min(2, devicePixelRatio)); renderer?.setSize(w, h); dirty = true; }
function draw() { camera.updateMatrixWorld(); place(); if (body.userData.g !== body.geometry) { renderer.shadowMap.needsUpdate = true; body.userData.g = body.geometry; } renderer.render(scene, camera); }
let last = 0;
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (fly) { const k = Math.min(1, (now - fly.t0) / fly.d), s = k * k * (3 - 2 * k); camera.position.lerpVectors(fly.a, fly.b, s); yaw = fly.y0 + (fly.y1 - fly.y0) * s; pitch = fly.p0 + (fly.p1 - fly.p0) * s; camera.fov = fly.f0 + (fly.f1 - fly.f0) * s; camera.updateProjectionMatrix(); aim(); if (k === 1) fly = null; }
  if (held.size && !above) { const t = (held.has('tr') ? 1 : 0) - (held.has('tl') ? 1 : 0); if (t) { yaw += t * dt * 1.3; fly = null; aim(); } const f = (held.has('f') ? 1 : 0) - (held.has('b') ? 1 : 0), s = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0); if (f || s) step(f * dt * 7, s * dt * 7); }
  if (above) orbit.update(); if (dirty) { dirty = false; draw(); } if (!window.__still) requestAnimationFrame(tick);
}
home();
if (renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; box.append(renderer.domElement); new ResizeObserver(size).observe(box); size();
  const p = PLACES[0]; camera.position.set(...p.cam);[yaw, pitch] = angles(p.cam, p.to); camera.fov = fov = vfov(62, .8); camera.updateProjectionMatrix(); aim(); mark(p.id); const t0 = performance.now(); setStage('april'); $('#wait').remove(); requestAnimationFrame(tick);
  window.__model = { ms: performance.now() - t0, stand, goto, overview, setStage, draw, camera, body, PLACES, SPOTS, step, end() { if (fly) { camera.position.copy(fly.b); yaw = fly.y1; pitch = fly.p1; camera.fov = fly.f1; camera.updateProjectionMatrix(); fly = null; aim(); } draw(); } };
}
