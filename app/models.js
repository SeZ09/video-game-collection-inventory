// All 3D models. 1 unit = 10 cm. Every console sits on y = 0, facing +z.
const MODELS = (() => {
  const T = THREE, cache = {};
  const mat = (color, rough = .5, metal = 0, o = {}) => { const k = [color, rough, metal, JSON.stringify(o)].join(); return cache[k] ||= new T.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...o }); };
  const gloss = (c, o) => mat(c, .16, 0, { clearcoat: 1, clearcoatRoughness: .06, ...o });
  const glass = (c, op, o) => mat(c, .12, 0, { transparent: true, opacity: op, clearcoat: 1, clearcoatRoughness: .08, depthWrite: false, side: T.DoubleSide, ...o });
  const tex = cv => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const own = (g, m) => { (g.userData.trash ||= []).push(m); return m; };
  const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (r, h, n = 40, r2 = r) => new T.CylinderGeometry(r, r2, h, n);
  // rounded rectangle from plain points; repeated points would tear the bevel
  function rr(w, h, r) { r = Math.min(r, w / 2 - .002, h / 2 - .002); const n = r > .15 ? 14 : 6, p = []; [[1, -1, -1], [1, 1, 0], [-1, 1, 1], [-1, -1, 2]].forEach(([x, y, q]) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; p.push(new T.Vector2(x * (w / 2 - r) + Math.cos(a) * r, y * (h / 2 - r) + Math.sin(a) * r)); } }); return new T.Shape(p); }
  const ext = (s, d, b = .02, seg = 3) => { const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 18 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  const front = (w, h, d, r = .06, b = .02) => ext(rr(w, h, r), d, b);             // rounded as seen from the front
  const slab = (w, h, d, r = .1, b = .03) => { const g = ext(rr(w, d, r), h, b); g.rotateX(-Math.PI / 2); return g; }; // rounded as seen from above
  const label = (g, text, w, h, x, y, z, o = {}) => { const m = own(g, new T.MeshBasicMaterial({ map: tex(COVERS.text(text, { w: 512, h: Math.max(32, Math.round(512 * h / w)), ...o })), transparent: true, depthWrite: false, toneMapped: false })); const p = add(g, new T.PlaneGeometry(w, h), m, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0); return p; };
  const pattern = (g, w, h, draw, x, y, z, rx = 0, ry = 0, rz = 0, rough = .6) => add(g, new T.PlaneGeometry(w, h), own(g, new T.MeshStandardMaterial({ map: tex(COVERS.make(512, Math.max(32, Math.round(512 * h / w)), draw)), transparent: true, roughness: rough })), x, y, z, rx, ry, rz);
  const led = (g, geo, x, y, z, part, rx = 0, rz = 0) => { const m = own(g, new T.MeshBasicMaterial({ color: '#222', toneMapped: false })); const o = add(g, geo, m, x, y, z, rx, 0, rz); (g.userData.leds ||= []).push({ m, part }); return o; };
  const holes = (bg, fg, n, circle) => (c, w, h) => { c.clearRect(0, 0, w, h); if (circle) { c.beginPath(); c.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, 7); c.clip(); } c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; const s = w / n; for (let j = 0; j * s * .87 < h + s; j++) for (let i = 0; i <= n; i++) { c.beginPath(); c.arc((i + (j % 2 ? .5 : 0)) * s, j * s * .87, s * .31, 0, 7); c.fill(); } };
  const lines = (bg, fg, n, vert) => (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; for (let i = 0; i < n; i++) vert ? c.fillRect((i + .25) * w / n, 0, w / n * .5, h) : c.fillRect(0, (i + .25) * h / n, w, h / n * .5); };
  const screen = (g, w, h, draw, x, y, z, rx = 0) => { const m = own(g, new T.MeshBasicMaterial({ map: tex(COVERS.make(720, Math.round(720 * h / w), draw)), toneMapped: false })); const p = add(g, new T.PlaneGeometry(w, h), m, x, y, z, rx); (g.userData.screens ||= []).push(m); return p; };
  const switchHome = (c, w, h) => { c.fillStyle = '#2d2d2f'; c.fillRect(0, 0, w, h); const f = ['#e4002b', '#18a0d8', '#f0b31c', '#3aa655', '#7a4fc0']; for (let i = 0; i < 5; i++) { c.fillStyle = f[i]; c.beginPath(); c.roundRect(50 + i * 176, h * .24, 160, 160, 6); c.fill(); c.fillStyle = '#ffffff55'; c.beginPath(); c.arc(130 + i * 176, h * .24 + 80, 44, 0, 7); c.fill(); } c.strokeStyle = '#33e0d8'; c.lineWidth = 5; c.strokeRect(44, h * .24 - 6, 172, 172); for (let i = 0; i < 6; i++) { c.fillStyle = '#48484b'; c.beginPath(); c.arc(170 + i * 76, h * .8, 25, 0, 7); c.fill(); } c.fillStyle = '#ddd'; c.font = '600 20px Saira'; c.fillText('12:27', w - 90, 36); };
  const DARK = mat('#0c0d0f', .6), CHROME = mat('#d5d9dc', .14, 1), GREY = mat('#8b9094', .5);

  const ps2Box = g => { const m = n => own(g, new T.MeshStandardMaterial({ map: tex(COVERS.make(512, n ? 420 : 160, (c, w, h) => { c.fillStyle = COVERS.grad(c, 0, 0, w, h, '#0b1f6a', '#1d56c8', '#0b1a55'); c.fillRect(0, 0, w, h); if (n) { c.fillStyle = '#101215'; c.beginPath(); c.roundRect(w * .24, h * .44, w * .52, h * .2, 8); c.fill(); c.fillStyle = '#2a2d33'; c.fillRect(w * .24, h * .53, w * .52, 4); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 48px Saira'; c.fillText('PlayStation 2', w / 2, h * .28); c.font = '500 24px Saira'; c.fillText('SCPH-75004', w / 2, h * .82); } })), roughness: .35 })); const s = m(0); add(g, box(2.9, 2.2, .8), [s, s, s, s, m(1), s], .2, 1.1, -1.35, 0, -.12); };
  const B = {
    psone(g) {
      const P = mat('#dcdcd8', .42), P2 = mat('#c6c6c2', .5);
      add(g, slab(1.93, .33, 1.44, .5, .09), P, 0, .185, 0);
      add(g, cyl(.64, .05, 64, .67), P, 0, .37, -.1); add(g, new T.TorusGeometry(.67, .008, 8, 80), mat('#8f8f8c', .7), 0, .353, -.1, Math.PI / 2);
      add(g, cyl(.16, .02, 48), P2, 0, .398, -.1);
      for (const s of [-1, 1]) add(g, cyl(.115, .04, 40), P2, s * .72, .36, .4);
      for (const s of [-1, 1]) { add(g, front(.46, .1, .1, .03, .01), DARK, s * .36, .13, .7); add(g, front(.42, .045, .1, .01, .005), DARK, s * .36, .24, .695); }
      label(g, 'PS one', .42, .13, 0, .402, .22, { rx: -Math.PI / 2, fg: '#5a5c60' });
      led(g, box(.05, .012, .02), .72, .383, .55, 'power');
    },
    ps2(g, o) {
      const P = mat('#222429', .45), P2 = mat('#2c2f34', .4), G = gloss('#0d0e10');
      add(g, slab(2.3, .27, 1.52, .05, .025), P, 0, .145, 0); add(g, slab(1.66, .035, 1.36, .05, .012), P2, -.26, .29, -.04); add(g, box(.018, .02, 1.36), DARK, .6, .285, -.04);
      for (let i = 0; i < 9; i++) add(g, box(.44, .012, .03), DARK, .88, .283, -.58 + i * .09);
      add(g, box(2.24, .012, .02), DARK, 0, .2, .755);
      for (const x of [-.82, -.34]) { add(g, front(.38, .085, .06, .03, .008), DARK, x, .1, .745); add(g, front(.36, .032, .06, .008, .004), DARK, x, .225, .745); }
      for (const x of [.12, .3]) add(g, box(.045, .12, .04), DARK, x, .12, .75);
      add(g, cyl(.045, .03, 24), G, .98, .285, .52); add(g, cyl(.045, .03, 24), G, .8, .285, .52);
      label(g, 'PS2', .52, .17, -.3, .312, -.02, { rx: -Math.PI / 2, fg: '#4f86ff', size: 150 });
      led(g, box(.05, .02, .02), .98, .18, .757, 'power');
      if (o.boxed) ps2Box(g);
    },
    ps3(g, o) {
      const P = gloss('#121317'), S = mat('#23252a', .45), tr = o.trim ? CHROME : mat('#6f7478', .4, .7);
      const s = new T.Shape(); s.moveTo(-1.56, .05); s.lineTo(1.56, .05); s.lineTo(1.6, .6); s.quadraticCurveTo(1.58, .74, 1.38, .8); s.quadraticCurveTo(0, 1.06, -1.38, .8); s.quadraticCurveTo(-1.58, .74, -1.6, .6); s.closePath();
      add(g, ext(s, 2.74, .04, 4), P); add(g, box(3.02, .42, .04), S, 0, .33, 1.36); add(g, box(3.2, .022, .03), tr, 0, .56, 1.375);
      add(g, box(1.34, .05, .03), DARK, .62, .67, 1.365); add(g, box(1.42, .012, .034), tr, .62, .71, 1.367); add(g, box(1.42, .012, .034), tr, .62, .63, 1.367);
      const n = o.trim ? 4 : 2; for (let i = 0; i < n; i++) add(g, box(.13, .05, .03), mat('#3b3f44', .4, .6), -1.3 + i * .22, .2, 1.375); if (o.trim) add(g, box(.7, .24, .02), gloss('#0c0d10'), .95, .33, 1.382);
      pattern(g, 2.5, .5, lines('#050506', '#1a1b1f', 40, true), -1.61, .36, 0, 0, -Math.PI / 2);
      label(g, 'PLAYSTATION 3', 1.75, .2, .5, .985, .35, { rx: -Math.PI / 2 + .02, fg: '#c9ced3', size: 70 });
      led(g, box(.09, .02, .02), 1.36, .5, 1.385, 'power'); led(g, box(.09, .02, .02), 1.16, .5, 1.385, 'eject');
      for (const x of [-1.3, 1.3]) add(g, box(.3, .04, 2), DARK, x, .02, 0);
    },
    psp1(g, o, slim) {
      const D = slim ? .19 : .23, P = gloss(slim ? '#101114' : '#07080a'), k = new T.Group(); k.position.y = .47; k.rotation.x = -.16; g.add(k); k.userData = g.userData;
      add(k, front(1.7, .74, D, .31, .05), P); const z = D / 2;
      add(k, front(1.02, .6, .012, .02, .003), gloss('#020304'), 0, .01, z);
      screen(k, .955, .54, (c, w, h) => { c.fillStyle = COVERS.grad(c, 0, 0, w, h, slim ? '#3a1b52' : '#0b3f6e', slim ? '#8a4b9a' : '#2f9fd0', '#0a1c38'); c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff55'; for (let i = 0; i < 9; i++) { c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * .62 + Math.sin(x / 110 + i * .28) * 46 + i * 5); c.stroke(); } c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { c.globalAlpha = i === 2 ? 1 : .55; const s = i === 2 ? 44 : 30; c.fillRect(110 + i * 92 - s / 2, h * .34 - s / 2, s, s); } c.globalAlpha = 1; c.font = '600 26px Saira'; c.textAlign = 'center'; c.fillText('Game', 294, h * .34 + 58); }, 0, .01, z + .008);
      const b = mat('#1b1c20', .4); add(k, front(.2, .06, .03, .02, .008), b, -.66, .1, z); add(k, front(.06, .2, .03, .02, .008), b, -.66, .1, z); add(k, cyl(.055, .035, 28), mat('#33353a', .6), -.64, -.16, z, Math.PI / 2);
      ['#58c08a', '#e06a6a', '#6a8fe0', '#d98ac0'].forEach((c, i) => { const a = i * Math.PI / 2, x = .66 + Math.sin(a) * .09, y = .1 + Math.cos(a) * .09; add(k, cyl(.038, .03, 24), b, x, y, z, Math.PI / 2); add(k, new T.TorusGeometry(.017, .004, 6, 20), mat(c, .5), x, y, z + .017); });
      for (let i = 0; i < 7; i++) add(k, front(.07, .024, .015, .01, .003), b, -.36 + i * .12, -.326, z);
      for (const s of [-1, 1]) add(k, front(.4, .07, D * .8, .03, .01), glass('#aebfcc', .35), s * .55, .345, 0);
      if (!slim) add(k, new T.TorusGeometry(.27, .014, 10, 60), CHROME, 0, 0, -z);
      add(g, slab(.8, .05, .5, .1, .02), mat('#1a1c20', .5), 0, .03, .02); add(g, box(.5, .3, .04), mat('#1a1c20', .5), 0, .15, -.17, -.3);
      led(k, box(.02, .05, .01), .83, -.08, z - .06, 'power');
    },
    psp2(g, o) { B.psp1(g, o, true); },
    x360(g, o) {
      const c = o.black ? '#1a1b1f' : o.worn ? '#d4cbb4' : '#eceeec', P = o.black ? mat(c, .38) : mat(c, .42, 0, { clearcoat: .3 }), Q = o.black ? gloss('#101114') : mat(o.worn ? '#ddd5c2' : '#f7f8f6', .35, 0, { clearcoat: .5 });
      const prof = (w, h, q) => { const s = new T.Shape(); s.moveTo(-w, -h); s.lineTo(w, -h); s.quadraticCurveTo(w - q, 0, w, h); s.lineTo(-w, h); s.quadraticCurveTo(-w + q, 0, -w, -h); return s; };
      const k = new T.Group(); k.position.y = 1.6; g.add(k); k.userData = g.userData;
      add(k, ext(prof(.42, 1.545, .17), 2.5, .03), P, 0, 0, -.04); add(k, ext(prof(.4, 1.5, .17), .07, .025), Q, 0, 0, 1.235);
      const ty = .42; add(k, front(.2, 1.5, .035, .02, .008), o.chrome ? CHROME : Q, -.1, ty, 1.275); add(k, box(.012, 1.5, .02), DARK, .015, ty, 1.272); add(k, front(.05, .16, .03, .02, .008), CHROME, .12, ty - .62, 1.27);
      const ry = -.78; add(k, cyl(.2, .03, 48), mat('#b9bdbf', .3, .6), 0, ry, 1.27, Math.PI / 2); add(k, cyl(.12, .045, 40), CHROME, 0, ry, 1.275, Math.PI / 2);
      for (let i = 0; i < 4; i++) led(k, new T.RingGeometry(.135, .188, 16, 1, i * Math.PI / 2 + .09, Math.PI / 2 - .18), 0, ry, 1.291, 'q' + i);
      add(k, box(.1, .34, .015), DARK, .02, -1.2, 1.27);
      for (const s of [-1, 1]) for (const y of [-1.05, 1.05]) pattern(k, 1.9, .66, holes(o.black ? '#1a1b1f' : o.worn ? '#c4baa2' : '#d9dcd9', o.black ? '#000' : '#6f7674', 34), s * (.395 - .012), y, -.1, 0, s * Math.PI / 2, 0);
      if (o.hdd) { add(k, front(.7, .34, 1.7, .1, .04), o.hdd === 'black' ? mat('#0f1012', .4) : mat('#9ea3a5', .42), 0, 1.68, -.25); add(k, front(.42, .03, .5, .02, .005), CHROME, 0, 1.86, .1); label(k, o.hdd === 'black' ? '120GB' : '20GB', .34, .1, 0, 1.68, .605, { fg: o.hdd === 'black' ? '#cfd3d6' : '#3b4043' }); }
      if (o.worn) pattern(k, .72, 2.9, (c2, w, h) => { const r = COVERS.seedOf('falcon'); for (let i = 0; i < 46; i++) { c2.strokeStyle = i % 3 ? 'rgba(90,76,52,.5)' : 'rgba(255,255,255,.6)'; c2.lineWidth = 1 + r() * 2.5; const x = r() * w, y = r() * h; c2.beginPath(); c2.moveTo(x, y); c2.lineTo(x + (r() - .5) * 150, y + (r() - .5) * 110); c2.stroke(); } }, 0, 0, 1.296);
      add(g, slab(.9, .05, 2.3, .06, .02), o.black ? DARK : GREY, 0, .03, 0);
    },
    x360s(g) {
      const P = gloss('#141518'), k = new T.Group(); k.position.y = 1.42; g.add(k); k.userData = g.userData;
      const s = new T.Shape(); s.moveTo(-.37, -1.35); s.lineTo(.37, -1.35); s.lineTo(.3, -.35); s.lineTo(.3, .35); s.lineTo(.37, 1.35); s.lineTo(-.37, 1.35); s.lineTo(-.3, .35); s.lineTo(-.3, -.35); s.closePath();
      add(k, ext(s, 2.6, .03), P); add(k, box(.02, 2.6, .02), CHROME, -.12, 0, 1.305); add(k, box(.012, 1.45, .02), DARK, .02, .35, 1.302);
      add(k, cyl(.17, .03, 48), CHROME, .02, -.78, 1.3, Math.PI / 2); add(k, cyl(.135, .035, 48), gloss('#15171a'), .02, -.78, 1.302, Math.PI / 2); led(k, new T.RingGeometry(.055, .085, 40), .02, -.78, 1.322, 'centre');
      for (let i = 0; i < 4; i++) led(k, new T.RingGeometry(.142, .166, 16, 1, i * Math.PI / 2 + .12, Math.PI / 2 - .24), .02, -.78, 1.318, 'p' + i);
      for (const d of [-1, 1]) { pattern(k, 1.15, 1.15, holes('#101215', '#000', 26, true), d * .345, .78, .3, 0, d * Math.PI / 2 , 0); pattern(k, 1.9, .5, lines('#101215', '#000', 50, true), d * .345, -1, -.1, 0, d * Math.PI / 2); }
      add(g, slab(.76, .06, 2.3, .04, .02), DARK, 0, .04, 0);
    },
    xone(g) {
      const M = mat('#2b2d30', .65), G = mat('#121315', .45);
      add(g, front(1.655, .77, 2.7, .02, .015), M, -.835, .45, 0); add(g, front(1.655, .77, 2.7, .02, .015), G, .835, .45, 0);
      add(g, box(1.1, .035, .02), DARK, -.86, .5, 1.352); add(g, box(3.32, .014, .02), mat('#3a3d40', .4, .6), 0, .23, 1.352);
      pattern(g, 1.55, 2.6, lines('#0a0b0c', '#26282b', 46), .835, .838, 0, -Math.PI / 2); label(g, 'XBOX ONE', .6, .1, -1.25, .33, 1.354, { fg: '#8b9094' });
      led(g, new T.RingGeometry(.05, .085, 32), 1.4, .47, 1.356, 'power'); for (const x of [-1.2, 1.2]) add(g, box(.5, .06, 2.2), DARK, x, .035, 0);
    },
    xss(g) {
      const W = mat('#f1f2f1', .5), k = new T.Group(); k.position.y = 1.42; g.add(k); k.userData = g.userData;
      add(k, front(.65, 2.75, 1.5, .03, .02), W); for (const s of [1]) { add(k, cyl(.64, .02, 80), mat('#0b0c0d', .7), s * .325, .5, 0, 0, 0, Math.PI / 2); pattern(k, 1.22, 1.22, holes('#141517', '#000', 24, true), s * .337, .5, 0, 0, s * Math.PI / 2); }
      add(k, box(.09, .16, .01), DARK, .12, -1.0, .752); led(k, new T.RingGeometry(.045, .075, 32), .17, 1.12, .754, 'power'); add(k, cyl(.03, .01, 20), GREY, .17, -.8, .752, Math.PI / 2);
      for (let i = 0; i < 9; i++) add(k, box(.4, .01, .05), DARK, 0, 1.372, -.55 + i * .13); add(g, slab(.6, .05, 1.3, .1, .015), DARK, 0, .03, 0);
    },
    wii(g) {
      const P = gloss('#15161a'), k = new T.Group(); k.position.y = .98; k.rotation.x = -.1; g.add(k); k.userData = g.userData;
      add(k, front(.44, 1.57, 2.1, .03, .02), P); add(k, box(.05, .98, .02), DARK, -.05, .1, 1.055); led(k, box(.018, 1.0, .02), -.09, .1, 1.052, 'slot'); led(k, box(.018, 1.0, .02), -.01, .1, 1.052, 'slot');
      add(k, front(.07, .07, .02, .02, .005), mat('#24272b', .4), .12, .66, 1.056); led(k, box(.04, .012, .01), .12, .6, 1.06, 'power'); add(k, front(.07, .07, .02, .02, .005), mat('#24272b', .4), .12, -.62, 1.056); label(k, 'Wii', .22, .12, -.05, -.62, 1.062, { fg: '#aab1b6' });
      // GameCube covers are missing, so the sockets are open on top
      for (let i = 0; i < 4; i++) { add(k, cyl(.085, .02, 32), mat('#2b2e33', .6), 0, .788, .72 - i * .24); add(k, cyl(.062, .024, 32), DARK, 0, .789, .72 - i * .24); add(k, box(.05, .025, .03), mat('#55595e', .5), 0, .79, .72 - i * .24); }
      for (let i = 0; i < 2; i++) add(k, box(.26, .012, .07), mat('#000', .9), 0, .789, -.28 - i * .17); pattern(k, 1.2, .5, lines('#0b0c0e', '#000', 24, true), -.222, -.35, 0, 0, -Math.PI / 2);
      add(g, slab(.62, .12, 1.9, .06, .03), mat('#85898d', .35, .5), 0, .07, -.05);
    },
    switch(g) {
      const k = new T.Group(); k.position.y = .6; k.rotation.x = -.2; g.add(k); k.userData = g.userData;
      add(k, front(1.73, 1.02, .14, .03, .02), mat('#141518', .45)); add(k, front(1.68, .97, .01, .03, .002), gloss('#020203'), 0, 0, .07);
      screen(k, 1.55, .87, switchHome, 0, 0, .078);
      const joy = (s, col) => { const sh = new T.Shape(); sh.moveTo(0, -.51); sh.lineTo(.12, -.51); sh.quadraticCurveTo(.36, -.51, .36, -.2); sh.lineTo(.36, .2); sh.quadraticCurveTo(.36, .51, .12, .51); sh.lineTo(0, .51); sh.closePath(); const j = new T.Group(); j.position.x = s * .87; if (s < 0) j.rotation.y = Math.PI; k.add(j); add(j, ext(sh, .15, .025), mat(col, .5)); const z = s * .08, q = mat('#17181b', .5), y0 = s < 0 ? .24 : -.1; const st = add(j, cyl(.075, .06, 32, .06), q, .17, y0, z, Math.PI / 2); add(j, cyl(.095, .012, 32), DARK, .17, y0, z - s * .012, Math.PI / 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; add(j, cyl(.036, .025, 24), q, .17 + Math.cos(a) * .078, (s < 0 ? -.06 : .22) + Math.sin(a) * .078, z, Math.PI / 2); } add(j, box(.06, .016, .02), q, .07, .4, z); if (s > 0) add(j, box(.016, .06, .02), q, .07, .4, z); add(j, box(.05, .05, .02), q, .14, -.3, z); };
      joy(-1, '#0091c4'); joy(1, '#e8221c');
      add(g, slab(1.3, .05, .5, .1, .02), mat('#1c1e22', .5), 0, .03, 0); add(g, box(1, .34, .04), mat('#1c1e22', .5), 0, .18, -.16, -.32);
    },
    // Ghosts: platforms you own games for but no console
    ps4(g) { const s = new T.Shape(); s.moveTo(-1.38, 0); s.lineTo(1.38, 0); s.lineTo(1.38, .53); s.lineTo(-1.38, .53); s.closePath(); const G = ext(s, 2.9, .01, 1), a = G.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + (a.getY(i) - .26) * .5); add(g, G, DARK, 0, .05, 0); add(g, box(2.76, .03, .02), DARK, 0, .32, 1.5); add(g, box(.02, .54, 2.8), DARK, .3, .32, 0); },
    xbox(g) { add(g, slab(3.2, .8, 2.6, .1, .06), DARK, 0, .45, 0); for (const r of [.68, -.68]) add(g, box(3.7, .16, .5), DARK, 0, .9, 0, 0, r); add(g, cyl(.42, .24, 40), DARK, 0, .94, 0); for (let i = 0; i < 4; i++) add(g, cyl(.14, .06, 24), DARK, -1.1 + i * .4, .3, 1.3, Math.PI / 2); add(g, box(1.3, .2, .04), DARK, .7, .62, 1.3); },
    ds(g) { const k = new T.Group(); k.rotation.y = .1; g.add(k); add(k, slab(1.33, .11, .74, .08, .02), DARK, 0, .1, .2); add(k, box(.62, .02, .46), DARK, 0, .165, .2); add(k, cyl(.05, .02, 20), DARK, .5, .165, .15); add(k, front(1.33, .74, .1, .08, .02), DARK, 0, .54, -.26, -.28); add(k, box(.62, .46, .02), DARK, 0, .55, -.2, -.28); },
    gbc(g) { add(g, front(.78, 1.33, .27, .08, .04), DARK, 0, .72, 0, -.1); add(g, box(.62, .56, .02), DARK, 0, 1.02, .12, -.1); add(g, box(.2, .06, .03), DARK, -.2, .52, .17, -.1); add(g, box(.06, .2, .03), DARK, -.2, .52, .17, -.1); for (const [x, y] of [[.13, .48], [.28, .55]]) add(g, cyl(.05, .03, 24), DARK, x, y, .17, Math.PI / 2 - .1); },
    pc(g) { add(g, front(1.1, 2.4, 2.3, .04, .02), DARK, 0, 1.25, 0); add(g, box(.02, 2, 1.9), DARK, -.56, 1.3, 0); for (const y of [.65, 1.3, 1.95]) { add(g, new T.TorusGeometry(.27, .03, 8, 40), DARK, 0, y, 1.16); add(g, cyl(.08, .03, 24), DARK, 0, y, 1.16, Math.PI / 2); } },
  };
  // Downloaded models (see credits in assets.js). yaw turns the front to +z; size is the longest side.
  const FILE = { ps3: 'ps3', ps2: 'ps2', psp1: 'psp', psp2: 'psp', x360: 'x360', x360s: 'x360s', xone: 'xone', xss: 'xss', wii: 'wii', switch: 'switch', ps4: 'ps4', ds: 'ds', gbc: 'gbc', xbox: 'xbox', pc: 'pc' };
  const SPEC = { ps3: [Math.PI / 2, 3.25], ps2: [-Math.PI / 2, 2.3], psp: [0, 1.7], x360: [0, 3.09], x360s: [-Math.PI / 2, 2.7], xone: [0, 3.33], xss: [0, 2.75], wii: [0, 2.16], switch: [0, 2.42], ps4: [0, 3.05], ds: [0, 1.5], gbc: [0, 1.33], xbox: [0, 3.2], pc: [0, 4.6] };
  // drops every triangle above a height (0 to 1): takes the hard drive off the 360
  function shave(w, cut) {
    w.updateMatrixWorld(true); const b = new T.Box3().setFromObject(w), top = b.min.y + (b.max.y - b.min.y) * cut, v = new T.Vector3(), rest = [];
    w.traverse(o => { if (!o.isMesh) return; const G = o.geometry.clone(), P = G.attributes.position, I = G.index, k = [], n = I ? I.count : P.count, hi = i => v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).y > top; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j); if (!t.some(hi)) k.push(...t); } G.setIndex(k); o.geometry = G; if (!k.length) rest.push(o); });
    rest.forEach(o => o.removeFromParent());
  }
  function realConsole(g, c) {
    const f = FILE[c.model], src = ASSETS.model(f); if (!src) return false;
    const [yaw, size] = SPEC[f], o = src.clone(true), w = new T.Group(); w.add(o); g.add(w); w.rotation.y = yaw;
    const part = {}; o.traverse(x => { if (!x.isMesh) return; part[x.name] = x; x.material = own(g, x.material.clone()); x.material.envMapIntensity = f === 'xss' || f === 'x360' && !c.black ? .7 : 1.15; if (f === 'xss' && x.material.color.r > .5) x.material.color.set('#c2c4c3'); });
    if (f === 'psp') for (const n in part) if (/ground/.test(n)) part[n].removeFromParent();
    if (f === 'xone' || f === 'ps3' || f === 'ps2') for (const n in part) if (part[n].material.metalness > .6 && !/Chrome|Metal/.test(part[n].material.name)) part[n].material.metalness = .3;
    const paint = (names, color, rough = .4, metal = 0) => { for (const n of names) if (part[n]) Object.assign(part[n].material, { map: null, roughness: rough, metalness: metal }).color.set(color); };
    const O = (...a) => a.map(i => 'Object_' + i);
    if (f === 'x360') {
      const body = c.black ? '#1c1d21' : c.worn ? '#a39a82' : '#b9bcbb', face = c.black ? '#202126' : c.worn ? '#ada48d' : '#c3c6c4', cr = c.black ? .35 : .45;
      paint(Object.keys(part), body, cr); paint(O(8), face, cr); paint(O(22, 6, 4, 5), c.black ? '#101114' : c.worn ? '#857d69' : '#9a9e9d', .6); paint(O(18), c.chrome ? '#d9dde0' : face, c.chrome ? .16 : .4, c.chrome ? 1 : 0); paint(O(2), '#b9bdbf', .3, .5); paint(O(9, 23, 3, 11, 12), '#c6cacc', .25, .8); paint(O(7), '#8b9094', .4);
      if (!c.hdd) shave(w, .968); else { paint(O(20, 21), c.hdd === 'black' ? '#141518' : '#63686b', .45); paint(O(24), c.hdd === 'black' ? '#3a3d42' : '#a4a9ac', .3, .4); }
    }
    if (f === 'x360s') for (const n in part) { if (/Full/.test(n)) paint([n], '#131417', .2); if (/Green/.test(n)) paint([n], '#24282a', .4); if (/Silve/.test(n)) paint([n], '#7d8286', .25, .8); }
    if (f === 'wii') { paint(Object.keys(part).filter(n => !['Object_18', 'Object_13', 'Object_14', 'Object_15', 'Object_16', 'Object_17'].includes(n)), '#141518', .22); paint(O(30), '#1b1c20', .3); paint(O(42, 52), '#050506', .5); paint(O(13), '#9aa1a6', .4); paint(O(4, 6, 8), '#26292d', .35); }
    if (f === 'switch') { paint(O(5), '#0a9fd0', .5); paint(O(9), '#e8322b', .5); paint(O(3, 4, 7), '#17181b', .45); paint(O(11), '#030304', .08); paint(O(6, 10), '#1c1d21', .5); }
    w.updateMatrixWorld(true); let b = new T.Box3().setFromObject(w), z = b.getSize(new T.Vector3());
    if (f === 'psp') { const e = Math.atan2(z.z, z.y); if (z.z > z.y * .6) w.rotation.x = 0; }
    w.scale.setScalar(size / Math.max(z.x, z.y, z.z)); w.updateMatrixWorld(true); b = new T.Box3().setFromObject(w); const m = b.getCenter(new T.Vector3()); w.position.set(-m.x, -b.min.y, -m.z); w.updateMatrixWorld(true); b = new T.Box3().setFromObject(w); z = b.getSize(new T.Vector3());
    // lights sit where a straight look at the front meets the surface: u, v run 0 to 1 from the lower left
    const ray = new T.Raycaster(), at = (u, v, geo, name) => { ray.set(new T.Vector3(b.min.x + z.x * u, b.min.y + z.y * v, b.max.z + 1), new T.Vector3(0, 0, -1)); const h = ray.intersectObject(w, true)[0]; return led(g, geo, b.min.x + z.x * u, b.min.y + z.y * v, (h ? h.point.z : b.max.z) + .008, name); };
    const W = z.x;
    if (f === 'ps3') { at(.90, .52, box(.09, .022, .012), 'power'); at(.84, .52, box(.09, .022, .012), 'eject'); }
    if (f === 'ps2') at(.93, .62, box(.05, .022, .012), 'power');
    if (f === 'x360') for (let i = 0; i < 4; i++) at(.5, .25, new T.RingGeometry(W * .13, W * .185, 18, 1, i * Math.PI / 2 + .1, Math.PI / 2 - .2), 'q' + i);
    if (f === 'x360s') { const q = Object.values(part).find(x => /Green/.test(x.name)), k = new T.Box3().setFromObject(q), n = k.getCenter(new T.Vector3()); at((n.x - b.min.x) / z.x, (n.y - b.min.y) / z.y, new T.CircleGeometry(.062, 32), 'centre').position.z += .012; g.userData.leds.push({ m: q.material, part: 'ring' }); q.material.dispose(); q.material = own(g, new T.MeshBasicMaterial({ toneMapped: false })); g.userData.leds.at(-1).m = q.material; }
    if (f === 'xone') { const q = Object.values(part).find(x => /Power/.test(x.name)); if (q) { q.material = own(g, new T.MeshBasicMaterial({ toneMapped: false })); (g.userData.leds ||= []).push({ m: q.material, part: 'power' }); } }
    if (f === 'xss') at(.52, .93, new T.RingGeometry(.045, .07, 32), 'power');
    if (f === 'wii') { const q = part.Object_52; if (q) { q.material = own(g, new T.MeshBasicMaterial({ toneMapped: false })); (g.userData.leds ||= []).push({ m: q.material, part: 'slot' }); } at(.35, .955, box(.05, .014, .01), 'power');
      if (!c.ghost) { const y = b.max.y; for (let i = 0; i < 4; i++) { add(g, cyl(.085, .012, 32), mat('#2b2e33', .6), -W * .12, y + .004, z.z * .3 - i * .22); add(g, cyl(.06, .016, 32), mat('#000', .9), -W * .12, y + .005, z.z * .3 - i * .22); add(g, box(.05, .018, .03), mat('#6a6f75', .5), -W * .12, y + .006, z.z * .3 - i * .22); } for (let i = 0; i < 2; i++) add(g, box(.24, .012, .07), mat('#000', .9), -W * .12, y + .004, -z.z * .22 - i * .15); } }
    if (f === 'switch') { const k = new T.Box3().setFromObject(part.Object_11), n = k.getCenter(new T.Vector3()); ray.set(new T.Vector3(n.x, n.y, b.max.z + 1), new T.Vector3(0, 0, -1)); const h = ray.intersectObject(w, true)[0]; screen(g, W * .69, W * .385, switchHome, n.x, b.min.y + z.y * .5, (h ? h.point.z : b.max.z) + .006); }
    if (f === 'psp') { const q = Object.values(part).find(x => /screen/.test(x.name)); if (q) { q.material = own(g, new T.MeshBasicMaterial({ map: q.material.map, toneMapped: false })); (g.userData.screens ||= []).push(q.material); } }
    return true;
  }
  const HOLO = {}, holoMat = c => HOLO[c] ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(c) } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(c,.07+.75*f);}' });
  const NAT = { x360: .62, x360s: .7, xss: .62, wii: .5, pc: .5, ps3: -.42, xone: -.42, ps2: -.42, psone: -.42, switch: -.28, psp1: -.28, psp2: -.28 };
  function console_(c, ghost) {
    const g = new T.Group(), k = new T.Group(); k.userData = g.userData; g.add(k); if (realConsole(k, { ...c, ghost })) { if (c.boxed) ps2Box(k); } else B[c.model](k, c);
    if (ghost) k.traverse(o => { if (!o.isMesh) return; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.material = holoMat(ghost); });
    const b = new T.Box3().setFromObject(k), s = b.getSize(new T.Vector3()), m = b.getCenter(new T.Vector3()); k.position.sub(m); g.userData.size = s; g.userData.yaw = NAT[c.model] ?? -.4;
    return g;
  }
  // LED colours by situation. t in seconds since power was pressed.
  const GR = '#7dff4a', RD = '#ff2a1a', YE = '#ffc21a', OFF = '#1a1c1e', CY = '#59d7ff', WH = '#ffffff';
  function lights(u, c, on, t) {
    if (u.screens) for (const m of u.screens) m.color.set(on && c.light !== 'dead' ? '#ffffff' : '#050506');
    for (const { m, part } of u.leds || []) { let k = OFF; const blink = t % 1 < .55; const L = c.light;
      if (!on) { if (c.model === 'ps3' && part === 'power') k = RD; }
      else if (L === 'dead') k = OFF;
      else if (c.model === 'ps3') k = part !== 'power' ? (L === 'ok' ? '#3aa0ff' : OFF) : L === 'ylod' ? (t < 1.1 ? GR : t < 1.7 ? YE : blink ? RD : OFF) : GR;
      else if (c.model === 'x360') k = part === 'q1' ? GR : OFF;
      else if (c.model === 'x360s') k = part === 'ring' ? (L === 'rrod' ? '#24282a' : L === 'glod' || L === 'ok' ? '#2f8f1e' : OFF) : part === 'centre' ? (L === 'rrod' ? (t < 1.6 ? GR : blink ? RD : OFF) : GR) : OFF;
      else if (c.model === 'wii') k = part === 'slot' ? CY : GR;
      else if (/^x/.test(c.model)) k = WH; else k = GR;
      m.color.set(k); }
  }

  const DIM = { dvd: [1.35, 1.9, .15], bd: [1.35, 1.715, .14], psp: [1.04, 1.77, .14], ds: [1.36, 1.24, .17], jewel: [1.42, 1.25, .105], cart: [1.0, 1.14, .15], big: [2.3, 2.6, .7] };
  const shellMat = (g, p) => g.case === 'jewel' ? glass('#f4f8fa', .2) : g.shell === 'black' ? mat('#121315', .45) : g.shell === 'clear' ? glass('#eef4f6', .34) : p === 'x360' || p === 'xbox' ? glass('#5fae1c', .72) : p === 'ps3' ? glass(g.spine === 'platinum' ? '#e6eaec' : '#e9f2f8', .36) : p === 'ps4' ? glass('#1458c4', .7) : p === 'wii' ? mat('#f3f4f3', .4) : p === 'psp' ? glass('#eef4f6', .34) : p === 'ps2' ? mat('#0d0f16', .4) : g.case === 'big' ? mat('#111214', .5) : mat('#191b1e', .42);
  const paper = (o, cv, r = .32) => own(o, new T.MeshPhysicalMaterial({ map: tex(cv), color: '#c4c4c4', roughness: .55, clearcoat: .3, clearcoatRoughness: .2, envMapIntensity: .55 }));
  let holoTex;
  const holo = () => holoTex ||= tex(COVERS.make(256, 256, c => { const g = c.createConicGradient(.4, 128, 128); ['#c9ced4', '#eef1f4', '#b8a7e6', '#9fe0e6', '#e9f3c0', '#f2c9b0', '#c9ced4', '#8f979f', '#eef1f4', '#a9c8f0', '#d9b8e6', '#c9ced4'].forEach((k, i, a) => g.addColorStop(i / (a.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }));
  function discMesh(title, g, p, own_) {
    const o = new T.Group(), R = g.case === 'psp' ? .3 : .6;
    if (g.case === 'ds') { add(o, front(.35, .33, .038, .02, .008), mat('#22252a', .5)); add(o, new T.PlaneGeometry(.29, .22), own(own_, new T.MeshStandardMaterial({ map: tex(COVERS.manual({ ...g, m: 'full' }, p, .29, .22)) })), 0, .02, .021); o.scale.setScalar(1.7); return o; }
    if (g.case === 'psp') { add(o, front(.64, .65, .042, .2, .01), mat('#e2e5e8', .3)); }
    const m = own(own_, new T.MeshPhysicalMaterial({ map: tex(COVERS.disc(title, g, p, g.rot)), color: '#c9c9c9', roughness: .4, clearcoat: .4, envMapIntensity: .6 })), back = cache.holo ||= new T.MeshPhysicalMaterial({ map: holo(), roughness: .12, metalness: .9 });
    const z = g.case === 'psp' ? .024 : .007; add(o, new T.RingGeometry(R * .125, R, 72), m, 0, 0, z); add(o, new T.RingGeometry(R * .125, R, 72), back, 0, 0, -z, 0, Math.PI); if (g.case !== 'psp') add(o, new T.CylinderGeometry(R, R, .013, 72, 1, true), glass('#dfe8ee', .6), 0, 0, 0, Math.PI / 2);
    return o;
  }
  function gameCase(g, p, photo) {
    const o = new T.Group(), [W, H, D] = DIM[g.case], u = o.userData; u.size = new T.Vector3(W, H, D); u.yaw = 0; u.discs = [];
    const F = cv => paper(o, photo || cv);
    if (g.case === 'cart') { add(o, front(W, H, D, .07, .02), mat('#0c0d0f', .5)); for (let i = 0; i < 5; i++) add(o, box(W * .7, .012, .01), DARK, 0, H * .4 + (i - 2) * .025, D / 2); add(o, new T.PlaneGeometry(W * .82, H * .66), F(COVERS.front(g, p, W * .82, H * .66)), 0, -H * .06, D / 2 + .003); u.open = () => {}; return o; }
    const S = shellMat(g, p), th = .014, rim = (grp, w, h, d, z, skipLeft) => { add(grp, box(w, th, d), S, 0, h / 2 - th / 2, z); add(grp, box(w, th, d), S, 0, -h / 2 + th / 2, z); add(grp, box(th, h, d), S, w / 2 - th / 2, 0, z); if (!skipLeft) add(grp, box(th, h, d), S, -w / 2 + th / 2, 0, z); };
    const back = new T.Group(); o.add(back); add(back, box(W, H, th), S, 0, 0, -D / 2 + th / 2); rim(back, W, H, D * .52, -D / 2 + D * .26, true);
    const bd = g.case === 'bd', pw = bd ? 1.29 : W - .07, ph = bd ? 1.5 : H - .07, oy = bd ? -.055 : 0, jewel = g.case === 'jewel';
    if (!g.noCover) { const m = paper(o, COVERS.back(g, p, pw, ph)); add(back, new T.PlaneGeometry(pw, ph), m, 0, oy, -D / 2 - .003, 0, Math.PI); }
    // inner tray
    const tray = jewel ? mat('#0e0f11', .5) : S.transparent ? mat({ ps3: '#cdd8df', ps4: '#1c57b4', psp: '#cfd6da' }[p] || (g.shell === 'clear' ? '#d3dadd' : '#4c8a1c'), .4, 0, { clearcoat: .3 }) : S;
    const z0 = -D / 2 + D * .2; add(back, box(W - .05, H - .05, th), tray, 0, 0, z0);
    const cy = g.case === 'bd' || g.case === 'dvd' ? -H * .06 : g.case === 'big' ? .3 : 0, cx = jewel ? .08 : .02;
    if (g.case === 'ds') { add(back, front(.66, .64, .02, .03, .004), mat('#0c0d0f', .6), 0, -.1, z0 + .012); }
    else if (g.case !== 'psp') { add(back, new T.TorusGeometry(.62, .012, 8, 72), tray, cx, cy, z0 + .012); add(back, cyl(.07, .05, 28), tray, cx, cy, z0 + .03, Math.PI / 2); for (let i = 0; i < 6; i++) add(back, box(.02, .07, .054), tray, cx + Math.cos(i * 1.047) * .062, cy + Math.sin(i * 1.047) * .062, z0 + .03, 0, 0, i * 1.047 - 1.57); }
    else { add(back, new T.TorusGeometry(.36, .012, 8, 60), tray, 0, -.3, z0 + .012); }
    (g.d || []).forEach((t, i) => { const d = discMesh(t, g, p, o), n = g.d.length, off = n > 1 ? i - (n - 1) / 2 : 0; d.position.set((g.case === 'ds' || g.case === 'psp' ? 0 : cx) + off * .1, (g.case === 'psp' ? -.3 : g.case === 'ds' ? -.1 : cy) - off * .2, z0 + .032 + i * .017); d.userData = { home: d.position.clone(), title: t, idx: i }; back.add(d); u.discs.push(d); });
    // spine, then lid hinged on the far edge of the spine
    const hinge = new T.Group(); hinge.position.set(-W / 2, 0, -D / 2); o.add(hinge); add(hinge, box(th, H, D), S, th / 2, 0, D / 2);
    if (!g.noCover) add(hinge, new T.PlaneGeometry(D * .9, ph), paper(o, COVERS.spine(g, p, D * .9, ph)), -.003, oy, D / 2, 0, -Math.PI / 2);
    const lidJ = new T.Group(); lidJ.position.z = D; hinge.add(lidJ); const lid = new T.Group(); lid.position.x = W / 2; lidJ.add(lid);
    add(lid, box(W, H, th), S, 0, 0, -th / 2); rim(lid, W, H, D * .44, -D * .22, true);
    if (!g.noCover) { add(lid, new T.PlaneGeometry(jewel ? W - .16 : pw, ph), F(COVERS.front(g, p, jewel ? W - .16 : pw, ph)), jewel ? .06 : 0, oy, .003); if (!jewel) add(lid, new T.PlaneGeometry(pw, ph), mat('#e9ebec', .8), 0, oy, -th - .002, 0, Math.PI); }
    else if (!jewel) { const m = own(o, new T.MeshStandardMaterial({ map: tex(COVERS.make(512, 150, (c, w, h) => { c.fillStyle = '#efe7c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#25282c'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 60; do c.font = `600 ${s--}px "Saira Condensed", sans-serif`; while (c.measureText(COVERS.clean(g.t)).width > w * .92); c.fillText(COVERS.clean(g.t), w / 2, h / 2); })), roughness: .9 })); add(lid, new T.PlaneGeometry(W * .8, W * .235), m, 0, H * .22, .004, 0, 0, -.03); }
    if (g.m !== 'none') { const sm = g.m === 'card' ? [.62, .42] : g.m === 'thin' ? [.7, 1] : [1, 1], mw = Math.min(1.2, W - .16) * sm[0], mh = (jewel ? 1.18 : Math.min(1.7, H - .16)) * sm[1], mm = own(o, new T.MeshStandardMaterial({ map: tex(COVERS.manual(g, p, mw, mh)), color: '#cfcfcf', envMapIntensity: .5, roughness: .6, transparent: g.m === 'half', alphaTest: g.m === 'half' ? .5 : 0 })); const y = g.m === 'card' ? -.2 : 0; if (g.m !== 'half') add(lid, box(mw, mh, .018), mat('#f4f3ee', .8), 0, y, -th - .02); add(lid, new T.PlaneGeometry(mw, mh), mm, 0, y, -th - .031, 0, Math.PI); u.manual = true; }
    if (!jewel) for (const y of [.36, -.36]) add(lid, box(.05, .16, .03), S, W / 2 - .05, y * H, -th - .03);
    if (g.sealed) { add(o, box(W + .02, H + .02, D + .02), glass('#ffffff', .12, { roughness: .05 })); add(o, box(W + .024, .03, D + .024), glass('#ffffff', .3), 0, H * .32, 0); }
    u.flatSpine = D; u.open = t => { hinge.rotation.y = -Math.PI / 2 * t; lidJ.rotation.y = -Math.PI / 2 * t; };
    return o;
  }
  function dispose(o) { o.traverse(x => { if (x.geometry) x.geometry.dispose(); for (const m of x.userData.trash || []) { m.map?.dispose(); m.dispose(); } }); }
  return { file: m => FILE[m], console: console_, game: gameCase, lights, dispose, DIM };
})();
