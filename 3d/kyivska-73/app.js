import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { STAGES, PHOTOS, SPOTS, TG, HOUSE, X0 } from './data.js?v=ea2e6126';
import { build, L, NX, SX, rand } from './model.js?v=ea2e6126';
import { sootMaterial, sootTexture } from './soot.js?v=ea2e6126';
const northBays = NX.map(([a, b]) => [a - X0, b - X0]), southBays = SX.map(([a, b]) => [a - X0, b - X0]);
const $ = s => document.querySelector(s), box = $('#canvas'), panel = $('#panel'), pins = $('#pins');
const el = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let stage = STAGES.find(s => s.id === 'april'), spot = null, certain = false, dirty = true, fly = null, renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { $('#wait').textContent = 'This browser cannot show 3D (WebGL is off). The photos and notes are still in the panel.'; }

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .5, 900);
const sky = new THREE.Color('#b9c0c4'); scene.background = sky; scene.fog = new THREE.Fog(sky, 170, 420);
scene.add(new THREE.HemisphereLight('#e8eef2', '#7d776c', 1.75));
const sun = new THREE.DirectionalLight('#fff3df', 2.3); sun.position.set(-70, 85, 62); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 60, bottom: -60, near: 10, far: 260 }); scene.add(sun);
const fill = new THREE.DirectionalLight('#dfe8f0', .75); fill.position.set(50, 40, -80); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#8c8b83' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const strip = (w, d, x, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.set(x, .03, z); m.receiveShadow = true; scene.add(m); };
strip(150, 7, 20, -20, '#9a9a96'); strip(9, 230, -45.5, 43, '#9a9a96'); strip(70, 6, 10, 27, '#9a9a96');
const mat = sootMaterial(), burn = mat.userData.u, body = new THREE.Mesh(new THREE.BufferGeometry(), mat); body.castShadow = body.receiveShadow = true; scene.add(body);

const controls = new OrbitControls(camera, box); controls.target.set(0, 13, 0); controls.maxPolarAngle = 2.1; controls.minDistance = 8; controls.maxDistance = 230; controls.enableDamping = !calm; controls.addEventListener('change', () => dirty = true);
const VIEW = { n:[-8,26,-88], s:[4,24,88], e:[86,30,-14], w:[-86,26,-24], t:[0,120,14], start:[52,30,64] };
const dist = () => Math.max(1, 1.45 / Math.max(.45, camera.aspect));
function goto(pos, to, fov = 38, scale = true) {
  const p = new THREE.Vector3(...pos), t = new THREE.Vector3(...to); if (scale) p.sub(t).multiplyScalar(dist()).add(t);
  if (calm) { camera.position.copy(p); controls.target.copy(t); camera.fov = fov; camera.updateProjectionMatrix(); controls.update(); dirty = true; return; }
  fly = { a: camera.position.clone(), b: p, c: controls.target.clone(), d: t, f0: camera.fov, f1: fov, t0: performance.now() };
}
box.addEventListener('pointerdown', () => fly = null);
box.addEventListener('keydown', e => { const k = { ArrowLeft: -.12, ArrowRight: .12 }[e.key]; if (k) { const v = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), k); camera.position.copy(controls.target).add(v); dirty = true; e.preventDefault(); } });

const blocks = [], flatMat = new THREE.MeshLambertMaterial({ color: '#777a78' }), ray = new THREE.Ray(), hull = new THREE.Box3(new THREE.Vector3(X0, 0, -6), new THREE.Vector3(X0 + L, 30, 6)), hit = new THREE.Vector3();
const AIM = [-24, -12, 0, 12, 24].flatMap(x => [2, 24].map(y => new THREE.Vector3(x, y, 0)));
function clear() { for (const b of blocks) { b.geometry.boundingBox || b.geometry.computeBoundingBox(); const bb = b.geometry.boundingBox; b.visible = !bb.containsPoint(camera.position) && !AIM.some(a => { ray.origin.copy(camera.position); ray.direction.copy(a).sub(camera.position).normalize(); return ray.intersectBox(bb, hit) && hit.distanceTo(camera.position) < a.distanceTo(camera.position); }); } }
const covered = at => { ray.origin.copy(camera.position); ray.direction.copy(at).sub(camera.position).normalize(); return ray.intersectBox(hull, hit) && hit.distanceTo(camera.position) < at.distanceTo(camera.position) - 1; };
fetch('context.json?v=ea2e6126').then(r => r.json()).then(list => { // neighbouring buildings as plain blocks
  const m = new THREE.MeshLambertMaterial({ color: '#a3a7a7', transparent: true, opacity: .5 });
  for (const [name, pts] of list) { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), tall = ['92','94','57','86','96'].includes(name), g = new THREE.ExtrudeGeometry(s, { depth: tall ? 27 : 3, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const b = new THREE.Mesh(g, m); scene.add(b); blocks.push(b); const flat = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), flatMat); flat.position.y = .05; scene.add(flat);
    if (['96','57'].includes(name)) { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); label('No. ' + name, [c[0], 30, c[1]]); } }
  dirty = true; }).catch(() => {});

