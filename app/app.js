{
const $ = id => document.getElementById(id);
const HUES = { ps3:['#1b2f6e','#3fa7d6','#d14a5a'], x360:['#0d5a2a','#7fd63a','#d8f26a'], ps2:['#101c7a','#3a6cf0','#7fd0ff'], ps1:['#3a3f5c','#8d9fd0','#e0b25a'], ps4:['#0a2f80','#2f8cf0','#8fd0ff'], psp:['#2a2350','#8a6ad8','#5fd0e0'], wii:['#0c5a78','#5fd0f0','#e6f8ff'], switch:['#7a0f1c','#ff4b45','#35c8ea'], ds:['#4a4f57','#c4ced6','#ff8a5a'], gbc:['#3b1f80','#9a6af0','#7fe0a0'], xbox:['#0f4a12','#5fc42a','#d0ff5a'], xone:['#1b3a1b','#3f9a3a','#a8e6a0'], xs:['#3a4a4a','#a8c4c0','#7fe36a'], pc:['#5a2a10','#e0862a','#f5d23a'] };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = COLLECTION; let tl = false; try { tl = localStorage.getItem('currency') === 'tl'; } catch {}
const money = v => tl ? Math.round(v * TL_RATE).toLocaleString('en-US') + ' TL' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: v && v < 100 ? 2 : 0, maximumFractionDigits: v < 100 ? 2 : 0 });
const sum = a => a.reduce((s, x) => s + x.v, 0), copies = p => p.games.reduce((s, g) => s + g.q, 0);
const plural = (n, a) => `${n} ${a}${n === 1 ? '' : 's'}`;
const counts = p => [p.consoles.length && plural(p.consoles.length, 'console'), copies(p) && plural(copies(p), 'game')].filter(Boolean).join(' and ');
const TOTAL = sum(P.flatMap(p => [...p.consoles, ...p.games])), ALLG = P.reduce((s, p) => s + copies(p), 0), ALLC = P.reduce((s, p) => s + p.consoles.length, 0);

// view state: home (platforms) > room (one platform) > inspect (one item)
const S = { view: 'home', p: 0, row: 'consoles', c: 0, g: 0, open: false, disc: -1, flip: false, on: false, t0: 0 };
const plat = () => P[S.p], list = () => plat()[S.row], idx = () => S.row === 'consoles' ? S.c : S.g, item = () => list()[idx()];
const setIdx = i => S.row === 'consoles' ? S.c = i : S.g = i;

/* ---------- photos of the owner's own covers, kept in this browser ---------- */
const photos = {}; let idb;
const key = (p, g) => p.id + '|' + g.t;
const saved = [], dbReady = new Promise(done => { try { const r = indexedDB.open('collection-covers', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onerror = () => done(); r.onsuccess = () => { idb = r.result; const c = idb.transaction('p').objectStore('p').openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return Promise.all(saved).then(done); const im = new Image(), id = k.key; im.src = k.value; saved.push(im.decode().then(() => { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); photos[id] = cv; }, () => {})); k.continue(); }; c.onerror = () => done(); }; } catch { done(); } });

