import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MUEBLES, ESTANCIAS, TITULOS, FECHA} from './datos.js';

const $ = id => document.getElementById(id), OJO = 1.55, REJA = 5;
const euro = n => n.toLocaleString('es-ES', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always'}) + ' €';
const V = (x, y, z = 0) => new T.Vector3(x, z, -y);          // plano (x, y, altura) a three
const vista = $('vista'), tactil = matchMedia('(pointer:coarse)').matches;

/* ---------- escena ---------- */
let R;
try { R = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); }
catch (e) { $('cargando').textContent = 'Este navegador no puede mostrar gráficos 3D. Prueba con Chrome, Edge o Safari actualizados.'; throw e; }
R.setPixelRatio(Math.min(devicePixelRatio, tactil ? 1.75 : 1.5));
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
vista.prepend(R.domElement); const lienzo = R.domElement;
lienzo.tabIndex = 0; lienzo.setAttribute('aria-label', 'Recorrido 3D del piso. Flechas para caminar y girar.');
const E = new T.Scene(), cam = new T.PerspectiveCamera(66, 1, .05, 90);
{ const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 256);
  d.addColorStop(0, '#bcd3e6'); d.addColorStop(.5, '#e6edf0'); d.addColorStop(1, '#c4cbce'); g.fillStyle = d; g.fillRect(0, 0, 4, 256);
  E.background = new T.CanvasTexture(c); E.background.colorSpace = T.SRGBColorSpace; }
const pm = new T.PMREMGenerator(R); E.environment = pm.fromScene(new RoomEnvironment(), .04).texture;