const marks = []; // labels and pins that follow the model
function label(text, at) { const e = el('span', { textContent: text }); pins.append(e); marks.push({ e, at: new THREE.Vector3(...at) }); }
label('North side', [0, .5, -25]); label('South side', [0, .5, 25]); label('Kyivska Street', [-45, .5, 45]);
const spotsNow = () => SPOTS.filter(s => s.in.includes(stage.id));
function drawPins() {
  pins.querySelectorAll('button').forEach(b => b.remove()); for (let i = marks.length; i--;) if (marks[i].s) marks.splice(i, 1);
  spotsNow().forEach((s, i) => { const e = el('button', { textContent: i + 1, title: s.t, ariaLabel: `${i + 1}: ${s.t}`, onclick: () => pick(s) }); e.setAttribute('aria-pressed', s === spot); pins.append(e); marks.push({ e, at: new THREE.Vector3(...s.at), s }); }); dirty = true;
}
const V = new THREE.Vector3();
function place() { const w = box.clientWidth, h = box.clientHeight; for (const m of marks) { V.copy(m.at).project(camera); const on = V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05 && (m.s || !covered(m.at)); m.e.hidden = !on; if (!on) continue; const o = m.s ? 'translate(-50%,-50%)' : 'translate(-50%,-50%)'; m.e.style.transform = `translate(${(V.x + 1) / 2 * w}px,${(1 - V.y) / 2 * h}px) ${o}`;
    if (m.s) m.e.hidden = !on || ( Math.abs(m.at.z) > 3 && Math.sign(m.at.z) !== Math.sign(camera.position.z) && Math.abs(camera.position.z) > 7 && camera.position.y < 60 && m.s !== spot); } }