/* ---------- scene ---------- */
let R, scene, cam, aurora, floor, glow, veil, home = [], room = null, W = innerWidth, H = innerHeight, free = { x: 0, y: 0, w: 1, h: 1 };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const FOV = 32, TAN = Math.tan(FOV * Math.PI / 360);
function initGL() {
  R = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(FOV, 1, .1, 80);
  // studio reflections: a dark room with a few soft boxes
  const e = new THREE.Scene(), sb = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = new THREE.Color('#2c353c'); sb('#ffffff', 7, 9, 3, 0, 9, 3); sb('#dcecff', 5, 2, 9, -9, 2, 3); sb('#f4f6ff', 4.5, 2.4, 9, 9, 2, 3); sb('#ffffff', 1.6, 14, 1, 0, 4, 10); sb('#cfe4ff', 2.2, 12, 2, 0, 1, 11); sb('#8090a0', .8, 20, 20, 0, -8, 0);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(e, .03).texture;
  const key = new THREE.DirectionalLight('#fff', 1.6), rim = new THREE.DirectionalLight('#dbe9ff', 1.3); key.position.set(-3, 6, 8); rim.position.set(5, 5, -5); scene.add(key, rim, new THREE.HemisphereLight('#dfefff', '#2c363c', .9));
  aurora = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { t: { value: 0 }, asp: { value: 1 }, A: { value: new THREE.Color() }, B: { value: new THREE.Color() }, C: { value: new THREE.Color() }, dim: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `precision highp float;varying vec2 u;uniform float t,asp,dim;uniform vec3 A,B,C;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){vec2 p=vec2(u.x*asp,u.y);vec3 c=mix(A*.10+vec3(.008,.014,.022),A*.30+vec3(.01,.015,.025),smoothstep(0.,.75,u.y));
      vec2 g=floor(p*150.);float s=h(g);c+=step(.9965,s)*smoothstep(.45,.9,u.y)*(.25+.35*sin(t*1.5+s*900.));
      for(int i=0;i<4;i++){float f=float(i);float y=.40+f*.075+.10*sin(p.x*1.25+t*.16+f*1.9)+.045*sin(p.x*3.3-t*.23+f*2.6);float d=u.y-y;
      float k=smoothstep(-.05,.09,d)*exp(-max(d,0.)*(4.6-f*.5));float r=.62+.24*sin(p.x*(17.+f*5.)+sin(u.y*4.+t*.4)*1.2+f*4.+t*.35)+.14*sin(p.x*(43.+f*9.)-t*.5);
      vec3 q=mix(mix(B,A,min(1.,d*2.2)),C,.35*f/3.*smoothstep(.0,.25,d));c+=q*k*r*(.40-f*.045);}
      c*=mix(.35,1.,smoothstep(.0,.42,u.y));c*=dim;c+=(h(u*931.+fract(t))-.5)/200.;gl_FragColor=vec4(pow(max(c,0.),vec3(.4545)),1.);}` }));
  shelf = new THREE.Mesh(new THREE.BoxGeometry(24, .035, 2.6), new THREE.MeshPhysicalMaterial({ color: '#cfe6f2', transparent: true, opacity: .13, roughness: .1, clearcoat: 1, depthWrite: false })); shelf.visible = false; scene.add(shelf);
  aurora.frustumCulled = false; aurora.renderOrder = -10; scene.add(aurora);
  const radial = (stops) => { const x = new THREE.CanvasTexture(COVERS.make(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, k]) => g.addColorStop(o, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); })); x.colorSpace = THREE.SRGBColorSpace; return x; };
  glow = new THREE.MeshBasicMaterial({ map: radial([[0, 'rgba(255,255,255,.55)'], [.35, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  shade = new THREE.MeshBasicMaterial({ map: radial([[0, 'rgba(0,0,0,.8)'], [.5, 'rgba(0,0,0,.42)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, toneMapped: false });
  veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: '#03060a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); veil.renderOrder = 5; veil.visible = false; scene.add(veil);
}
let shade;
// One selectable thing in the scene, moving smoothly to its target
function holder(kind, i, data, p) { const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin); g.userData = { kind, i }; const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shade), gl = new THREE.Mesh(sh.geometry, glow.clone()); sh.rotation.x = gl.rotation.x = -Math.PI / 2; g.add(gl, sh); gl.renderOrder = -2; sh.renderOrder = -1; scene.add(g);
  return { kind, i, data, p, g, spin, sh, gl, pos: v3(), yaw: 0, pitch: 0, s: 1, vis: 1, first: true, obj: null, openT: 0 }; }
const ready = h => h.kind === 'game' ? ASSETS.want('covers', h.p.id) : !MODELS.file(h.data.model) || ASSETS.want('models', MODELS.file(h.data.model));
function build(h) { if (h.obj) return; h.obj = h.kind === 'game' ? MODELS.game(h.data, h.p.id, photos[key(h.p, h.data)]) : MODELS.console(h.data, h.ghost); h.spin.add(h.obj); const u = h.obj.userData, z = u.size; const m = h.kind === 'game' ? 1 : (h.fit || 2) / Math.max(z.x, z.y * 1.12, z.z * .85); h.norm = m; h.obj.scale.setScalar(m); const y = -z.y * m / 2 - .01, w = Math.max(z.x, z.z) * m; h.sh.position.y = y - .015; h.sh.scale.set(z.x * m * 1.5 + .3, Math.max(z.z * m * 1.7, .6), 1); h.gl.position.y = y - .03; h.gl.scale.set(w * 2.6 + 1, w * 1.9 + 1, 1); h.gl.material.color.set(HUES[h.p.id][1]); }
function drop(h) { if (!h.obj) return; h.top = undefined; h.spin.remove(h.obj); MODELS.dispose(h.obj); h.obj = null; }
const GHOST = { ps4: 'ps4', xbox: 'xbox', ds: 'ds', gbc: 'gbc', pc: 'pc' };
function buildHome() { P.forEach((p, i) => { const c = p.consoles[p.id === 'x360' ? 3 : p.id === 'ps3' ? 1 : 0]; const h = holder('platform', i, c ? { ...c, boxed: 0 } : { model: GHOST[p.id], light: 'ok' }, p); if (!c) h.ghost = HUES[p.id][1]; h.fit = 2.5; home.push(h); }); }
function buildRoom() { closeRoom(); const p = plat(); room = { p, consoles: p.consoles.map((c, i) => { const h = holder('console', i, c, p); h.fit = 2; return h; }), games: p.games.map((g, i) => holder('game', i, g, p)) }; }
function closeRoom() { if (!room) return; for (const h of [...room.consoles, ...room.games]) { drop(h); h.gl.material.dispose(); scene.remove(h.g); } room = null; }

const shelfY = .28; let shelf;
const camT = { y: .1, z: 8 }; let camF = true;
const sgn = Math.sign, ab = Math.abs;
function layout() {
  const fh = free.h / H, asp = free.w / free.h, dist = (needH, needW) => Math.max(needH / (2 * TAN * fh), needW / (2 * TAN * fh * asp));
  const inH = S.view === 'home';
  for (const h of home) { let d = h.i - S.p; const n = P.length; if (d > n / 2) d -= n; if (d < -n / 2) d += n; const a = ab(d), k = sgn(d); h.vis = inH && a < 5 ? 1 : 0; h.pos.set(d ? k * (2.55 + (a - 1) * 1.75) : 0, 0, d ? -1.5 - a * .75 : 0); h.s = 1; h.focus = d === 0; h.turn = d ? -k * .25 : 0; h.pitch = .16; }
  if (inH) { camT.y = 0; camT.z = dist(3.5, 3.5); }
  if (room) {
    const both = room.consoles.length && room.games.length;
    for (const row of ['consoles', 'games']) { const cur = row === 'consoles' ? S.c : S.g, act = S.row === row, y0 = both ? (row === 'consoles' ? 1.22 : -1.12) : 0;
      for (const h of room[row]) { const d = h.i - cur, a = ab(d), k = sgn(d), C = row === 'consoles'; h.focus = act && !d; h.vis = !inH && a < (C ? 5 : 9) ? 1 : 0;
        h.pos.set(d ? k * (C ? 2.15 + (a - 1) * 1.75 : 1.32 + (a - 1) * .5) : 0, y0, (d ? (C ? -.9 - a * .3 : -.75 - a * .1) : .1) - (act ? 0 : 1.1)); if (C && both) h.pos.y = shelfY + .02 + (h.obj ? h.obj.userData.size.y * h.norm / 2 + .06 : .8); h.turn = C ? (d ? -k * .2 : 0) : d ? -k * .98 : 0; h.pitch = C ? .14 : 0; h.s = 1;
        if (S.view === 'inspect') { h.vis = h.focus ? 1 : h.vis; } } }
    if (!inH) { camT.y = both ? (S.row === 'consoles' ? .28 : -.18) : 0; camT.z = both ? dist(4.75, 3.3) : dist(3, 3); }
  }
}
function layoutInspect() { const h = room?.[S.row][idx()]; if (!h?.obj) return; const u = h.obj.userData, z = u.size, m = h.norm, fh = free.h / H, asp = free.w / free.h; const op = h.kind === 'game' && S.open ? 1 : 0; const w = (h.kind === 'game' ? z.x * (1 + op * 1.12) + op * .1 : Math.hypot(z.x, z.z)) * m, hh = (h.kind === 'game' ? z.y : z.y * 1.05 + z.z * .3) * m; const D = Math.max(hh * 1.18 / (2 * TAN * fh), w * 1.12 / (2 * TAN * fh * asp)) + z.z * m / 2; const zp = 2.4; h.pos.set(op ? z.x * m * .53 : 0, camT.y, zp); camT.z = zp + D / zoom; h.vis = 1; h.turn = 0; h.pitch = h.kind === 'game' ? 0 : .12; }

let yaw = 0, pitch = 0, vyaw = 0, zoom = 1, last = 0, T = 0;
const damp = (a, b, k, dt) => reduce ? b : a + (b - a) * (1 - Math.exp(-k * dt));
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; if (!reduce) T += dt;
  const U = aurora.material.uniforms, hue = HUES[plat().id]; U.t.value = T; [U.A, U.B, U.C].forEach((c, i) => c.value.lerp(tmp.set(hue[i]), reduce ? 1 : 1 - Math.exp(-3 * dt)));
  const ins = S.view === 'inspect'; layout(); if (ins) layoutInspect();
  U.dim.value = damp(U.dim.value, ins ? .6 : 1, 5, dt);
  cam.position.y = camF ? camT.y : damp(cam.position.y, camT.y, 6, dt); cam.position.z = camF ? camT.z : damp(cam.position.z, camT.z, 6, dt); camF = false;
  veil.position.set(0, camT.y, 1.4); veil.material.opacity = damp(veil.material.opacity, ins ? .88 : 0, 7, dt); veil.visible = veil.material.opacity > .01;
  shelf.visible = !!(room?.consoles.length && room?.games.length) && S.view !== 'home'; shelf.position.set(0, shelfY - .02, damp(shelf.position.z, S.row === 'consoles' ? -.5 : -1.5, 9, dt));
  let budget = 1;
  for (const h of [...home, ...(room ? [...room.consoles, ...room.games] : [])]) {
    const near = h.vis > 0; if (near && !h.obj && ready(h) && (h.focus || budget-- > 0)) { build(h); h.g.position.copy(h.pos); h.g.position.y -= reduce ? 0 : .6; h.sc = .6; }
    if (!near && h.kind === 'game' && h.obj && ab(h.i - S.g) > 14) drop(h);
    h.sc = damp(h.sc ?? .6, near ? 1 : 0, near ? 8 : 14, dt); h.g.visible = h.sc > .02 && !!h.obj; if (!h.g.visible) continue;
    h.g.scale.setScalar(Math.max(.001, h.sc)); h.g.position.set(damp(h.g.position.x, h.pos.x, 9, dt), damp(h.g.position.y, h.pos.y, 9, dt), damp(h.g.position.z, h.pos.z, 9, dt));
    const u = h.obj.userData, me = ins && h.focus, sway = !me && h.focus && !reduce ? Math.sin(T * .7) * (h.kind === 'game' ? .1 : .22) : 0;
    h.yaw = damp(h.yaw, (h.kind === 'game' ? 0 : u.yaw) + h.turn + sway + (me ? yaw : 0), me ? 14 : 8, dt); h.pt = damp(h.pt ?? 0, h.pitch + (me ? pitch : 0), me ? 14 : 8, dt); h.spin.rotation.set(h.pt, h.yaw, 0);
    h.sh.visible = !me; h.gl.visible = !me; h.gl.material.opacity = damp(h.gl.material.opacity, h.focus ? .85 : .12, 6, dt); h.g.renderOrder = 0;
    if (h.kind === 'game') { h.openT = damp(h.openT, me && S.open ? 1 : 0, 5, dt); u.open(h.openT); u.discs.forEach((d, i) => { const out = me && S.disc === i, b = d.userData.home, z = h.obj.userData.size; d.position.set(damp(d.position.x, out ? -z.x * .3 : b.x, 7, dt), damp(d.position.y, out ? 0 : b.y, 7, dt), damp(d.position.z, out ? 1.1 : b.z, 7, dt)); d.rotation.y = damp(d.rotation.y, out ? (S.flip ? Math.PI : 0) + (reduce ? 0 : Math.sin(T * .9) * .35) : 0, 6, dt); }); }
    else { const on = me ? S.on : h.data.light === 'ok' || h.data.light === 'warn' && h.data.model !== 'ps2'; MODELS.lights(u, h.data, on, me ? (performance.now() - S.t0) / 1000 : 9); }
    if (h.top !== me) { h.top = me; h.obj.traverse(o => { o.renderOrder = me ? 10 : 0; }); }
  }
  if (ins && !drag) { yaw += vyaw * dt; vyaw *= Math.exp(-4 * dt); }
  R.render(scene, cam); pads();
}
const tmp = new THREE.Color();
function resize() { W = innerWidth; H = innerHeight; R.setSize(W, H, false); cam.aspect = W / H; aurora.material.uniforms.asp.value = W / H; measure(); }
function measure() { const r = $('info').getBoundingClientRect(), side = S.view === 'inspect' && W >= 900, top = document.querySelector('header').offsetHeight; free = side ? { x: 0, y: top, w: r.left + 30, h: H - top - 24 } : { x: 0, y: top, w: W, h: Math.max(H * .3, r.top + 34 - top) }; const ny = S.view === 'inspect' ? (side ? '' : free.y + free.h - 78 + 'px') : free.y + free.h * .46 - 28 + 'px'; $('prev').style.top = $('next').style.top = ny; cam.setViewOffset(W, H, W / 2 - (free.x + free.w / 2), H / 2 - (free.y + free.h / 2), W, H); }

/* ---------- words on screen ---------- */
const DARKMSG = { ylod: 'Yellow, then blinking red: how a PS3 shows a fatal power or graphics fault.', rrod: 'The centre light turns red: the false overheating error.', glod: 'Green light on, but it never boots.', dead: 'Nothing happens. It cannot power on until this is fixed.', warn: 'Powers on, but not fully healthy.', ok: 'Powers on. No faults in your list.' };
const POWER = { 'PlayStation 3 CECHA01': 'Shown as yellow, then blinking red. Your list does not say what it really does.', 'PSP-2006': 'Shown dark. With the AC fuse blown it cannot take power from the charger.' };
const li = (t, c = '') => `<li class="${c}">${esc(t)}</li>`, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function inside(g) { if (g.case === 'cart') return ''; const n = COVERS.clean(g.t); let o = ''; if (!g.d.length) o += li('Disc missing', 'no'); const seen = {}; g.d.forEach(d => seen[d] = (seen[d] || 0) + 1); for (const d in seen) o += li((g.repro ? 'Reproduction disc' : g.case === 'ds' ? 'Game card' : 'Disc') + (seen[d] > 1 ? ` x${seen[d]}` : '') + (g.wrong ? `: ${d}` : ''), g.wrong || g.rot || g.repro ? 'odd' : ''); if (g.wrong) o = li(`${n} disc missing`, 'no') + o;
  o += { full: li('Manual'), none: li('Manual missing', 'no'), half: li('Half of the manual', 'odd'), card: li('Registration card only, no manual', 'odd'), thin: li('Thin leaflet, thick manual missing', 'odd'), wrong: li(`Manual for ${g.mt}`, 'odd') }[g.m]; o += g.noCover ? li('Cover paper missing', 'no') : li(g.repro || g.reproBox ? 'Reproduction cover' : 'Cover', g.repro || g.reproBox ? 'odd' : ''); return o; }
const fact = (k, v, c = '') => `<div class="${c}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
const btn = (id, t, c = '', dis) => `<button id="${id}" class="${c}"${dis ? ' disabled' : ''}>${t}</button>`;
let waiting = 0;
function hud() {
  const v = S.view, p = plat(), hue = HUES[p.id]; document.body.classList.toggle('inspect', v === 'inspect'); document.documentElement.style.setProperty('--hue', p.id === 'ps3' ? '#6cc4ea' : p.id === 'xs' ? '#a8d8c8' : hue[1] === '#3a6cf0' ? '#86a8ff' : hue[1]);
  $('back').hidden = v === 'home'; $('title').textContent = v === 'home' ? 'My game collection' : p.name; $('sub').textContent = v === 'home' ? `${ALLG} games, ${ALLC} consoles` : counts(p) + (W < 640 ? '' : `, about ${money(sum([...p.consoles, ...p.games]))}`);
  $('usd').setAttribute('aria-pressed', !tl); $('tl').setAttribute('aria-pressed', tl); const both = p.consoles.length && p.games.length; $('tabs').hidden = v !== 'room' || !both;
  $('tabC').textContent = `Consoles (${p.consoles.length})`; $('tabG').textContent = `Games (${copies(p)})`; $('tabC').setAttribute('aria-pressed', S.row === 'consoles'); $('tabG').setAttribute('aria-pressed', S.row === 'games');
  let n, s, f = '', ins = '', note = '', a = '', bad = false;
  if (v === 'home') { n = p.name; s = (counts(p) || 'Empty') + (p.consoles.length || p.id === 'pc' ? '' : '. You have no console for these yet'); f = fact('Value', money(sum([...p.consoles, ...p.games])), 'big') + fact('Whole collection', money(TOTAL)); a = btn('enter', 'Open shelf', 'go'); }
  else { const x = item(), G = S.row === 'games'; n = x.t; s = x.s; bad = G ? !!(x.wrong || x.empty || x.rot || x.repro) : x.light !== 'ok'; f = fact('Value', money(x.v), 'big');
    if (v === 'room') a = btn('enter', 'Take a look', 'go');
    else { f += fact('Price from', x.src) + (G ? fact('Priced as', x.as_) : fact('Model', x.code)); note = x.n + (x.xn ? ` Extra in the box: ${x.xn}.` : '');
      if (G) { ins = inside(x); if (x.sealed) a = btn('x', 'Sealed, stays shut', '', true); else if (x.case !== 'cart') { a = btn('open', S.open ? 'Close case' : 'Open case', 'go'); if (S.open && x.d.length) a += btn('disc', S.disc < 0 ? (x.case === 'ds' ? 'Take out card' : 'Take out disc') : S.disc < x.d.length - 1 ? 'Next disc' : x.case === 'ds' ? 'Put card back' : 'Put disc back'); if (S.disc >= 0) { a += btn('flip', 'Flip'); note = `You are holding: ${x.d[S.disc]}. ` + note; } } if (!S.open) a += btn('pic', photos[key(p, x)] ? 'Change cover photo' : 'Use my cover photo'); }
      else { a = btn('power', S.on ? 'Turn off' : 'Press power', 'go'); if (S.on) note = (POWER[x.t] || (x.model === 'switch' ? 'Boots, but the DAT0 fault makes hekate hard to reach.' : x.t.includes('90000') ? 'Powers on, but the disc drive is dead.' : DARKMSG[x.light])) + ' ' + note; } } }
  $('name').textContent = n; $('state').textContent = s; $('state').className = bad ? 'bad' : ''; $('facts').innerHTML = f; $('inside').innerHTML = ins; $('note').textContent = note.trim(); $('acts').innerHTML = a;
  if (v !== 'inspect') $('info').scrollTop = 0; if (R) measure();
  const hash = v === 'home' ? '' : p.id; if (location.hash.slice(1) !== hash) try { history.replaceState(null, '', hash ? '#' + hash : location.pathname + location.search); } catch {}
  window.claude?.hot?.snapshot?.(() => ({ v: S.view, p: plat().id, row: S.row, c: S.c, g: S.g }));
}

/* ---------- moving around ---------- */
const resetHold = () => { S.open = false; S.disc = -1; S.flip = false; S.on = false; yaw = pitch = vyaw = 0; zoom = 1; };
function step(d) { if (S.view === 'home') S.p = (S.p + d + P.length) % P.length; else { const n = list().length, i = Math.min(n - 1, Math.max(0, idx() + d)); if (i === idx()) return; setIdx(i); resetHold(); if (S.view === 'inspect') S.on = false; } hud(); }
function enterRoom(p, row, i) { S.p = p; S.view = 'room'; const q = plat(); S.c = Math.min(1, Math.max(0, q.consoles.length - 1)); S.g = Math.min(5, (q.games.length - 1) >> 1); if (S.g < 0) S.g = 0; S.row = row || (q.consoles.length ? 'consoles' : 'games'); if (i !== undefined) setIdx(i); resetHold(); if (R) buildRoom(); hud(); }
function enter() { if (S.view === 'home') enterRoom(S.p); else if (S.view === 'room') { S.view = 'inspect'; resetHold(); if (S.row === 'games') yaw = -.35; hud(); } else if (S.row === 'consoles') { S.on = !S.on; S.t0 = performance.now(); hud(); } else toggleOpen(); }
function toggleOpen() { const x = item(); if (x.sealed || x.case === 'cart') return; if (S.open) { S.disc = -1; S.flip = false; } S.open = !S.open; yaw = pitch = vyaw = 0; hud(); }
function nextDisc() { const n = item().d.length; if (!S.open || !n) return; S.disc = S.disc < n - 1 ? S.disc + 1 : -1; S.flip = false; hud(); }
function back() { if (S.view === 'inspect') { if (S.disc >= 0) S.disc = -1; else if (S.open) S.open = false; else { S.view = 'room'; resetHold(); } } else if (S.view === 'room') { S.view = 'home'; closeRoom(); } hud(); }
function setRow(r) { if (S.view !== 'room' || !plat()[r].length || S.row === r) return; S.row = r; hud(); }
const run = { enter, back, open: toggleOpen, disc: nextDisc, flip() { S.flip = !S.flip; }, power: enter, pic() { $('photo').value = ''; $('photo').click(); }, prev: () => step(-1), next: () => step(1), tabC: () => setRow('consoles'), tabG: () => setRow('games'), find: openFind, closeFind: () => $('finder').close(), usd: () => cur(false), tl: () => cur(true) };
const cur = t => { tl = t; try { localStorage.setItem('currency', t ? 'tl' : 'usd'); } catch {} hud(); results(); };
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && run[b.id]) { run[b.id](); if (['acts', 'tabs'].includes(b.parentNode?.id) || !b.isConnected) (document.getElementById(b.id) || $('gl')).focus({ preventScroll: true }); } });
addEventListener('keydown', e => { if ($('finder').open || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, onB = document.activeElement?.tagName === 'BUTTON'; const m = { ArrowLeft: () => step(-1), ArrowRight: () => step(1), ArrowUp: () => S.view === 'inspect' ? pitch = Math.min(1.2, pitch + .2) : setRow('consoles'), ArrowDown: () => S.view === 'inspect' ? pitch = Math.max(-1.2, pitch - .2) : setRow('games'), Escape: back, Backspace: back, '/': openFind, Home: () => step(-idx()), End: () => step(999) }; if (k === 'Enter' && !onB) { e.preventDefault(); return enter(); } if (S.view === 'home' && (k === 'Home' || k === 'End')) return; if (m[k]) { e.preventDefault(); m[k](); } });
let drag = null; const cv = $('gl'), ptrs = new Map(); let pinch = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, acc: 0, moved: false }; vyaw = 0; pinch = 0; cv.focus({ preventScroll: true }); });
cv.addEventListener('pointermove', e => { if (!drag) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size > 1) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = Math.min(3, Math.max(.7, zoom * d / pinch)); pinch = d; drag.moved = true; return; } const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) drag.moved = true; if (!drag.moved) return; if (S.view === 'inspect') { yaw += dx * .009; pitch = Math.min(1.3, Math.max(-1.3, pitch + dy * .007)); vyaw = dx * .4; } else { drag.acc += dx; const st = S.view === 'room' && S.row === 'games' ? 46 : 110; while (ab(drag.acc) > st) { step(-sgn(drag.acc)); drag.acc -= sgn(drag.acc) * st; } } });
const up = e => { ptrs.delete(e.pointerId); if (!drag) return; const d = drag; drag = null; if (!d.moved && e.type === 'pointerup') tap(e.clientX, e.clientY); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
let wacc = 0; cv.addEventListener('wheel', e => { e.preventDefault(); if (S.view === 'inspect') { zoom = Math.min(3, Math.max(.7, zoom * Math.exp(-e.deltaY * .0012))); return; } wacc += ab(e.deltaX) > ab(e.deltaY) ? e.deltaX : e.deltaY; if (ab(wacc) > 60) { step(sgn(wacc)); wacc = 0; } }, { passive: false });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tap(x, y) { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, cam); const ins = S.view === 'inspect', pool = S.view === 'home' ? home : ins ? [room[S.row][idx()]] : [...room.consoles, ...room.games]; let best = null; for (const h of pool) { if (!h.g.visible) continue; const hit = ray.intersectObject(h.spin, true)[0]; if (hit && (!best || hit.distance < best.d)) best = { d: hit.distance, h, o: hit.object }; } if (!best) return ins && S.disc >= 0 ? back() : 0; const { h, o } = best; if (ins) { if (h.kind === 'console') return enter(); let q = o; while (q && q.userData.title === undefined) q = q.parent; if (S.open && q && q.userData.idx !== undefined) { if (S.disc === q.userData.idx) { S.flip = !S.flip; return; } S.disc = q.userData.idx; S.flip = false; return hud(); } if (S.disc >= 0) { S.disc = -1; return hud(); } return toggleOpen(); } if (S.view === 'home') return h.i === S.p ? enter() : (S.p = h.i, hud()); const row = h.kind === 'game' ? 'games' : 'consoles'; if (S.row === row && idx() === h.i) return enter(); S.row = row; setIdx(h.i); hud(); }
// Xbox style pad, where the browser allows it: D-pad or stick, A opens, B goes back, X takes the disc, Y finds
let padT = 0, padWas = []; function pads() { let g; try { g = [...(navigator.getGamepads?.() || [])].find(Boolean); } catch { return; } if (!g) return; const b = g.buttons.map(x => x.pressed), ed = i => b[i] && !padWas[i], now = performance.now(), ax = g.axes[0] || 0, ay = g.axes[1] || 0; if ($('finder').open) { if (ed(1)) $('finder').close(); padWas = b; return; } if (ed(0)) enter(); if (ed(1)) back(); if (ed(2)) nextDisc(); if (ed(3)) openFind(); const l = b[14] || ax < -.6, r = b[15] || ax > .6; if ((l || r) && now - padT > 190) { step(l ? -1 : 1); padT = now; } if (ed(12) || ay < -.7) setRow('consoles'); if (ed(13) || ay > .7) setRow('games'); if (S.view === 'inspect') { yaw += (g.axes[2] || 0) * .05; pitch += (g.axes[3] || 0) * .04; } padWas = b; }

/* ---------- find ---------- */
const FILTERS = { All: () => true, 'Most valuable': x => x.v >= 20, 'Wrong disc': x => x.wrong, 'No disc': x => x.empty, 'Faulty consoles': x => x.model && x.light !== 'ok', Consoles: x => x.model, Reproductions: x => x.repro || x.reproBox, 'My estimates': x => x.src === 'My estimate' }; let filter = 'All';
const ALL = P.flatMap((p, pi) => ['consoles', 'games'].flatMap(row => p[row].map((x, i) => ({ x, p, pi, row, i, k: norm(`${x.t} ${p.name} ${x.s} ${(x.d || []).join(' ')} ${x.code || ''}`) }))));
function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9 ]/g, ''); }
$('credits').innerHTML = ASSETS.credits.map(([t, by, l, id]) => `<li><a href="https://sketchfab.com/3d-models/${id}">${esc(t)}</a> by ${esc(by)}, CC ${l}</li>`).join('');
function openFind() { if (!$('finder').open) $('finder').showModal(); results(); $('q').focus(); }
let shown = []; function results() { const q = norm($('q').value).split(/\s+/).filter(Boolean); shown = ALL.filter(a => FILTERS[filter](a.x) && q.every(w => a.k.includes(w))); if (filter === 'Most valuable') shown.sort((a, b) => b.x.v - a.x.v); $('chips').innerHTML = Object.keys(FILTERS).map(f => `<button data-f="${f}" aria-pressed="${f === filter}">${f}</button>`).join(''); $('count').textContent = shown.length ? `${plural(shown.length, 'result')}, about ${money(sum(shown.map(a => a.x)))}` : 'Nothing matches. Try a shorter word or another filter.'; $('results').innerHTML = shown.map((a, i) => `<li><button data-i="${i}"><b>${esc(a.x.t)}</b><small>${esc(a.p.name)}. ${esc(a.x.s)}</small><i>${money(a.x.v)}</i></button></li>`).join(''); }
$('q').addEventListener('input', results); $('chips').addEventListener('click', e => { const f = e.target.dataset.f; if (f) { filter = f; const s = $('chips').scrollLeft; results(); $('chips').scrollLeft = s; } });
$('results').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const a = shown[b.dataset.i]; if (!R) return; $('finder').close(); enterRoom(a.pi, a.row, a.i); S.view = 'inspect'; if (a.row === 'games') yaw = -.35; hud(); $('gl').focus(); });
$('photo').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const x = item(), p = plat(), u = URL.createObjectURL(f), im = new Image(); im.onerror = () => { $('note').textContent = 'That file could not be read as an image. Try a JPEG or PNG.'; }; im.onload = () => { const [w, h] = MODELS.DIM[x.case], c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * h / w); const s = Math.max(c.width / im.width, c.height / im.height); c.getContext('2d').drawImage(im, (c.width - im.width * s) / 2, (c.height - im.height * s) / 2, im.width * s, im.height * s); URL.revokeObjectURL(u); photos[key(p, x)] = c; try { idb?.transaction('p', 'readwrite').objectStore('p').put(c.toDataURL('image/jpeg', .86), key(p, x)); } catch {} if (room) { const r = room.games[p.games.indexOf(x)]; if (r) drop(r); } hud(); }; im.src = u; });
addEventListener('hashchange', () => { const i = P.findIndex(p => p.id === location.hash.slice(1)); if (i >= 0) { if (S.view === 'home' || i !== S.p) enterRoom(i); } else if (S.view !== 'home') { S.view = 'home'; closeRoom(); hud(); } });

/* ---------- start ---------- */
async function start(d) {
  try { await Promise.race([Promise.all(['800 40px "Saira Condensed"', '700 40px Cinzel', '400 40px "Titan One"', '700 40px Saira'].map(f => document.fonts.load(f)).concat(dbReady)), new Promise(r => setTimeout(r, 2500))]); } catch {}
  try { initGL(); buildHome(); } catch (e) { console.error(e); R = null; $('info').hidden = $('prev').hidden = $('next').hidden = true; hud(); const m = document.createElement('p'); m.id = 'fallback'; m.textContent = 'This browser cannot draw the 3D shelf. The full list still works under Find.'; document.body.append(m); openFind(); return; }
  const i = P.findIndex(p => p.id === (d?.p || location.hash.slice(1))); if (d?.v && d.v !== 'home' && i >= 0) { enterRoom(i, d.row, d[d.row === 'consoles' ? 'c' : 'g'] || 0); if (d.v === 'inspect') S.view = 'inspect'; } else if (!d?.v && i >= 0) enterRoom(i); else if (i >= 0) S.p = i;
  const h = HUES[plat().id], U = aurora.material.uniforms; U.A.value.set(h[0]); U.B.value.set(h[1]); U.C.value.set(h[2]);
  dbReady.then(() => { for (const h of room?.games || []) if (photos[key(h.p, h.data)]) drop(h); hud(); }); // photos may arrive after the first frame
  hud(); resize(); addEventListener('resize', resize); new ResizeObserver(measure).observe($('info')); $('gl').focus({ preventScroll: true }); requestAnimationFrame(frame);
}
const hot = window.claude?.hot; hot?.ready ? hot.ready(start) : start(hot?.data);
window.__shelf = { S, hud, enterRoom, enter, back };
}
