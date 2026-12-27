// Loads the downloaded box art and console models, one script file at a time, when first needed.
const ASSETS = (() => {
  const base = document.currentScript.src.replace(/[^/]*$/, ''), files = {}, art = {}, models = {}, state = {};
  const script = path => files[path] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + path; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + path)); document.head.append(s); });
  const pending = [];
  return {
    addCovers(p, o) { for (const k in o) { const im = new Image(); im.src = o[k][0]; pending.push(im.decode().then(() => { art[p + '|' + k] = { im, band: !!o[k][1] }; }, () => {})); } },
    addModel(n, b64) { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); pending.push(new Promise(ok => new GLTFLoader().parse(a.buffer, '', g => { models[n] = g.scene; ok(); }, e => { console.warn(n, e); ok(); }))); },
    // 'ready' once settled, also after a failure: the drawn cover or model then takes its place
    want(kind, n) { const k = kind + '/' + n; if (!state[k]) { state[k] = 'loading'; script(k + '.js').then(() => Promise.all(pending)).catch(e => console.warn(e)).then(() => { state[k] = 'ready'; }); } return state[k] === 'ready'; },
    art: (p, t) => art[p + '|' + t], model: n => models[n],
    credits: [
      ['Playstation 3', 'Smoggybeard', 'BY-NC-SA', 'd3eb52c6cf144601a52c99f9be78dfec'], ['Playstation 4', 'Smoggybeard', 'BY-NC-SA', 'd4d72667ee8244a194b2416ff6de84b7'],
      ['PlayStation 2 Slim', 'Alvaroxidis', 'BY', 'c9094975e93144ad9507306f2d970451'], ['Sony PSP', 'strov', 'BY', 'dca89d10ec304d0cab76837750df7761'],
      ['XBox 360 (Black)', 'Rob Bryant, Jr', 'BY', 'f65ac4721fd34dd8a8b63adfa712f5b8'], ['Xbox 360', 'K_L_I_T_Z_K_E', 'BY', '016f5e139f0b4115abea6ac20e7da139'],
      ['Xbox One', 'Darren.Hogan', 'BY-NC', '8866e33768e84b27b69e07abcde8a593'], ['Xbox Series S', 'Qwaffi', 'BY', 'a4b50904fe8a407fa1c1ed2a652d8c94'], ['Xbox', 'rubikreef', 'BY', '6ded51a4060d49198bc80ed5403718ff'],
      ['Wii', 'lonkreborn', 'BY', 'de002df1771144e2ba2eef5b2f6c1fb9'], ['nintendo Switch OLED', 'Amvall.Vall', 'BY', '353d01e89fe04f2f9fc9908359e20ca4'],
      ['Nintendo DS Lite', 'Cianon', 'BY', 'ca529eb7208746e89b7a28fd2246659d'], ['Game Boy Color', 'pagesm', 'BY', '277998bca398436faaece92470d93372'], ['Lain Li PC Case', 'BigBeans1048', 'BY-NC', '01c658e1f7f34a0b9e99ab45b987206b'],
    ],
  };
})();