const cache = {};
function setStage(id, keep) {
  stage = STAGES.find(s => s.id === id); const g = cache[id] ||= build(stage); g.setAttribute('color', certain ? g.userData.cert : g.userData.real); body.geometry = g; burn.soot.value = sootTexture(stage, southBays, northBays, rand); burn.on.value = certain ? 0 : 1;
  document.querySelectorAll('#stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  if (!keep) { spot = null; home(); } drawPins();
}
$('#stages').append(...STAGES.map(s => { const b = el('button', { textContent: s.name, onclick: () => setStage(s.id) }); b.dataset.id = s.id; return b; }));
$('#sides').onclick = e => { const v = e.target.dataset.v; if (v) goto(VIEW[v], [0, 13, 0]); };
$('#cert').onclick = e => { certain = !certain; e.currentTarget.setAttribute('aria-pressed', certain); $('#key').hidden = !certain; setStage(stage.id, true); };

const link = (post, text) => el('a', { className: 'btn', href: TG + post, target: '_blank', rel: 'noopener', textContent: text });
function figure(id) { const p = PHOTOS[id]; return el('figure', {}, el('img', { src: 'img/' + p.img, alt: p.t, loading: 'lazy' }), el('figcaption', {}, p.t + '. ', el('small', { textContent: `Post ${p.post}, ${p.date}` })),
  el('div', { className: 'row' }, el('button', { textContent: 'Stand where this was taken', onclick: () => stand(id) }), link(p.post, 'Open on Telegram'))); }
function stand(id) { const p = PHOTOS[id]; if (stage.id !== p.stage) setStage(p.stage, true); const wide = p.wide || .75, h = Math.tan(p.fov * Math.PI / 360) * Math.max(1, wide / camera.aspect); goto(p.cam, p.to, Math.atan(h) * 360 / Math.PI, false); }
function photo(id) { const p = PHOTOS[id]; spot = null; stand(id); drawPins(); panel.replaceChildren(back(), el('h2', { textContent: p.t }), figure(id), el('p', { className: 'dim', textContent: p.own ? 'The spot follows the one saved on the footage map. The viewing direction was set by eye.' : 'The camera spot was estimated from the picture.' })); panel.scrollTop = 0; }
const back = () => el('button', { className: 'back', textContent: 'All damage points', onclick: () => { spot = null; home(); drawPins(); goto(VIEW.start, [0, 13, 0]); } });
function pick(s) {
  spot = s; drawPins(); const north = s.at[2] < 0, out = s.at[2] > 0 ? 1 : -1; goto([s.at[0] + (s.id === 'g' || s.id === 'c' || s.id === 'a' ? -20 : 8), 17, out * 46], [s.at[0], s.id === 'a' ? 6 : 13, 0]);
  panel.replaceChildren(back(), el('h2', { textContent: s.t }), el('small', { textContent: 'Certainty: ' + s.c.toLowerCase() }), el('p', { textContent: s.d }), ...s.p.map(figure)); if (s.post) panel.append(link(s.post, `Post ${s.post} on Telegram`)); panel.scrollTop = 0;
}
function home() {
  const list = spotsNow(), ids = Object.keys(PHOTOS).filter(k => PHOTOS[k].stage === stage.id);
  panel.replaceChildren(el('h2', { textContent: stage.name }), el('small', { textContent: stage.date[0].toUpperCase() + stage.date.slice(1) }), el('p', { textContent: stage.text }));
  if (list.length) panel.append(el('ul', { className: 'spots' }, ...list.map((s, i) => el('li', {}, el('button', { onclick: () => pick(s) }, el('b', { textContent: i + 1 }), el('span', {}, s.t, el('small', { textContent: s.c })))))));
  if (ids.length) panel.append(el('h3', { textContent: 'Photos used for this moment' }), el('div', { className: 'thumbs' }, ...ids.map(k => el('button', { title: PHOTOS[k].t, onclick: () => photo(k) }, el('img', { src: 'img/' + PHOTOS[k].img, alt: PHOTOS[k].t, loading: 'lazy' })))));
  panel.append(el('h3', { textContent: 'How far to trust this' }), el('p', { textContent: 'The footprint comes from the map and the floor count from the photos. The height, about 32 metres, assumes 2.8 metres per floor. Which bays and floors are standing was read from the footage. The burn marks start at the windows where the photos show them, but their exact outline is drawn. Single pieces of rubble, hanging slabs, room colours and most window frames are only there to make it readable.' }));
  panel.scrollTop = 0;
}

function size() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer?.setSize(w, h); renderer?.setPixelRatio(Math.min(2, devicePixelRatio)); dirty = true; }
function draw() { camera.updateMatrixWorld(); clear(); place(); if (body.userData.g !== body.geometry) { renderer.shadowMap.needsUpdate = true; body.userData.g = body.geometry; } renderer.render(scene, camera); }
function tick(now) {
  if (fly) { const k = Math.min(1, (now - fly.t0) / 900), s = k * k * (3 - 2 * k); camera.position.lerpVectors(fly.a, fly.b, s); controls.target.lerpVectors(fly.c, fly.d, s); camera.fov = fly.f0 + (fly.f1 - fly.f0) * s; camera.updateProjectionMatrix(); dirty = true; if (k === 1) fly = null; }
  controls.update(); if (camera.position.y < 1.6) { camera.position.y = 1.6; camera.lookAt(controls.target); } if (dirty) { dirty = false; draw(); }
  if (!window.__still) requestAnimationFrame(tick);
}
home();
if (renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; box.append(renderer.domElement);
  const ro = new ResizeObserver(size); ro.observe(box); size(); camera.position.set(...VIEW.start).sub(controls.target).multiplyScalar(dist()).add(controls.target); controls.update();
  setStage('april'); $('#wait').remove(); requestAnimationFrame(tick);
  window.__model = { stand, setStage, draw, camera, controls, goto, VIEW, end() { if (fly) { camera.position.copy(fly.b); controls.target.copy(fly.d); camera.fov = fly.f1; camera.updateProjectionMatrix(); fly = null; } controls.update(); draw(); } };
}