/* ---------- materiales: texturas dibujadas aquí mismo ---------- */
let sem = 7; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function tex(w, h, mx, my, f, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / mx, 1 / my); t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
const veta = (g, x, y, w, h, n, col) => { for (let i = 0; i < n; i++) { g.strokeStyle = col(); g.lineWidth = .6 + az() * 1.8; const yy = y + az() * h, a = az() * 5; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * .3, yy + a, x + w * .6, yy - a, x + w, yy + a * .4); g.stroke(); } };
const T_SUELO = tex(2048, 1024, 4.8, 1.52, (g, w, h) => {      // tarima gris azulada, tablas de 19 cm
  const col = ['#a5a5a0', '#9ea3a4', '#aca8a0', '#989ea1', '#a6a199', '#a1a7a9', '#aeaba4', '#9b9791'], H = h / 8;
  for (let i = 0; i < 8; i++) { let x = -az() * 500; while (x < w) { const L = 420 + az() * 180; g.save(); g.beginPath(); g.rect(x, i * H, L, H); g.clip(); g.fillStyle = col[az() * 8 | 0]; g.fillRect(x, i * H, L, H);
    veta(g, x, i * H, L, H, 46, () => `rgba(${az() < .5 ? '70,72,72' : az() < .5 ? '225,226,220' : '104,128,138'},${.05 + az() * .16})`); g.restore();
    g.fillStyle = '#5d5c5a66'; g.fillRect(x, i * H, 1.6, H); x += L; } g.fillStyle = '#5552'; g.fillRect(0, i * H, w, 1.6); }
});
const T_PIEDRA = tex(1024, 1024, 1.2, 1.2, (g, w) => { const s = w / 2; for (let i = 0; i < 4; i++) { const x = i % 2 * s, y = (i >> 1) * s; g.fillStyle = ['#d9c8aa', '#d4c2a2', '#dccdb1', '#d6c5a7'][i]; g.fillRect(x, y, s, s);
  for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${az() < .5 ? '255,248,230' : '165,140,104'},${az() * .09})`; g.beginPath(); g.ellipse(x + az() * s, y + az() * s, 4 + az() * 34, 2 + az() * 9, az() * 3, 0, 7); g.fill(); } }
  g.fillStyle = '#a8967a88'; for (const p of [0, s]) { g.fillRect(p, 0, 2, w); g.fillRect(0, p, w, 2); } });
const T_AZUL = tex(256, 256, .4, .4, (g, w) => { g.fillStyle = '#f0eee8'; g.fillRect(0, 0, w, w); g.fillStyle = '#cfcbc2'; for (const p of [0, w / 2]) { g.fillRect(p, 0, 2, w); g.fillRect(0, p, w, 2); } });
const madera = (b, o, c) => tex(512, 512, .9, .5, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); veta(g, 0, 0, w, h, 190, () => `rgba(${az() < .6 ? o : c},${.05 + az() * .15})`); });
const T_TELA = tex(256, 256, .12, .12, (g, w) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 4) for (let x = 0; x < w; x += 4) { const v = (((x + y) / 4) % 2 ? 150 : 96) + az() * 50 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); } }, false);
const T_GRAN = tex(256, 256, .35, .35, (g, w) => { g.fillStyle = '#77736e'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { g.fillStyle = ['#2f2d2c', '#b9b3ab', '#94867a', '#58544f'][az() * 4 | 0]; g.fillRect(az() * w, az() * w, 1 + az() * 3, 1 + az() * 3); } });
const tela = (c, b = 1.2) => ({color: c, roughness: .95, bumpMap: T_TELA, bumpScale: b, envMapIntensity: .85});
const MAT = {
  pared: {color: '#f3f0ea', roughness: .95}, techo: {color: '#faf9f6', roughness: 1}, azul: {color: '#1f478f', roughness: .8}, suelo: {map: T_SUELO, roughness: .5}, piedra: {map: T_PIEDRA, roughness: .3}, azulejo: {map: T_AZUL, roughness: .25},
  carp: {color: '#f5f2eb', roughness: .5}, naranja: {map: madera('#bd7634', '110,54,14', '232,160,92'), roughness: .42}, marco: {color: '#857566', roughness: .45, metalness: .4},
  vidrio: {color: '#dfeef4', roughness: .05, transparent: true, opacity: .13, depthWrite: false}, esmeril: {color: '#fff', emissive: '#e9f3f7', emissiveIntensity: .8, roughness: .9}, granito: {map: T_GRAN, roughness: .2}, inox: {color: '#c4c7ca', roughness: .28, metalness: .9}, negro: {color: '#1b1b1d', roughness: .4},
  sanit: {color: '#fff', roughness: .12}, wengue: {color: '#4a2f22', roughness: .35}, espejo: {color: '#e8eef0', roughness: .03, metalness: 1, envMapIntensity: 1.1},
  kivik: tela('#b5a999'), glostad: tela('#55585d'), strandmon: tela('#4d5057'), gunnared: tela('#d3cab9'), hueso: tela('#ebe4d6', 3), sabana: tela('#f3f0ea', .4), edredon: tela('#7f97a5', .5), almohada: tela('#fbf9f5', .4), malla: tela('#3a3c40'), grisosc: {color: '#45474b', roughness: .65},
  roble: {map: madera('#c8a070', '128,88,46', '236,204,156'), roughness: .55}, haya: {map: madera('#5f412e', '34,20,12', '132,94,66'), roughness: .5}, fresno: {map: madera('#dcbf94', '164,124,74', '248,228,192'), roughness: .5}, pino: {map: madera('#e0ba80', '178,122,58', '250,224,170'), roughness: .6}, bambu: {color: '#cfa566', roughness: .7},
  blanco: {color: '#f7f7f5', roughness: .4}, blanco2: {color: '#e4e4e1', roughness: .6}, cromo: {color: '#d6d9dc', roughness: .2, metalness: 1}, hoja: {color: '#567f3e', roughness: .7, side: T.DoubleSide}, tallo: {color: '#8f8e4c', roughness: .7}, maceta: {color: '#2a2a2b', roughness: .6}, tierra: {color: '#3b2d22', roughness: 1}, luz: {color: '#fff', emissive: '#ffe2ad', emissiveIntensity: 1.6},
};
function mat(nombre, extra) { const k = nombre.replace(/\.\d+$/, ''); const m = new T.MeshStandardMaterial({...(MAT[k] || {color: '#ccc'}), ...extra}); m.name = k; return m; }

/* ---------- carga ---------- */
const pesos = {}, sube = (k, f) => { pesos[k] = f; $('barra').style.width = Object.values(pesos).reduce((a, b) => a + b, 0) / 5 * 100 + '%'; };
const otra = async (f, n = 3) => { for (;;) try { return await f(); } catch (e) { if (!--n) throw e; await new Promise(r => setTimeout(r, 600)); } };
const img = (u, flip) => new Promise((ok, no) => new T.TextureLoader().load(u, t => { t.flipY = flip; t.needsUpdate = true; sube(u, 1); ok(t); }, undefined, no));
const glb = u => new Promise((ok, no) => new GLTFLoader().load(u, g => { sube(u, 1); ok(g.scene); }, e => e.total && sube(u, Math.min(1, e.loaded / e.total)), no));
let techo, casco, SEG, INFO, sombras; const M = new Map();
const [gp, gm, tl, ta, ts, datos] = await Promise.all([() => glb('piso.glb'), () => glb('muebles.glb'), () => img('luz.jpg', false), () => img('ao.jpg', false), () => img('sombras.jpg', true), () => fetch('escena.json').then(r => r.json())].map(f => otra(f)))
  .catch(e => { $('cargando').textContent = 'No se ha podido cargar el piso. Comprueba la conexión y recarga la página.'; throw e; });
({paredes: SEG, muebles: INFO} = datos); sombras = ts;
tl.colorSpace = T.SRGBColorSpace; tl.channel = 1; tl.anisotropy = 4; ta.channel = 1;
casco = new T.Group(); E.add(casco);
gp.traverse(o => { if (!o.isMesh) return; const k = o.material.name.replace(/\.\d+$/, ''), sin = k === 'vidrio' || k === 'esmeril';
  o.material = mat(k, sin ? {} : {lightMap: tl, lightMapIntensity: datos.luz * Math.PI * .27, envMapIntensity: k === 'espejo' || k === 'inox' ? .9 : k === 'piedra' || k === 'azulejo' || k === 'suelo' ? .2 : .1}); if (k === 'techo') techo = o; });
casco.add(gp);

/* ---------- muebles ---------- */
for (const d of MUEBLES) {
  const n = gm.getObjectByName(d.id), g = new T.Group(); n.position.set(0, 0, 0); g.add(n); g.userData.id = d.id;
  n.traverse(o => { if (o.isMesh) o.material = mat(o.material.name, {aoMap: ta, aoMapIntensity: 1.1}); });
  if (!d.sinsombra) { // sombra de contacto horneada en Blender
    let [x0, x1, y0, y1] = INFO[d.id].sombra; const [c, r] = INFO[d.id].celda, alto = y1 - y0, q = 1.5 / 640; let v1 = 1;
    if (d.pared) { const t = y1 - .3; v1 = (t - y0) / alto; y1 = t; }
    const u0 = c / REJA + q, u1 = (c + 1) / REJA - q, w0 = r / REJA + q, w1 = w0 + (1 / REJA - 2 * q) * v1, h = d.plano ? .003 : .021;
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([x0, h, -y0, x1, h, -y0, x1, h, -y1, x0, h, -y1], 3)); b.setAttribute('uv', new T.Float32BufferAttribute([u0, w0, u1, w0, u1, w1, u0, w1], 2)); b.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new T.Mesh(b, new T.MeshBasicMaterial({map: sombras, blending: T.MultiplyBlending, transparent: true, depthWrite: false, toneMapped: false})); s.raycast = () => {}; s.renderOrder = 1; g.add(s);
  }
  const caja = new T.Box3().setFromObject(n); M.set(d.id, {...d, g, alto: caja.max.y, on: !!d.on, x0: d.x, y0: d.y, giro0: d.giro}); E.add(g);
}
function coloca(m) { m.g.position.copy(V(m.x, m.y)); m.g.rotation.y = m.giro * Math.PI / 180; m.g.visible = m.on; }

/* ---------- enlace con la selección ---------- */
const MIN = Object.fromEntries(MUEBLES.map((m, i) => [m.id, i.toString(36)]));
function aHash() { return 'm-' + [...M.values()].filter(m => m.on).map(m => MIN[m.id]).join('') + [...M.values()].filter(m => m.x !== m.x0 || m.y !== m.y0 || m.giro !== m.giro0).map(m => `-${MIN[m.id]}_${Math.round(m.x * 100)}_${Math.round(m.y * 100) + 500}_${((Math.round(m.giro) % 360) + 360) % 360}`).join(''); }
function deHash() { const h = location.hash.slice(1); if (!/^m-[0-9a-z_-]*$/.test(h)) return; const [, on, ...mv] = h.split('-'); for (const m of M.values()) m.on = on.includes(MIN[m.id]);
  const visto = {}; for (const m of M.values()) if (m.on && m.grupo) { if (visto[m.grupo]) m.on = false; visto[m.grupo] = 1; }
  for (const t of mv) { const [k, x, y, g] = t.split('_'), m = [...M.values()].find(m => MIN[m.id] === k); if (m && [x, y, g].every(v => /^\d+$/.test(v))) { const nx = x / 100, ny = (y - 500) / 100; if (nx < 13 && ny < 7) { m.x = nx; m.y = ny; m.giro = +g; } } } }
deHash(); M.forEach(coloca);

/* ---------- panel ---------- */
const orden = Object.keys(TITULOS);
$('lista').innerHTML = orden.map(z => `<h3>${TITULOS[z]}</h3>` + MUEBLES.filter(m => m.zona === z).map((m, i, a) => {
  const alt = m.grupo && a.findIndex(o => o.grupo === m.grupo) === i ? `<div class="alt">Elige uno: ${a.filter(o => o.grupo === m.grupo).map(o => o.nombre).join(' o ')}</div>` : '';
  return `${alt}<div class="m" id="f-${m.id}"><button data-ver="${m.id}" title="Ir a verlo"><strong>${m.nombre}</strong><em>${m.tipo}</em><em>${m.med}</em></button><span class="e">${euro(m.precio)}</span><button class="s" role="switch" data-pon="${m.id}" aria-label="${m.nombre}, ${m.tipo}"></button></div>`; }).join('')).join('') +
  `<p id="pie">Muebles modelados en Blender a partir de las medidas del fabricante; no son los modelos oficiales de IKEA. Precios de ikea.com/es del ${FECHA}, pueden cambiar. La distribución sale del recorrido virtual del anuncio y las cotas son aproximadas.<br><br>Demostración independiente, sin relación con IKEA y no encargada por la inmobiliaria. Piso anunciado por Inmobiliaria Glorieta: <a href="https://www.inmobiliariaglorieta.com/es/vigo/teis/pisos/ref-1784" target="_blank" rel="noopener">ver el anuncio original</a>.</p>`;
function pinta() {
  let s = 0, n = 0; for (const m of M.values()) { const f = $('f-' + m.id); f.classList.toggle('no', !m.on); f.querySelector('.s').setAttribute('aria-checked', m.on); if (m.on) { s += m.precio; n++; } coloca(m); }
  $('suma').textContent = euro(Math.round(s * 100) / 100); $('cuenta').textContent = n ? `${n} de ${MUEBLES.length} artículos a la vista` : 'El piso está vacío'; $('b-todo').textContent = n ? 'Vaciar el piso' : 'Amueblar el piso'; sucio = 2;
}
let sucio = 2, sel = null;
function pon(id, v) { const m = M.get(id); m.on = v; if (v && m.grupo) for (const o of M.values()) if (o !== m && o.grupo === m.grupo) o.on = false; if (sel && !M.get(sel).on) ficha(null); pinta(); guarda(); }
function guarda() { try { history.replaceState(null, '', '#' + aHash()); } catch {} }
$('lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pon) { const m = M.get(b.dataset.pon); pon(m.id, !m.on); if (m.on) enfoca(m, false); } else if (b.dataset.ver) { const m = M.get(b.dataset.ver); if (!m.on) pon(m.id, true); enfoca(m, true); abre(false); } });
$('b-todo').onclick = () => { const hay = [...M.values()].some(m => m.on); for (const m of M.values()) { m.on = !hay && !!MUEBLES.find(d => d.id === m.id).on; if (!hay) { m.x = m.x0; m.y = m.y0; m.giro = m.giro0; } } ficha(null); pinta(); guarda(); };
$('b-enlace').onclick = async () => { guarda(); const u = location.href.split('#')[0] + '#' + aHash(); try { await navigator.clipboard.writeText(u); dice('Enlace copiado. Quien lo abra verá el piso con estos muebles.'); } catch { dice('Copia la dirección del navegador: ya lleva tus muebles.'); } };
const abre = v => { $('panel').classList.toggle('abre', v); $('tirador').setAttribute('aria-expanded', v); $('tirador').textContent = v ? 'Cerrar' : 'Muebles'; };
$('tirador').onclick = () => abre(!$('panel').classList.contains('abre'));

/* ---------- ficha del mueble ---------- */
function ficha(id) {
  if (sel) M.get(sel).g.traverse(o => o.isMesh && o.material.emissive && !/luz/.test(o.material.name) && o.material.emissive.set(0));
  sel = id; const f = $('ficha'); f.hidden = !id; sucio = 2; if (!id) return; const m = M.get(id);
  f.classList.toggle('der', !paso && V(m.x, m.y, m.alto / 2).project(cam).x < 0);   // en el lado contrario al mueble
  m.g.traverse(o => o.isMesh && o.material.emissive && !/luz/.test(o.material.name) && o.material.emissive.set('#0b1a3a'));
  f.innerHTML = `<button id="x" aria-label="Cerrar">×</button><h2>${m.nombre}</h2><p class="t">${m.tipo}</p><div class="n"><b>${euro(m.precio)}</b><span>${m.med}</span></div><div class="b"><button class="q" data-a="quita">Quitar</button><button data-a="gira">Girar</button><button data-a="sitio">A su sitio</button><a href="${m.url}" target="_blank" rel="noopener">Ver en IKEA</a></div><small>Arrástralo para moverlo. ${m.nota || ''}</small>`;
}
$('ficha').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = M.get(sel); if (b.id === 'x') return ficha(null);
  if (b.dataset.a === 'quita') pon(m.id, false); if (b.dataset.a === 'gira') m.giro += 45; if (b.dataset.a === 'sitio') { m.x = m.x0; m.y = m.y0; m.giro = m.giro0; } coloca(m); sucio = 2; guarda(); };

/* ---------- caminar: rejilla de paso y paredes ---------- */
const PX = .1, X0 = -.3, Y0 = -2.9, NX = 134, NY = 102, libre = new Uint8Array(NX * NY);
const dseg = (x, y, [a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - t * u, y - b - t * v); };
const cerca = (x, y) => { let m = 9; for (const s of SEG) m = Math.min(m, dseg(x, y, s)); return m; };
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) libre[j * NX + i] = cerca(X0 + i * PX, Y0 + j * PX) > .25 ? 1 : 0;
const cruza = (x, y, u, v) => SEG.some(([a, b, c, d]) => { const o = (p, q, r, s, t, w) => (r - p) * (w - q) - (s - q) * (t - p); return o(a, b, c, d, x, y) * o(a, b, c, d, u, v) < 0 && o(x, y, u, v, a, b) * o(x, y, u, v, c, d) < 0; });
const recto = (x, y, u, v) => { const n = Math.ceil(Math.hypot(u - x, v - y) / .05); for (let i = 0; i <= n; i++) if (cerca(x + (u - x) * i / n, y + (v - y) * i / n) < .22) return false; return true; };
function ruta(x, y, u, v) {
  if (recto(x, y, u, v)) return [[u, v]];
  const c = (x, y) => Math.max(0, Math.min(NY - 1, Math.round((y - Y0) / PX))) * NX + Math.max(0, Math.min(NX - 1, Math.round((x - X0) / PX))); let s = c(x, y);
  if (!libre[s]) { let b = 1e9, k = s; for (let i = 0; i < libre.length; i++) if (libre[i]) { const d = Math.hypot(X0 + i % NX * PX - x, Y0 + (i / NX | 0) * PX - y); if (d < b) { b = d; k = i; } } s = k; }
  const de = new Int32Array(NX * NY).fill(-1), cola = [s]; de[s] = s; let mejor = s, md = 1e9;
  for (let q = 0; q < cola.length; q++) { const k = cola[q], i = k % NX, j = k / NX | 0, d = Math.hypot(X0 + i * PX - u, Y0 + j * PX - v); if (d < md) { md = d; mejor = k; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const n = (j + b) * NX + i + a; if (i + a < 0 || j + b < 0 || i + a >= NX || j + b >= NY || !libre[n] || de[n] >= 0) continue; de[n] = k; cola.push(n); } }
  let p = []; for (let k = mejor; k !== s; k = de[k]) p.unshift([X0 + k % NX * PX, Y0 + (k / NX | 0) * PX]); if (md < .15 && cerca(u, v) > .2) p.push([u, v]);
  const r = []; let a = [x, y]; while (p.length) { let i = p.length - 1; while (i > 0 && !recto(...a, ...p[i])) i--; a = p[i]; r.push(a); p = p.slice(i + 1); } return r;
}

/* ---------- cámara ---------- */
let modo = 'pie', px = 4.75, py = 1.35, yaw = 0, pit = -.1, paso = null, fin = null, vel = 2, visita = -1, espera = 0, actual = '';
const orb = {az: -.25, el: 1.08, d: 15}, tecla = new Set();
const rumbo = (x, y, u, v) => Math.atan2(-(u - x), v - y);
const dif = (a, b) => { const d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
function mira(m) { return [rumbo(px, py, m[0], m[1]), Math.atan2(m[2] - OJO, Math.hypot(m[0] - px, m[1] - py))]; }
function ir(x, y, m, salto) { if (modo !== 'pie') planta(false); if (salto) { px = x; py = y; paso = null; if (m) [yaw, pit] = mira(m); sucio = 2; return; } paso = ruta(px, py, x, y); fin = m || null; let L = 0, a = [px, py]; for (const p of paso) { L += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } vel = Math.max(1.9, L / 3.6); sucio = 2; }
function estancia(id, salto) { const e = ESTANCIAS.find(e => e.id === id); marca(id); ir(e.x, e.y, e.m, salto); }
function marca(id) { actual = id; for (const b of $('estancias').children) b.setAttribute('aria-current', b.dataset.id === id); }
function enfoca(m, abreFicha) { if (abreFicha) ficha(m.id); const z = m.zona, e = ESTANCIAS.find(e => e.id === z), h = Math.min(m.alto * .5, 1.2); if (modo !== 'pie') { sucio = 2; return; } if (visita >= 0) para();
  let {x, y} = e; if (z === 'comedor' && m.x > 8) { x = 7.6; y = 1.2; } if (Math.hypot(x - m.x, y - m.y) < 1.1 && z === 'dorm2') { x = 8.8; y = 4.62; } marca(z); ir(x, y, [m.x, m.y, m.id === 'sinnerlig' ? 1.7 : h]); }
$('estancias').innerHTML = ESTANCIAS.map(e => `<button data-id="${e.id}">${e.nombre}</button>`).join('');
$('estancias').onclick = e => { const b = e.target.closest('button'); if (b) { if (visita >= 0) para(); ficha(null); estancia(b.dataset.id); } };
function planta(v) { modo = v ? 'planta' : 'pie'; techo.visible = !v; $('b-planta').setAttribute('aria-pressed', v); $('b-planta').textContent = v ? 'Volver dentro' : 'Ver planta'; if (v) { paso = null; dice('Arrastra para girar la maqueta. Toca un suelo para entrar ahí.'); } medida(); sucio = 2; }
$('b-planta').onclick = () => { if (visita >= 0) para(); planta(modo === 'pie'); };
const VIS = ['salon', 'comedor', 'mirador', 'cocina', 'pasillo', 'dorm2', 'bano', 'dorm1', 'salon'];
function para() { visita = -1; $('b-visita').setAttribute('aria-pressed', false); $('b-visita').textContent = 'Visita guiada'; }
$('b-visita').onclick = () => { if (visita >= 0) { para(); paso = null; return; } ficha(null); visita = 0; espera = 0; $('b-visita').setAttribute('aria-pressed', true); $('b-visita').textContent = 'Parar visita'; estancia(VIS[0]); };
let etiquetas = true; $('b-etq').onclick = () => { etiquetas = !etiquetas; $('b-etq').setAttribute('aria-pressed', etiquetas); sucio = 2; };
let tA; function dice(t, ms = 5200) { const a = $('ayuda'); a.textContent = t; a.style.opacity = 1; clearTimeout(tA); tA = setTimeout(() => a.style.opacity = 0, ms); }

/* ---------- ratón, dedo y teclado ---------- */
const rayo = new T.Raycaster(), pt = new T.Vector2(), dedos = new Map(); let ini = null, mueve = null, pinza = 0;
function toca(e) { const r = lienzo.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, cam);
  const g = [casco, ...[...M.values()].filter(m => m.on).map(m => m.g)]; for (const h of rayo.intersectObjects(g, true)) { if (h.object.material.name === 'vidrio' || (h.object === techo && !techo.visible)) continue; let o = h.object; while (o && !o.userData.id && o !== casco) o = o.parent; return {id: o?.userData.id, x: h.point.x, y: -h.point.z, z: h.point.y, n: h.face.normal.clone().transformDirection(h.object.matrixWorld)}; } return null; }
const suelo = (h = 0) => { const o = rayo.ray.origin, d = rayo.ray.direction, t = (h - o.y) / d.y; if (Math.abs(d.y) < .01 || t < 0 || t > 40) return null; return [o.x + d.x * t, -(o.z + d.z * t)]; };
lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinza = Math.hypot(a[0] - b[0], a[1] - b[1]); mueve = null; ini = null; return; }
  ini = {x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, n: 0}; const h = toca(e); if (sel && h?.id === sel) { const a = Math.min(h.z, modo === 'planta' ? 9 : 1.1), s = suelo(a), m = M.get(sel); mueve = s ? {a, dx: m.x - s[0], dy: m.y - s[1]} : null; } });   // se arrastra a la altura a la que se ha cogido
lienzo.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos.size === 2) { const [a, b] = [...dedos.values()], p = Math.hypot(a[0] - b[0], a[1] - b[1]); if (modo === 'planta') orb.d = Math.max(5, Math.min(28, orb.d * pinza / p)); else avanza((p - pinza) * .012, 0); pinza = p; sucio = 2; return; }
  if (!ini) return; const dx = e.clientX - ini.lx, dy = e.clientY - ini.ly; ini.lx = e.clientX; ini.ly = e.clientY; ini.n = Math.max(ini.n, Math.hypot(e.clientX - ini.x, e.clientY - ini.y)); if (ini.n < 6) return; lienzo.classList.add('arrastra'); sucio = 2;
  if (mueve) { toca(e); const s = suelo(mueve.a), m = M.get(sel); if (s) { const nx = s[0] + mueve.dx, ny = s[1] + mueve.dy; if (!cruza(m.x, m.y, nx, ny) && cerca(nx, ny) > .1 && nx > -.2 && nx < 12.8 && ny > -2.6 && ny < 6.9 && (modo === 'planta' || (Math.hypot(nx - px, ny - py) < 7 && Math.hypot(nx - px, ny - py) > .8))) { m.x = nx; m.y = ny; coloca(m); } } return; }
  if (modo === 'planta') { orb.az -= dx * .006; orb.el = Math.max(.35, Math.min(1.5, orb.el + dy * .005)); return; }
  if (visita >= 0) para(); fin = null; const k = .0042 * (tactil ? 1.25 : 1); yaw += dx * k; pit = Math.max(-1.2, Math.min(1.1, pit + dy * k)); });
const suelta = e => { dedos.delete(e.pointerId); lienzo.classList.remove('arrastra'); if (!ini) return; const quieto = ini.n < 6; ini = null; if (mueve && !quieto) { mueve = null; guarda(); return; } mueve = null; if (!quieto || e.type === 'pointercancel') return;
  const h = toca(e); if (!h) return ficha(null); if (h.id && !M.get(h.id).plano) { if (visita >= 0) para(); return ficha(h.id); }
  ficha(null); if (modo === 'planta') { const s = suelo(); if (s && cerca(...s) > .25) { planta(false); px = s[0]; py = s[1]; const e = ESTANCIAS.reduce((a, b) => Math.hypot(a.x - px, a.y - py) < Math.hypot(b.x - px, b.y - py) ? a : b); [yaw, pit] = mira(e.m); } return; }
  if (h.z < .1 && h.n.y > .5) { if (visita >= 0) para(); ir(h.x, h.y); } };
lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
lienzo.addEventListener('wheel', e => { e.preventDefault(); if (modo === 'planta') orb.d = Math.max(5, Math.min(28, orb.d * (1 + Math.sign(e.deltaY) * .08))); else { if (visita >= 0) para(); paso = null; avanza(-Math.sign(e.deltaY) * .22, 0); } sucio = 2; }, {passive: false});
const TEC = {ArrowUp: 'w', w: 'w', ArrowDown: 's', s: 's', a: 'a', d: 'd', ArrowLeft: 'l', ArrowRight: 'r', q: 'l', e: 'r'};
addEventListener('keydown', e => { if (e.key === 'Escape') { ficha(null); abre(false); } if (e.ctrlKey || e.metaKey || e.altKey || (document.activeElement !== document.body && document.activeElement !== lienzo)) return; const t = TEC[e.key] || TEC[e.key.toLowerCase()]; if (t) { e.preventDefault(); tecla.add(t); if (visita >= 0) para(); paso = null; } });
addEventListener('keyup', e => { const t = TEC[e.key] || TEC[e.key.toLowerCase()]; if (t) tecla.delete(t); }); addEventListener('blur', () => tecla.clear());
function avanza(f, l) { const s = Math.sin(yaw), c = Math.cos(yaw), dx = -s * f + c * l, dy = c * f + s * l, ok = (x, y) => cerca(x, y) > .22 && !cruza(px, py, x, y); if (ok(px + dx, py + dy)) { px += dx; py += dy; } else if (ok(px + dx, py)) px += dx; else if (ok(px, py + dy)) py += dy; }

/* ---------- etiquetas con el nombre ---------- */
const EQ = new Map(); for (const m of MUEBLES) { const b = document.createElement('button'); b.textContent = m.nombre; b.tabIndex = -1; b.onclick = () => ficha(m.id); $('etq').append(b); EQ.set(m.id, b); }
const pv = new T.Vector3();
function etiqueta() { const w = lienzo.clientWidth, h = lienzo.clientHeight, puestas = []; for (const m of [...M.values()].sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))) { const b = EQ.get(m.id); const d = Math.hypot(m.x - px, m.y - py); let ok = etiquetas && m.on && m.id !== sel && (modo === 'planta' ? w > 600 : d < 6 && d > .5 && !cruza(px, py, m.x, m.y));
    if (ok) { pv.copy(V(m.x, m.y, m.id === 'sinnerlig' ? 2.12 : m.plano ? .02 : Math.min(m.alto + .06, modo === 'planta' ? 9 : 1.9))).project(cam); const x = (pv.x + 1) / 2 * w, y = (1 - pv.y) / 2 * h - 26, a = m.nombre.length * 8.2 + 18; ok = pv.z < 1 && x > a / 2 && x < w - a / 2 && y > 80 && y < h - 90 && !puestas.some(p => Math.abs(p[0] - x) < (p[2] + a) / 2 + 3 && Math.abs(p[1] - y) < 27);
      if (ok) { puestas.push([x, y, a]); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } } b.hidden = !ok; } }

/* ---------- bucle ---------- */
function medida() { const w = vista.clientWidth, h = vista.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = modo === 'planta' ? 42 : w < h ? 82 : 72; cam.updateProjectionMatrix(); sucio = 2; }
new ResizeObserver(medida).observe(vista); medida();
let t0 = performance.now();
function pinta3d(t) { const dt = Math.min(.1, (t - t0) / 1000); t0 = t;
  if (modo === 'pie') {
    if (tecla.size) { const v = 1.9 * dt; avanza((tecla.has('w') - tecla.has('s')) * v, (tecla.has('d') - tecla.has('a')) * v); yaw += (tecla.has('l') - tecla.has('r')) * 1.7 * dt; fin = null; sucio = 2; }
    if (paso) { let v = vel * dt; while (paso.length && v > 0) { const [x, y] = paso[0], d = Math.hypot(x - px, y - py); if (d <= v) { px = x; py = y; v -= d; paso.shift(); } else { if (fin && d > .1 && (paso.length > 1 || d > 1.6)) yaw += dif(yaw, rumbo(px, py, x, y)) * Math.min(1, dt * 4.5); px += (x - px) / d * v; py += (y - py) / d * v; v = 0; } } if (!paso.length) paso = null; sucio = 2; }
    if (fin && (!paso || (paso.length === 1 && Math.hypot(paso[0][0] - px, paso[0][1] - py) <= 1.6))) { const [y, p] = mira(fin), a = dif(yaw, y), b = p - pit, k = Math.min(1, dt * 4.5); yaw += a * k; pit += b * k; sucio = 2; if (!paso && Math.abs(a) < .004 && Math.abs(b) < .004) fin = null; }
    if (visita >= 0 && !paso && !fin) { espera += dt; yaw += Math.sin(espera * .9) * .05 * dt; sucio = 2; if (espera > 3.2) { espera = 0; if (++visita >= VIS.length) { para(); dice('Fin de la visita. Ahora pon y quita muebles en la lista.'); } else estancia(VIS[visita]); } }
    cam.position.copy(V(px, py, OJO)); cam.rotation.set(pit, yaw, 0, 'YXZ');
  } else { const c = V(6.3, 2.0, 0), k = Math.max(1, 1.45 / cam.aspect); cam.position.set(c.x + Math.sin(orb.az) * Math.cos(orb.el) * orb.d * k, Math.sin(orb.el) * orb.d * k, c.z + Math.cos(orb.az) * Math.cos(orb.el) * orb.d * k); cam.lookAt(c); }
  if (sucio > 0) { sucio--; cam.updateMatrixWorld(); R.render(E, cam); etiqueta(); } }
estancia('salon', true); pinta(); R.setAnimationLoop(pinta3d);
$('carga').style.opacity = 0; setTimeout(() => $('carga').remove(), 550);
dice(tactil ? 'Desliza para mirar y toca el suelo para caminar.' : 'Arrastra para mirar y haz clic en el suelo para caminar.', 7000);
window.__recorrido = {M, estancia, planta, pon, ruta, cam, R, E, ficha, donde: () => ({px, py, yaw, pit, modo, paso, visita})};
