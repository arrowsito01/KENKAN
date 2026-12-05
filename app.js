const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- DISCORD RICH PRESENCE ---------- */
const presence = () => {};                                            // Discord Rich Presence solo existe en la app de escritorio
function presenceFor(id) {
  if (id === 'home') presence({ details: 'En el inicio', state: 'Tenkan ♡', large: 'tenkan', largeText: 'Tenkan' });
  else if (id === 'catalog') presence({ details: 'Explorando el catálogo', state: `${ANIMES.length} anime${ANIMES.length > 1 ? 's' : ''} disponible${ANIMES.length > 1 ? 's' : ''}`, large: 'tenkan', largeText: 'Tenkan' });
  else if (id === 'detail' && anime) presence({ details: `Mirando ${anime.short}`, state: anime.title, large: anime.rpcKey, largeText: anime.title });
}
/* ---------- TEMA DEL ANIME ---------- */
const musicP = {};                                                    // la musica se descarga bajo demanda para que la pagina cargue rapido
function loadMusic(a) {
  if (!a.music) return Promise.resolve(false);
  return musicP[a.id] || (musicP[a.id] = fetch(a.music).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(ab => SFX.stage.load(a.id, ab)).then(() => true)
    .catch(() => { SFX.stage.register(a.id, a.music); return true; }));
}
async function ensureMusic(a) {
  if (!a.music || SFX.stage.has(a.id)) return;
  const t = $('#toast'); t.classList.add('on'); await Promise.race([loadMusic(a), sleep(8000)]); t.classList.remove('on');
}
function animeMusic(on) {
  if (on && anime && anime.music && SFX.stage.has(anime.id)) { SFX.music.pause(); SFX.stage.play(anime.id, anime.musicFade || 8, 0, anime.musicVol || .9); }
  else if (!on) { SFX.stage.stop(1.2); SFX.music.resume(); }
}
/* ---------- NAVEGACION ---------- */
let current = 'home', anime = null, prefetched = false;
function go(id, silent) {
  $$('.view').forEach(v => v.classList.toggle('on', v.id === id));
  $('#top').style.display = (id === 'detail' || id === 'player') ? 'none' : 'flex';
  $$('.nav').forEach(n => n.classList.toggle('on', n.dataset.go === id));
  current = id; if (!silent) SFX.click(); presenceFor(id); if (id === 'catalog' && !prefetched) { prefetched = true; ANIMES.reduce((q, a) => q.then(() => loadMusic(a)), Promise.resolve()); } if (id !== 'player') animeMusic(id === 'detail');
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });
document.addEventListener('mouseover', e => { if (e.target.closest('button,.card:not(.soon)')) SFX.tick(); });
$('#enter').onclick = () => { SFX.chime(); go('catalog', true); };
$('#mute').onclick = e => { e.target.textContent = SFX.toggle() ? '🔇' : '🔊'; };

/* ---------- CATALOGO ---------- */
const grid = $('#grid');
ANIMES.forEach(a => {
  const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--ac', a.theme.a);
  b.innerHTML = `<img src="${a.cover}" alt=""><div class="cap">${a.short}</div>`;
  b.onclick = () => enterAnime(a, b); b.addEventListener('pointerenter', () => loadMusic(a)); grid.append(b);
});
for (let i = 0; i < 2; i++) grid.insertAdjacentHTML('beforeend', '<div class="card soon">Próximamente</div>');

/* ---------- PAGINA DE CADA ANIME (banner, portada, datos) ---------- */
function showAnime(a) {
  anime = a; const d = $('#detail'), t = a.theme;
  d.style.setProperty('--ta', t.a); d.style.setProperty('--tb', t.b); d.style.setProperty('--tc', t.c);
  $('#dbody').innerHTML = `
  ${a.splats ? splatDecor() : ''}<div class="ban"><div class="bi ${a.banner ? '' : 'blur'}" style="background-image:url(${a.banner || a.cover})"></div></div>
  <div class="dwrap"><img class="pic" src="${a.cover}" alt="">
   <div class="txt">${a.logo ? `<img class="tlogo" src="${a.logo}" alt="${a.title}" style="${a.logoH ? 'height:' + a.logoH : ''}">` : `<h2>${a.title}</h2>`}${a.hideJp ? '' : `<div class="jp2">${a.jp}</div>`}
    <div class="tags">${a.genres.map(g => `<b>${g}</b>`).join('')}</div>
    <p>${a.synopsis}</p><small>${a.year} — ${a.info}</small>
    <div class="acts"><button class="btn" id="playbtn">▶ Ver episodio 1</button></div></div></div>
  <div class="eps"><h3>Episodios</h3>${a.episodes.map(e => `<button class="ep" data-n="${e.n}"><em>${e.n}</em>${e.title}</button>`).join('')}</div>`;
  $('#playbtn').onclick = () => play(a.episodes[0]);
  $$('.ep').forEach(b => b.onclick = () => play(a.episodes.find(e => e.n == b.dataset.n)));
  $('#detail').scrollTop = 0; $('#detail').classList.toggle('calm', !!a.calm); $('#detail').classList.toggle('dark', !!a.dark); $('#detail').classList.toggle('neon', !!a.neon); $('#detail').classList.add('enter'); setTimeout(() => $('#detail').classList.remove('enter'), a.calm ? 2400 : 1300);
  go('detail', true);
}
let entering = false;
async function enterAnime(a, card) {
  if (entering) return; entering = true;
  await ensureMusic(a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && a.enterFx === 'logo') return enterLogo(a, card);
  if (!reduce && a.enterFx === 'calm') return enterCalm(a, card);
  if (!reduce && a.enterFx === 'dark') return enterDark(a, card);
  if (!reduce && a.enterFx === 'pop') return enterPop(a, card);
  if (!reduce && a.enterFx === 'paint') return enterPaint(a, card);
  SFX.click();
  if (reduce) { showAnime(a); entering = false; return; }
  const fx = $('#fx'), t = a.theme, r = card.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  fx.style.setProperty('--ta', t.a); fx.style.setProperty('--fbg', t.bg);
  fx.innerHTML = '<div class="dim"></div><div class="rays"></div><img class="cv" alt=""><div class="ring"></div><div class="flash"></div>'; fx.className = 'on';
  const q = s => fx.querySelector(s), cv = q('.cv'), dim = q('.dim'), rays = q('.rays'), ring = q('.ring'), flash = q('.flash');
  cv.src = a.cover; Object.assign(cv.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  card.style.visibility = 'hidden';
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  const dx = W / 2 - (r.left + r.width / 2), dy = H / 2 - (r.top + r.height / 2);
  const s1 = Math.min(H * .66 / r.height, W * .5 / r.width), s2 = Math.max(H * 2.4 / r.height, W * 1.7 / r.width);
  const at = (s, rot) => `translate(${dx}px,${dy}px) scale(${s}) rotate(${rot}deg)`;
  SFX.whoosh();
  A(dim, [{ opacity: 0 }, { opacity: .95 }], { duration: 500 });
  A(rays, [{ opacity: 0, transform: 'rotate(0)' }, { opacity: .5, transform: 'rotate(12deg)' }], { duration: 1800, easing: 'linear' });
  await A(cv, [{ transform: 'translate(0,0) scale(1) rotate(0deg)' }, { transform: at(s1 * 1.1, -6), offset: .7 }, { transform: at(s1, -2) }], { duration: 720, easing: 'cubic-bezier(.3,.9,.3,1)' });
  SFX.riser(.95);                                                      // se va acercando...
  await A(cv, [{ transform: at(s1, -2), boxShadow: `0 0 0 4px ${t.a},0 0 40px ${t.c}` }, { transform: at(s2, 0), boxShadow: `0 0 0 4px ${t.a},0 0 180px ${t.c}` }], { duration: 950, easing: 'cubic-bezier(.75,0,1,.55)' });
  SFX.boom(); document.body.classList.add('shake');                    // ...y PUM
  await A(flash, [{ opacity: 0 }, { opacity: 1 }], { duration: 70, easing: 'linear' });
  showAnime(a); [cv, dim, rays].forEach(x => x.remove());
  A(ring, [{ opacity: 1, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(9)' }], { duration: 750 });
  await A(flash, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
  fx.className = ''; fx.innerHTML = ''; card.style.visibility = ''; entering = false;
  setTimeout(() => document.body.classList.remove('shake'), 100);
}

/* ---------- ENTRADA "TRANQUILA" (rosas, petalos, brillos, libretas y plumas) ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
function floatItem(layer, src, w, kf, d, delay, filter) {
  const im = document.createElement('img'); im.src = src; im.className = 'fl'; im.style.width = w + 'px'; if (filter) im.style.filter = filter; layer.append(im);
  im.animate(kf, { duration: d, delay, fill: 'both', easing: 'linear' });
}
async function enterCalm(a, card) {
  const fx = $('#fx'), t = a.theme, r = card.getBoundingClientRect(), W = innerWidth, H = innerHeight, END = (a.revealAt || 8) * 1000, D = 'assets/komi/';
  fx.style.setProperty('--ta', t.a); fx.style.setProperty('--fbg', t.bg);
  fx.innerHTML = '<div class="dim calm"></div><div class="fly" id="flb"></div><div class="plate"><img alt=""></div><div class="cvw"><img alt=""><div class="shine"></div></div><div class="fly" id="flf"></div><div class="bloom"></div>'; fx.className = 'on';
  const q = s => fx.querySelector(s), dim = q('.dim'), bk = q('#flb'), fr = q('#flf'), plate = q('.plate'), pimg = plate.querySelector('img'), cvw = q('.cvw'), cimg = cvw.querySelector('img'), shine = q('.shine'), bloom = q('.bloom');
  cimg.src = a.cover; pimg.src = a.logo;
  Object.assign(cvw.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  card.style.visibility = 'hidden';
  // composicion final: portada a la izquierda y placa de libreta con el logo a la derecha
  const ch = Math.min(H * .62, 540), cw = ch * 424 / 600, gap = Math.max(24, W * .035), pw = Math.min(W * .36, 560), left0 = (W - (cw + gap + pw)) / 2;
  Object.assign(plate.style, { left: left0 + cw + gap + 'px', width: pw + 'px' });
  const dx = left0 + cw / 2 - (r.left + r.width / 2), dy = H / 2 - (r.top + r.height / 2), sc = ch / r.height;
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.45,0,.2,1)', ...o }).finished;
  const t0 = performance.now(), wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now())), later = (s, fn) => setTimeout(fn, s * 1000);
  // musica desde el clic
  SFX.music.pause(); SFX.stage.play(a.id, 1.6, a.musicStart || 0, .85);
  A(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 1200 });
  A(cvw, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx}px,${dy}px) scale(${sc})` }], { duration: 1900 });
  A(cimg, [{ filter: 'blur(9px) brightness(1.18)' }, { filter: 'blur(0) brightness(1)' }], { duration: 2800, easing: 'ease-out' });   // la portada se va revelando
  // petalos de cerezo y rosas cayendo despacio
  const OFF = [0, .1, .25, .4, .55, .7, .85, .95, 1], OP = [0, 1, 1, 1, 1, 1, 1, 1, 0];
  const fall = (layer, src, w, d, delay, rot, sway, filter) => { const x0 = rnd(-40, W - w / 2), dr = rnd(-170, 170), ph = rnd(0, 6);
    floatItem(layer, src, w, OFF.map((p, i) => ({ offset: p, opacity: OP[i] * (filter ? .92 : 1), transform: `translate(${x0 + dr * p + Math.sin(p * 9 + ph) * sway}px,${-w * 1.3 + (H + w * 2.6) * p}px) rotate(${rot * p}deg)` })), d, delay * 1000, filter); };
  for (let i = 0; i < 30; i++) fall(i % 4 ? bk : fr, D + 'petal.png', rnd(16, 34), rnd(5500, 9000), rnd(0, 5.5), rnd(-260, 260), rnd(25, 65));
  for (let i = 0; i < 9; i++) fall(i % 3 ? bk : fr, D + 'rose.png', rnd(56, 110), rnd(8500, 12000), rnd(.6, 5), rnd(-90, 90), rnd(15, 40), i % 2 ? 'blur(1.2px) drop-shadow(0 4px 6px #8a4f7033)' : '');
  // libretas y plumas flotando hacia arriba desde los lados (detras de la portada)
  const drift = (src, w, delay, d, rotA, rotB, hue) => { const fromL = Math.random() < .5, x0 = fromL ? rnd(W * .03, W * .22) : rnd(W * .78, W * .95), x1 = x0 + rnd(-90, 90), ph = rnd(0, 6);
    floatItem(bk, src, w, OFF.map((p, i) => ({ offset: p, opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0][i], transform: `translate(${x0 + (x1 - x0) * p + Math.sin(p * 7 + ph) * 22}px,${H + w * 1.4 - (H + w * 3) * p}px) rotate(${rotA + (rotB - rotA) * p}deg)` })), d, delay * 1000, `hue-rotate(${hue}deg) drop-shadow(0 6px 8px #5a3f7a33)`); };
  for (let i = 0; i < 5; i++) drift(D + 'notebook.png', rnd(62, 100), rnd(2.8, 4.8), rnd(8000, 10500), rnd(-25, 25), rnd(-40, 40), rnd(-40, 25));
  for (let i = 0; i < 6; i++) drift(D + 'pen.png', rnd(20, 30), rnd(3, 5.2), rnd(7500, 10000), rnd(-60, 60), rnd(-90, 90), rnd(-60, 60));
  // brillos que titilan
  const spark = (x, y, size, delay, dur = rnd(1300, 2400)) => floatItem(fr, D + 'sparkle.png', size, [{ opacity: 0, transform: `translate(${x - size / 2}px,${y - size / 2}px) scale(0) rotate(0deg)` }, { opacity: 1, offset: .5, transform: `translate(${x - size / 2}px,${y - size / 2}px) scale(1) rotate(45deg)` }, { opacity: 0, transform: `translate(${x - size / 2}px,${y - size / 2}px) scale(0) rotate(90deg)` }], dur, delay * 1000);
  for (let i = 0; i < 34; i++) spark(rnd(W * .04, W * .96), rnd(H * .06, H * .94), rnd(16, 42), rnd(.4, 7.4));
  // sonidos suaves
  [.9, 1.8, 2.5, 3.4, 4.3, 5.1, 5.9, 6.5].forEach(s => SFX.twinkle(s)); SFX.rustle(3); SFX.rustle(3.5); SFX.penClick(3.4); SFX.penClick(3.9);
  // brillo que cruza la portada
  await wait(2.4); A(shine, [{ transform: 'translateX(-130%) skewX(-18deg)' }, { transform: 'translateX(260%) skewX(-18deg)' }], { duration: 1300, easing: 'ease-in-out' });
  // placa de libreta + logo escribiendose de izquierda a derecha, con brillos siguiendo el trazo
  await wait(3.6); A(plate, [{ opacity: 0, transform: 'translate(40px,-50%) rotate(3deg)' }, { opacity: 1, transform: 'translate(0,-50%) rotate(1.2deg)' }], { duration: 1100 });
  await wait(4.3); A(pimg, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1900, easing: 'ease-in-out' });
  for (let i = 0; i < 12; i++) later(i * .16, () => spark(left0 + cw + gap + pw * (.1 + .8 * i / 11), H / 2 + rnd(-50, 50), rnd(22, 40), 0, 1200));
  await wait(6.9); A(bloom, [{ opacity: 0 }, { opacity: 1 }], { duration: Math.max(300, END - 6900), easing: 'cubic-bezier(.4,0,.8,.6)' }); SFX.bloom();
  await wait(END / 1000);                                             // aqui aparece la pagina del anime
  showAnime(a); [dim, plate, cvw].forEach(x => x.remove()); card.style.visibility = ''; entering = false; fx.style.pointerEvents = 'none';
  A(bk, [{ opacity: 1 }, { opacity: 0 }], { duration: 2200 }); A(fr, [{ opacity: 1 }, { opacity: 0 }], { duration: 2200 });
  await A(bloom, [{ opacity: 1 }, { opacity: 0 }], { duration: 1500, easing: 'ease-out' });
  await sleep(800); fx.className = ''; fx.innerHTML = ''; fx.style.pointerEvents = '';
}

/* ---------- ENTRADA OSCURA (ojo en la oscuridad, latidos, glitch y cortes) ---------- */
async function enterDark(a, card) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, END = a.revealAt || 10, EY = a.eye || [.5, .5];
  fx.style.setProperty('--ta', t.a);
  fx.innerHTML = '<div class="dim dk"></div><img class="bn" alt=""><div class="spot"></div><div class="glow"></div><div class="fog"><i></i><i></i><i></i></div><div class="cvd"><img class="c0" alt=""><img class="c1" alt=""><img class="c2" alt=""></div><div class="lgd"><img alt=""></div><div class="scan"></div><div class="grain"></div><div class="blackout"></div><div class="rflash"></div>';
  fx.className = 'on';
  const q = s => fx.querySelector(s), dim = q('.dim'), bn = q('.bn'), spot = q('.spot'), glow = q('.glow'), fog = q('.fog'), cvd = q('.cvd'), lgd = q('.lgd'), scan = q('.scan'), blackout = q('.blackout'), rflash = q('.rflash');
  // el banner se ajusta como "cover"; el ojo queda en (ex, ey)
  const bs = Math.max(W / 860, H / 484), dw = 860 * bs, dh = 484 * bs, ox = (W - dw) / 2, oy = (H - dh) / 2, ex = ox + EY[0] * dw, ey = oy + EY[1] * dh;
  bn.src = a.banner; Object.assign(bn.style, { left: ox + 'px', top: oy + 'px', width: dw + 'px', height: dh + 'px', transformOrigin: `${EY[0] * 100}% ${EY[1] * 100}%` });
  Object.assign(spot.style, { left: ex + 'px', top: ey + 'px' }); Object.assign(glow.style, { left: ex + 'px', top: ey + 'px' });
  // portada y logo
  const ch = Math.min(H * .7, 560), cw = ch * 398 / 600, gap = Math.max(28, W * .04), lw = Math.min(W * .36, 520), lh = lw * 447 / 860, left0 = (W - (cw + gap + lw)) / 2;
  cvd.querySelectorAll('img').forEach(i => i.src = a.cover); lgd.querySelector('img').src = a.logo;
  Object.assign(cvd.style, { left: left0 + 'px', top: (H - ch) / 2 + 'px', width: cw + 'px', height: ch + 'px' });
  Object.assign(lgd.style, { left: left0 + cw + gap + 'px', top: H / 2 - lh / 2 + 'px', width: lw + 'px' });
  card.style.visibility = 'hidden';
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'linear', ...o }).finished;
  const t0 = performance.now(), wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now())), later = (s, fn) => setTimeout(fn, s * 1000);
  // musica desde el clic (la cancion empieza muy bajito) + zumbido grave que va creciendo
  SFX.music.pause(); SFX.stage.play(a.id, 2.5, a.musicStart || 0, .85); SFX.drone(END - .6, 0);
  A(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 1300 });
  // niebla roja a la deriva
  [...fog.children].forEach((f, i) => { const x = [-.2, .55, .2][i] * W, y = [-.25, .1, .5][i] * H;
    A(f, [{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: .55, offset: .3, transform: `translate(${x + 40}px,${y - 20}px)` }, { opacity: .45, transform: `translate(${x + 120}px,${y - 60}px)` }], { duration: END * 1000 }); });
  // motas de polvo dorado (guinio a Klimt)
  for (let i = 0; i < 26; i++) { const d = document.createElement('i'), sz = rnd(2, 5), x = rnd(0, W), y = rnd(H * .3, H); d.className = 'dust'; d.style.width = d.style.height = sz + 'px'; fx.insertBefore(d, cvd);
    d.animate([{ transform: `translate(${x}px,${y}px)`, opacity: 0 }, { opacity: .8, offset: .3 }, { transform: `translate(${x + rnd(-40, 40)}px,${y - rnd(120, 260)}px)`, opacity: 0 }], { duration: rnd(4000, 7000), delay: rnd(300, 7000), fill: 'both' }); }
  // ojo en la oscuridad: aparece, late, y la camara se aleja lentamente hasta mostrar el rostro
  A(bn, [{ transform: 'scale(4.5)', opacity: 0 }, { transform: 'scale(4.5)', opacity: 1, offset: .06 }, { transform: 'scale(3.8)', offset: .4 }, { transform: 'scale(1)' }], { duration: 6500, easing: 'ease-in-out' });
  A(spot, [{ transform: 'scale(.28)' }, { transform: 'scale(.36)', offset: .4 }, { transform: 'scale(1.6)', offset: .7 }, { transform: 'scale(14)' }], { duration: 6500, easing: 'ease-in' });
  const pulse = k => A(glow, [{ opacity: 0 }, { opacity: k }, { opacity: 0 }], { duration: 420 });
  [.8, 1.8, 2.7, 3.5, 4.2, 4.8, 5.35, 5.85, 6.3].forEach(b => { SFX.heartbeat(b); later(b, () => pulse(.75)); later(b + .23, () => pulse(.45)); });
  [3.1, 4.4, 5.3].forEach(s => SFX.whisper(1.4, s));
  // a los 6s: el rostro se apaga y la portada parpadea como una luz que falla, con el color separado
  await wait(5.9);
  A(bn, [{ opacity: 1 }, { opacity: .2 }], { duration: 700 }); A(spot, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }); A(scan, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
  await wait(6.2); SFX.glitch(0);
  const flick = (el, dur) => A(el, [{ offset: 0, opacity: 0 }, { offset: .06, opacity: .9 }, { offset: .1, opacity: 0 }, { offset: .2, opacity: .6 }, { offset: .26, opacity: 0 }, { offset: .4, opacity: 1 }, { offset: .46, opacity: .15 }, { offset: .6, opacity: 1 }, { offset: 1, opacity: 1 }], { duration: dur });
  flick(cvd, 1100);
  A(cvd.querySelector('.c1'), [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: .8, offset: .15, transform: 'translateX(-10px)' }, { opacity: .5, offset: .5, transform: 'translateX(-4px)' }, { opacity: 0, transform: 'translateX(0)' }], { duration: 1500 });
  A(cvd.querySelector('.c2'), [{ opacity: 0, transform: 'translateX(12px)' }, { opacity: .8, offset: .15, transform: 'translateX(10px)' }, { opacity: .5, offset: .5, transform: 'translateX(4px)' }, { opacity: 0, transform: 'translateX(0)' }], { duration: 1500 });
  // cortes rojos ("vectores") atravesando la pantalla
  const slash = (ang, y, s) => { later(s - (performance.now() - t0) / 1000, () => {
    const e = document.createElement('i'); e.className = 'slash'; e.style.top = y + 'px'; fx.insertBefore(e, scan); SFX.slash(0);
    A(e, [{ transform: `rotate(${ang}deg) scaleX(0)` }, { transform: `rotate(${ang}deg) scaleX(1)` }], { duration: 90 }); A(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 450 }).then(() => e.remove());
    A(cvd, [{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,2px)' }, { transform: 'translate(5px,-3px)' }, { transform: 'translate(0,0)' }], { duration: 160 }); }); };
  slash(-14, H * .35, 6.7); slash(11, H * .62, 7.05); slash(-6, H * .5, 7.4);
  await wait(7.0); SFX.glitch(0); flick(lgd, 900);
  // tension: la portada "respira" y todo se enrojece
  A(cvd, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], { duration: (END - 7.5) * 1000, delay: 500 });
  await wait(END - .45);                                              // corte a negro: silencio
  SFX.stage.level(.12, .04); blackout.style.opacity = 1;
  await wait(END);                                                    // GOLPE y aparece la pagina del anime
  rflash.style.opacity = 1; SFX.darkHit(0); SFX.stage.level(.7, 1.8);
  showAnime(a); card.style.visibility = ''; entering = false; fx.style.pointerEvents = 'none';
  [dim, bn, spot, glow, fog, cvd, lgd, scan].forEach(x => x.remove()); fx.querySelectorAll('.dust,.slash').forEach(x => x.remove());
  A(rflash, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-out' });
  await A(blackout, [{ opacity: 1 }, { opacity: 0 }], { duration: 1400, delay: 700, easing: 'ease-in' });
  fx.className = ''; fx.innerHTML = ''; fx.style.pointerEvents = '';
}

/* ---------- ENTRADA "LOGO POR PARTES" (Do / It / Yourself / PUM) sincronizada con la cancion ---------- */
async function enterLogo(a, card) {
  const fx = $('#fx'), t = a.theme, r = card.getBoundingClientRect(), W = innerWidth, H = innerHeight, B = a.beats || [1.4, 2.05, 2.7, 3.35];
  fx.style.setProperty('--ta', t.a); fx.style.setProperty('--fbg', t.bg);
  fx.innerHTML = '<div class="dim st"></div><img class="cv" alt=""><div class="lg"></div><div class="ring"></div><div class="flash"></div>'; fx.className = 'on';
  const q = s => fx.querySelector(s), cv = q('.cv'), dim = q('.dim'), lg = q('.lg'), ring = q('.ring'), flash = q('.flash');
  cv.src = a.cover; Object.assign(cv.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  const parts = a.logoSlices.map(([x0, x1]) => { const p = document.createElement('img'); p.className = 'p'; p.src = a.logo;
    p.style.clipPath = `inset(-30% ${100 - x1}% -30% ${x0}%)`; p.style.transformOrigin = `${(x0 + x1) / 2}% 50%`; lg.append(p); return p; });
  card.style.visibility = 'hidden';
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  const t0 = performance.now(), wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now()));
  const dx = W / 2 - (r.left + r.width / 2), dy = H / 2 - (r.top + r.height / 2), s1 = Math.min(H * .5 / r.height, W * .34 / r.width);
  const at = (s, rot) => `translate(${dx}px,${dy}px) scale(${s}) rotate(${rot}deg)`;
  const drop = (p, from) => A(p, [{ opacity: 1, transform: from }, { opacity: 1, transform: 'translate(0,0) rotate(0deg) scale(1)' }], { duration: 430, easing: 'cubic-bezier(.2,1.6,.4,1)' });
  const pulse = () => A(ring, [{ opacity: .9, transform: 'scale(.15)' }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 450 });
  // audio desde 3:04 + golpes de martillo en los tiempos de la cancion
  SFX.music.pause(); SFX.stage.play(a.id, .15, a.musicStart || 0, .9);
  SFX.hammer(B[0]); SFX.hammer(B[1]); SFX.hammer(B[2], true);
  A(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
  A(cv, [{ transform: 'translate(0,0) scale(1) rotate(0deg)' }, { transform: at(s1 * 1.08, -6), offset: .7 }, { transform: at(s1, -3) }], { duration: 760, easing: 'cubic-bezier(.3,.9,.3,1)' });
  await wait(B[0]);                                                   // "Do"
  A(cv, [{ opacity: 1, transform: at(s1, -3) }, { opacity: 0, transform: at(s1 * .5, 18) }], { duration: 380 });
  drop(parts[0], 'translate(-70vw,26vh) rotate(-40deg) scale(2.2)'); pulse();
  await wait(B[1]);                                                   // "It"
  drop(parts[1], 'translate(0,-75vh) rotate(14deg) scale(1.8)'); pulse();
  await wait(B[2]);                                                   // "Yourself!!"
  drop(parts[2], 'translate(70vw,22vh) rotate(20deg) scale(2.2)'); pulse();
  await wait(B[2] + .12); SFX.riser(Math.max(.3, B[3] - B[2] - .2));
  A(lg, [{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }], { duration: Math.max(300, (B[3] - B[2] - .12) * 1000), easing: 'cubic-bezier(.7,0,1,.6)' });
  await wait(B[3]);                                                   // PUM
  SFX.boom(); document.body.classList.add('shake');
  await A(flash, [{ opacity: 0 }, { opacity: 1 }], { duration: 70, easing: 'linear' });
  showAnime(a); [cv, dim, lg].forEach(x => x.remove()); SFX.stage.level(.55, 2.5);
  A(ring, [{ opacity: 1, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(9)' }], { duration: 750 });
  await A(flash, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
  fx.className = ''; fx.innerHTML = ''; card.style.visibility = ''; entering = false;
  setTimeout(() => document.body.classList.remove('shake'), 100);
}

/* ---------- TRANSICION "TALLER" al dar play (tornillos, taladro y martillazo) ---------- */
async function workshop(a, e, midAction) {
  const wx = $('#wx'), g = $('#wxg'), st = $('#wxst'), t = a.theme, cols = [t.a, t.b, t.c, '#fff7dc'], C = 8, R = 5, tiles = [];
  wx.style.setProperty('--ta', t.a); wx.className = 'on'; g.innerHTML = ''; g.style.gridTemplate = `repeat(${R},1fr)/repeat(${C},1fr)`;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const i = document.createElement('i'), b = document.createElement('b'); i.style.background = cols[(r * 3 + c * 2) % 4]; i.append(b); g.append(i);
    tiles.push({ i, b, d: Math.hypot(c - (C - 1) / 2, (r - (R - 1) / 2) * 1.25) });
  }
  $('#wxlg').src = a.logo || a.cover; $('#wxchip').textContent = `Episodio ${e.n}`; st.style.opacity = 0;
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  SFX.music.pause(); SFX.stage.stop(1);
  SFX.drill(.95); SFX.ratchet(10, .08, .05);
  await Promise.all(tiles.map(({ i, b, d }) => {                       // los tornillos se atornillan desde el centro
    A(b, [{ transform: 'rotate(-600deg)' }, { transform: 'rotate(0)' }], { duration: 480, delay: d * 95 });
    return A(i, [{ transform: 'scale(0) rotate(-160deg)' }, { transform: 'scale(1.05) rotate(0)', offset: .8 }, { transform: 'scale(1) rotate(0)' }], { duration: 480, delay: d * 95, easing: 'cubic-bezier(.3,1.2,.4,1)' });
  }));
  SFX.hammer(0, true); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 420);
  A(st, [{ opacity: 1, transform: 'translate(-50%,-50%) scale(2.4) rotate(-8deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-2deg)' }], { duration: 380, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  await sleep(950); SFX.chime(); await sleep(250);
  SFX.unscrew(.85); await midAction();                                 // aqui ya esta el reproductor debajo
  A(st, [{ opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-2deg)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.4) rotate(10deg)' }], { duration: 260 });
  await Promise.all(tiles.map(({ i, b, d }) => {                       // se desatornillan y revelan el video
    A(b, [{ transform: 'rotate(0)' }, { transform: 'rotate(540deg)' }], { duration: 460, delay: d * 70 });
    return A(i, [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(0) rotate(150deg)' }], { duration: 460, delay: d * 70, easing: 'cubic-bezier(.6,0,.9,.4)' });
  }));
  wx.className = '';
}

/* ---------- KOMI: transicion de LIBRETA (se escribe el titulo con una pluma y se pasan las hojas) ---------- */
async function notebook(a, e, midAction) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, D = 'assets/komi/';
  fx.style.setProperty('--ta', t.a); fx.style.perspective = '1800px';
  fx.innerHTML = `<div class="sheet s2"></div><div class="sheet s1"><div class="sc"><div class="lgw"><img src="${a.logo}" alt=""></div><div class="hand">Episodio ${e.n}</div><svg class="ul" viewBox="0 0 300 26"><path d="M4 14 C50 4 100 22 150 12 S250 6 296 12" fill="none" stroke="${t.a}" stroke-width="5" stroke-linecap="round" stroke-dasharray="330" stroke-dashoffset="330"/></svg></div><img class="pen" src="${D}pen.png" alt=""></div><div class="fly"></div>`;
  fx.className = 'on';
  const q = s => fx.querySelector(s), s1 = q('.s1'), s2 = q('.s2'), lgw = q('.lgw'), img = lgw.querySelector('img'), hand = q('.hand'), path = q('.ul path'), pen = q('.pen'), fly = q('.fly');
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.5,0,.3,1)', ...o }).finished;
  const L = lgw.offsetLeft, T = lgw.offsetTop, w = lgw.offsetWidth, h = lgw.offsetHeight, penH = 34 * 308 / 64;
  s1.style.transformOrigin = 'right center'; SFX.stage.level(.3, .8);
  SFX.rustle(0); SFX.rustle(.18);
  A(s1, [{ transform: 'rotateY(-100deg)', filter: 'brightness(.8)' }, { transform: 'rotateY(0deg)', filter: 'brightness(1)' }], { duration: 750 });
  // petalos cayendo suave durante toda la transicion
  const OFF = [0, .1, .3, .5, .7, .9, 1], OP = [0, 1, 1, 1, 1, 1, 0];
  for (let i = 0; i < 16; i++) { const x0 = rnd(0, W), dr = rnd(-120, 120), sw = rnd(20, 50), ph = rnd(0, 6), sz = rnd(18, 34), rot = rnd(-240, 240);
    floatItem(fly, D + 'petal.png', sz, OFF.map((p, k) => ({ offset: p, opacity: OP[k], transform: `translate(${x0 + dr * p + Math.sin(p * 8 + ph) * sw}px,${-60 + (H + 120) * p}px) rotate(${rot * p}deg)` })), rnd(2600, 4000), rnd(0, 1800)); }
  await sleep(800);
  // la pluma escribe el titulo de izquierda a derecha
  SFX.scribble(1.4);
  const px = k => L + w * k, py = k => T + h * .62 + Math.sin(k * 24) * 9;
  const K = Array.from({ length: 17 }, (_, i) => i / 16);
  A(img, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1500, easing: 'linear' });
  A(pen, [{ opacity: 0, transform: `translate(${px(0) - 17}px,${py(0) - penH * .96 + 20}px) rotate(32deg)` }, ...K.map(k => ({ opacity: 1, offset: .08 + k * .84, transform: `translate(${px(k) - 17}px,${py(k) - penH * .96}px) rotate(32deg)` })), { opacity: 0, transform: `translate(${px(1) + 40}px,${py(1) - penH * .96 - 70}px) rotate(40deg)` }], { duration: 1700, easing: 'linear' });
  await sleep(1650);
  // subrayado y "Episodio N" escrito a mano, con brillitos
  A(path, [{ strokeDashoffset: 330 }, { strokeDashoffset: 0 }], { duration: 450 }); A(hand, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500 });
  SFX.twinkle(0); SFX.twinkle(.15); SFX.chime();
  for (let i = 0; i < 8; i++) floatItem(fly, D + 'sparkle.png', rnd(20, 38), [{ opacity: 0, transform: `translate(${W / 2 + rnd(-260, 260)}px,${H / 2 + rnd(-90, 130)}px) scale(0)` }, { opacity: 1, offset: .5, transform: `translate(${W / 2 + rnd(-260, 260)}px,${H / 2 + rnd(-90, 130)}px) scale(1) rotate(45deg)` }, { opacity: 0, transform: `translate(${W / 2 + rnd(-260, 260)}px,${H / 2 + rnd(-90, 130)}px) scale(0) rotate(90deg)` }], rnd(900, 1400), rnd(0, 600));
  await sleep(1000);
  // se pasa la hoja: debajo ya esta el reproductor
  const flip = (el, d) => A(el, [{ transform: 'rotateY(0deg)', filter: 'brightness(1)' }, { filter: 'brightness(.82)', offset: .5 }, { transform: 'rotateY(-170deg)', filter: 'brightness(1)' }], { duration: d, easing: 'cubic-bezier(.5,0,.4,1)' });
  s1.style.transformOrigin = s2.style.transformOrigin = 'left center'; SFX.rustle(0); await midAction(); flip(s1, 750);
  await sleep(380); SFX.rustle(0); flip(s2, 650); await sleep(700);
  fx.className = ''; fx.innerHTML = ''; fx.style.perspective = '';
}

/* ---------- ELFEN LIED: transicion de CORTES ("vectores" que rebanan la pantalla; un ojo rojo en la oscuridad) ---------- */
async function vectors(a, e, midAction) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, EY = a.eye || [.5, .5], N = 7, tan = Math.tan(9 * Math.PI / 180), sl = tan * W / H * 100;
  fx.style.setProperty('--ta', t.a);
  fx.innerHTML = '<div class="dim dk"></div><img class="bn" alt=""><div class="spot"></div><div class="glow"></div><div class="scan"></div><div class="grain"></div><div class="rflash"></div>'; fx.className = 'on';
  const q = s => fx.querySelector(s), dim = q('.dim'), bn = q('.bn'), spot = q('.spot'), glow = q('.glow'), scan = q('.scan'), rflash = q('.rflash');
  const bs = Math.max(W / 860, H / 484), dw = 860 * bs, dh = 484 * bs, ox = (W - dw) / 2, oy = (H - dh) / 2, ex = ox + EY[0] * dw, ey = oy + EY[1] * dh;
  bn.src = a.banner; Object.assign(bn.style, { left: ox + 'px', top: oy + 'px', width: dw + 'px', height: dh + 'px', transformOrigin: `${EY[0] * 100}% ${EY[1] * 100}%` });
  Object.assign(spot.style, { left: ex + 'px', top: ey + 'px' }); Object.assign(glow.style, { left: ex + 'px', top: ey + 'px' });
  spot.style.transform = 'scale(.3)'; spot.style.opacity = 0;
  // franjas inclinadas que "cortan" la pantalla y la reemplazan por negro
  const strips = [], base = k => k * (100 + sl) / N;
  for (let i = 0; i < N; i++) { const d = document.createElement('div'); d.className = 'strip'; const y0 = base(i), y1 = base(i + 1) + .4;
    d.style.clipPath = `polygon(0% ${y0}%,100% ${y0 - sl}%,100% ${y1 - sl}%,0% ${y1}%)`; d.style.transform = `translateX(${i % 2 ? 110 : -110}%)`; fx.insertBefore(d, bn); strips.push(d); }
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'linear', ...o }).finished;
  const t0 = performance.now(), wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now())), later = (s, fn) => setTimeout(fn, s * 1000);
  SFX.stage.level(.25, .6); SFX.drone(2.7, 0);
  A(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); A(scan, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
  strips.forEach((d, i) => { const s = .25 + i * .11;
    later(s, () => { A(d, [{ transform: `translateX(${i % 2 ? 110 : -110}%)` }, { transform: 'translateX(0%)' }], { duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
      const ln = document.createElement('i'); ln.className = 'slash'; ln.style.top = H * base(i) / 100 + .25 * W * tan + 'px'; fx.insertBefore(ln, scan);
      A(ln, [{ transform: 'rotate(-9deg) scaleX(0)' }, { transform: 'rotate(-9deg) scaleX(1)' }], { duration: 90 }); A(ln, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 }).then(() => ln.remove()); });
    SFX.slash(s); });
  // ojo rojo en la oscuridad con latidos
  await wait(1.15);
  A(bn, [{ transform: 'scale(4.5)', opacity: 0 }, { transform: 'scale(4.3)', opacity: 1, offset: .15 }, { transform: 'scale(3.6)', opacity: 1 }], { duration: 1500, easing: 'ease-out' });
  A(spot, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.36)', opacity: 1, offset: .1 }, { transform: 'scale(.55)', opacity: 1 }], { duration: 1500, easing: 'ease-out' });
  const pulse = k => A(glow, [{ opacity: 0 }, { opacity: k }, { opacity: 0 }], { duration: 420 });
  [.0, .75].forEach(b => { SFX.heartbeat(b); later(b, () => pulse(.8)); later(b + .23, () => pulse(.5)); }); SFX.whisper(1.1, .2);
  await wait(2.45); SFX.glitch(0); SFX.slash(.12);
  A(rflash, [{ opacity: .85 }, { opacity: 0 }], { duration: 320 });
  await wait(2.55); midAction();                                       // aqui ya esta el reproductor debajo
  [bn, spot, glow, scan, dim].forEach(x => A(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 }));
  SFX.slash(0); SFX.slash(.12);
  await Promise.all(strips.map((d, i) => A(d, [{ transform: 'translateX(0%)' }, { transform: `translateX(${i % 2 ? -110 : 110}%)` }], { duration: 430, delay: i * 55, easing: 'cubic-bezier(.6,0,.9,.4)' })));
  fx.className = ''; fx.innerHTML = '';
}

/* ---------- POLOS OPUESTOS: confeti, intro "pop" y cortina de corazon ---------- */
const CF_COL = ['#ff5fa2', '#ffd23f', '#7fcf3a', '#4fb8ff', '#ffffff', '#ff9ec7'];
const CF_SVG = {
  c: c => `<circle cx='10' cy='10' r='8' fill='${c}'/>`,
  t: c => `<polygon points='10,2 18,18 2,18' fill='${c}'/>`,
  s: c => `<polygon points='10,1 12.6,7.4 19,8 14,12.4 15.6,19 10,15.4 4.4,19 6,12.4 1,8 7.4,7.4' fill='${c}'/>`,
  h: c => `<path d='M10 18 C3 12 1 9 1 6 C1 3 3 1 5.5 1 C7.5 1 9 2.2 10 4 C11 2.2 12.5 1 14.5 1 C17 1 19 3 19 6 C19 9 17 12 10 18Z' fill='${c}'/>`,
  z: c => `<polyline points='1,14 5,4 10,14 15,4 19,14' fill='none' stroke='${c}' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/>`,
  p: c => `<path d='M8 2h4v6h6v4h-6v6H8v-6H2V8h6z' fill='${c}'/>`
};
const cfURL = (k, c) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'>${CF_SVG[k](c)}</svg>`);
function confetti(layer, cx, cy, n, spread, grav = 320) {
  const ks = Object.keys(CF_SVG);
  for (let i = 0; i < n; i++) {
    const im = document.createElement('img'), w = rnd(14, 32), ang = rnd(0, 6.283), dist = rnd(.25, 1) * spread, dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist * .7 - rnd(0, 140), rot = rnd(-360, 360);
    im.src = cfURL(ks[(Math.random() * ks.length) | 0], CF_COL[(Math.random() * CF_COL.length) | 0]); im.className = 'cf'; im.style.width = w + 'px'; layer.append(im);
    im.animate([{ opacity: 1, transform: `translate(${cx - w / 2}px,${cy - w / 2}px) scale(0)`, easing: 'cubic-bezier(.1,.8,.3,1)' }, { opacity: 1, offset: .35, transform: `translate(${cx + dx}px,${cy + dy}px) scale(1) rotate(${rot / 2}deg)`, easing: 'ease-in' }, { opacity: 0, transform: `translate(${cx + dx * 1.08}px,${cy + dy + grav + rnd(0, 160)}px) scale(1) rotate(${rot}deg)` }], { duration: rnd(1500, 2600), fill: 'both' });
  }
}
async function enterPop(a, card) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, END = a.revealAt || 5, B = a.beats || [1.55, 2.1, 2.65, 3.2], P = a.logoParts;
  fx.style.setProperty('--ta', t.a);
  fx.innerHTML = `<div class="bgh bgL"></div><div class="bgh bgR"></div><div class="pnl pl"></div><div class="pnl pr"></div><div class="cfl"></div><div class="plg"><div class="gt"><img src="${P.top}" alt=""></div><div class="gb"><img src="${P.bottom}" alt=""></div><div class="gm"><img src="${P.heart}" alt=""></div></div><div class="ring"></div><div class="flash"></div>`;
  fx.className = 'on';
  const q = s => fx.querySelector(s), bgL = q('.bgL'), bgR = q('.bgR'), pl = q('.pl'), pr = q('.pr'), cfl = q('.cfl'), plg = q('.plg'), gt = q('.gt'), gb = q('.gb'), gm = q('.gm'), ring = q('.ring'), flash = q('.flash');
  [gt, gb, gm].forEach(g => g.style.opacity = 0); card.style.visibility = 'hidden';
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  const t0 = performance.now(), el = () => (performance.now() - t0) / 1000, wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now())), later = (s, fn) => setTimeout(fn, Math.max(0, (s - el()) * 1000));
  SFX.music.pause(); SFX.stage.play(a.id, .3, 0, .85);
  // dos mitades opuestas (rosa y oscura) se acercan cada vez mas rapido y chocan
  SFX.riser(B[0] - .2);
  A(pl, [{ transform: 'translateX(-45%)' }, { transform: 'translateX(0)' }], { duration: B[0] * 1000, easing: 'cubic-bezier(.55,0,.9,.55)' });
  A(pr, [{ transform: 'translateX(45%)' }, { transform: 'translateX(0)' }], { duration: B[0] * 1000, easing: 'cubic-bezier(.55,0,.9,.55)' });
  await wait(B[0]);                                                   // CHOQUE
  bgL.style.opacity = bgR.style.opacity = 1; pl.remove(); pr.remove(); SFX.hit(); SFX.confetti(0); document.body.classList.add('shake');
  A(flash, [{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' }); A(ring, [{ opacity: 1, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(8)' }], { duration: 700 });
  confetti(cfl, W / 2, H / 2, 60, Math.min(W, H) * .9); setTimeout(() => document.body.classList.remove('shake'), 420);
  const drop = (g, from) => { g.style.opacity = 1; SFX.boing(0); A(g, [{ transform: from }, { transform: 'translate(0,0) rotate(0deg)' }], { duration: 480, easing: 'cubic-bezier(.2,1.5,.4,1)' }); };
  await wait(B[1]); drop(gt, 'translate(-110vw,0) rotate(-6deg)');    // "正反対" entra desde la izquierda
  await wait(B[2]); drop(gb, 'translate(110vw,0) rotate(6deg)');      // "君と僕" entra desde la derecha
  await wait(B[3]);                                                   // el corazon aparece en medio
  gm.style.opacity = 1; SFX.boing(0); SFX.twinkle(.1); SFX.twinkle(.25);
  A(gm, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.2) rotate(6deg)', offset: .6 }, { transform: 'scale(1) rotate(0deg)' }], { duration: 560, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  confetti(cfl, W / 2, H / 2, 26, Math.min(W, H) * .5, 220);
  plg.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 1500, iterations: Infinity, easing: 'ease-in-out', delay: (B[3] + .6) * 1000 - el() * 1000 });
  for (let s = B[3] + .6; s < END - .3; s += .37) later(s, () => A(gm, [{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 220 }));
  for (let i = 0; i < 14; i++) later(rnd(B[3] + .1, END - .5), () => { const im = document.createElement('img'), w = rnd(18, 36), x = W / 2 + rnd(-300, 300), y = H / 2 + rnd(60, 200);
    im.src = cfURL('h', i % 2 ? '#ff5fa2' : '#ffa8cc'); im.className = 'cf'; im.style.width = w + 'px'; cfl.append(im);
    im.animate([{ opacity: 0, transform: `translate(${x}px,${y}px) scale(.4)` }, { opacity: 1, offset: .2, transform: `translate(${x + rnd(-20, 20)}px,${y - 60}px) scale(1)` }, { opacity: 0, transform: `translate(${x + rnd(-40, 40)}px,${y - 220}px) scale(1.1)` }], { duration: 1800, fill: 'both' }); });
  await wait(END);                                                    // aqui aparece la pagina: las mitades se abren y las filas salen en direcciones opuestas
  SFX.chime(); SFX.whoosh(); SFX.stage.level(.6, 2);
  showAnime(a); card.style.visibility = ''; entering = false; fx.style.pointerEvents = 'none';
  const out = { duration: 600, easing: 'cubic-bezier(.6,0,.9,.4)' };
  A(bgL, [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], out); A(bgR, [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], out);
  A(gt, [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(0,-120vh) rotate(-8deg)' }], out); A(gb, [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(0,120vh) rotate(8deg)' }], out);
  A(gm, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(7)', opacity: 0 }], out); A(cfl, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
  await sleep(800); fx.className = ''; fx.innerHTML = ''; fx.style.pointerEvents = '';
}
async function heartWipe(a, e, midAction) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, S = Math.max(W, H) * 4.2, SH = S * .9;
  fx.style.setProperty('--ta', t.a);
  fx.innerHTML = '<div class="hrt hA"></div><div class="hrt hB"></div><div class="cfl"></div><div class="hst"><div class="hcd"><img alt=""></div><div class="tag"></div></div>'; fx.className = 'on';
  const q = s => fx.querySelector(s), hA = q('.hA'), hB = q('.hB'), cfl = q('.cfl'), hcd = q('.hcd'), tag = q('.tag');
  hcd.querySelector('img').src = a.logo; tag.textContent = `EPISODIO ${e.n}`;
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.6,0,.3,1)', ...o }).finished;
  const ms = (v, two) => ({ maskSize: two ? '100% 100%, ' + v : v, webkitMaskSize: two ? '100% 100%, ' + v : v });
  const pop = { easing: 'cubic-bezier(.3,1.4,.5,1)' };
  SFX.stage.level(.3, .6); SFX.whoosh(); SFX.riser(.6);
  await A(hA, [ms('0px 0px'), ms(`${S}px ${SH}px`)], { duration: 750 });         // un corazon crece y cubre toda la pantalla
  hB.style.display = 'block'; hA.style.display = 'none';                           // mismo color, ahora como "agujero"
  SFX.hit(); SFX.confetti(.02); confetti(cfl, W / 2, H / 2, 44, Math.min(W, H) * .7);
  A(hcd, [{ transform: 'scale(0) rotate(-10deg)' }, { transform: 'scale(1.12) rotate(-2deg)', offset: .65 }, { transform: 'scale(1) rotate(-2deg)' }], { duration: 520, ...pop });
  await sleep(180); SFX.boing(0); A(tag, [{ transform: 'scale(0) rotate(-8deg)' }, { transform: 'scale(1.15) rotate(-3deg)', offset: .65 }, { transform: 'scale(1) rotate(-3deg)' }], { duration: 450, ...pop });
  await sleep(1000); SFX.sweepOut(); await midAction();                            // aqui ya esta el reproductor debajo
  A(hcd, [{ transform: 'scale(1) rotate(-2deg)', opacity: 1 }, { transform: 'scale(.2) rotate(8deg)', opacity: 0 }], { duration: 260, easing: 'ease-in' });
  A(tag, [{ transform: 'scale(1) rotate(-3deg)', opacity: 1 }, { transform: 'scale(.2) rotate(8deg)', opacity: 0 }], { duration: 260, easing: 'ease-in' });
  A(cfl, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
  await A(hB, [ms('0px 0px', true), ms(`${S}px ${SH}px`, true)], { duration: 800, delay: 120, easing: 'cubic-bezier(.7,0,.9,.5)' });   // el corazon se abre y deja ver el video
  fx.className = ''; fx.innerHTML = '';
}

/* ---------- ZOM 100: manchas de pintura neon ---------- */
const NEON = ['#ff2d8a', '#19e6ff', '#ffd800', '#7dff3a', '#ff7a1a', '#a54bff'];
function splatSVG(color, round) {
  const n = 14, pts = [], f = v => v.toFixed(1);
  for (let i = 0; i < n; i++) { const ang = i / n * 6.2832 + rnd(-.12, .12), r = round ? (i % 2 ? rnd(50, 60) : rnd(66, 78)) : (i % 2 ? rnd(24, 38) : rnd(44, 62)); pts.push([100 + Math.cos(ang) * r, 100 + Math.sin(ang) * r]); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = mid(pts[n - 1], pts[0]);
  let d = `M${f(m0[0])},${f(m0[1])}`; for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += `Q${f(pts[i][0])},${f(pts[i][1])} ${f(m[0])},${f(m[1])}`; } d += 'Z';
  let extra = '';
  if (!round) {
    for (let k = 0; k < 16; k++) { const ang = rnd(0, 6.2832), r = rnd(66, 94); extra += `<circle cx='${f(100 + Math.cos(ang) * r)}' cy='${f(100 + Math.sin(ang) * r)}' r='${f(rnd(2, 9))}'/>`; }
    for (let k = 0; k < 7; k++) { const ang = rnd(0, 6.2832), r1 = rnd(50, 60), r2 = r1 + rnd(14, 30); extra += `<line x1='${f(100 + Math.cos(ang) * r1)}' y1='${f(100 + Math.sin(ang) * r1)}' x2='${f(100 + Math.cos(ang) * r2)}' y2='${f(100 + Math.sin(ang) * r2)}' stroke-width='${f(rnd(4, 9))}' stroke-linecap='round'/>`; }
    extra += `<ellipse cx='82' cy='78' rx='16' ry='8' fill='#fff' fill-opacity='.35' stroke='none' transform='rotate(-30 82 78)'/>`;
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><g fill='${color}' stroke='${color}'><path d='${d}'/>${extra}</g></svg>`;
}
const splatURL = (c, round) => 'data:image/svg+xml,' + encodeURIComponent(splatSVG(c, round));
function curtainURL(color) {                                         // cortina de pintura con chorreones abajo
  let g = `<rect width='1000' height='800' fill='${color}'/>`, x = rnd(0, 40);
  while (x < 1000) { const w = rnd(26, 62), l = rnd(30, 190); g += `<rect x='${x.toFixed(0)}' y='780' width='${w.toFixed(0)}' height='${l.toFixed(0)}' rx='${(w / 2).toFixed(0)}' fill='${color}'/>`; x += w + rnd(8, 70); }
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 1000' preserveAspectRatio='none'>${g}</svg>`);
}
function splatDecor() {
  let h = ''; for (let i = 0; i < 9; i++) { const sz = rnd(180, 420), side = i % 4, x = side === 0 ? rnd(-.1, .12) : side === 1 ? rnd(.82, 1) : rnd(0, 1), y = side === 2 ? rnd(-.1, .1) : side === 3 ? rnd(.85, 1) : rnd(.05, .95);
    h += `<img src="${splatURL(NEON[i % 6])}" style="width:${sz}px;left:calc(${x * 100}% - ${sz / 2}px);top:calc(${y * 100}% - ${sz / 2}px);transform:rotate(${rnd(-40, 40)}deg)" alt="">`; }
  return `<div class="sp">${h}</div>`;
}
function splatAt(layer, x, y, size, color) {                          // una mancha que "estalla" y chorrea
  const im = document.createElement('img'), rot = rnd(-40, 40); im.src = splatURL(color); im.className = 'sp1'; im.style.cssText = `width:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`; layer.append(im);
  im.animate([{ transform: `scale(.1) rotate(${rot - 30}deg)`, opacity: 0 }, { transform: `scale(1.18) rotate(${rot}deg)`, opacity: 1, offset: .55 }, { transform: `scale(1) rotate(${rot}deg)`, opacity: 1 }], { duration: 300, fill: 'both', easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  for (let i = 0, nd = 1 + ((Math.random() * 3) | 0); i < nd; i++) { const d = document.createElement('i'); d.className = 'drip'; const w = rnd(7, 15), L = rnd(60, 230) * (size / 320 + .4);
    Object.assign(d.style, { background: color, width: w + 'px', left: x + rnd(-size * .22, size * .22) + 'px', top: y + size * .12 + 'px', height: L + 'px' }); layer.append(d);
    d.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: rnd(900, 1800), delay: 150, fill: 'both', easing: 'cubic-bezier(.3,.6,.4,1)' }); }
}
async function enterPaint(a, card) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, B = a.beats || [4.46, 5.15, 6.19], G = a.grid || [.99, .347];
  fx.style.setProperty('--ta', t.a);
  fx.innerHTML = '<div class="zbg"></div><div class="zsp"></div><div class="zbm"></div><div class="zcnt"><b>1</b><small>COSAS POR HACER ANTES DE SER ZOMBI</small></div><div class="zlg"><img alt=""></div><div class="ring"></div><div class="zcur"></div><div class="flash"></div>';
  fx.className = 'on';
  const q = s => fx.querySelector(s), bg = q('.zbg'), zsp = q('.zsp'), bm = q('.zbm'), cntBox = q('.zcnt'), cnt = q('.zcnt b'), lg = q('.zlg img'), ring = q('.ring'), cur = q('.zcur'), flash = q('.flash');
  card.style.visibility = 'hidden'; lg.src = a.logo; flash.style.background = '#fffbd0';
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  const t0 = performance.now(), el = () => (performance.now() - t0) / 1000, wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now())), later = (s, fn) => setTimeout(fn, Math.max(0, (s - el()) * 1000));
  SFX.music.pause(); SFX.stage.play(a.id, .2, 0, .9);
  A(bg, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  // rayos laser amarillos cruzando la pantalla
  const beam = (y, ang, dir) => { const e = document.createElement('i'); e.className = 'zb'; e.style.top = y + 'px'; bm.append(e);
    A(e, [{ transform: `translateX(${-120 * dir}vw) rotate(${ang}deg)` }, { transform: `translateX(${120 * dir}vw) rotate(${ang}deg)` }], { duration: 700, easing: 'cubic-bezier(.3,0,.2,1)' }).then(() => e.remove()); };
  // una mancha de color en cada golpe de la cancion
  for (let k = 0; k < 10; k++) later(G[0] + G[1] * k, () => {
    splatAt(zsp, rnd(W * .08, W * .92), rnd(H * .1, H * .9), rnd(180, 360) + k * 8, NEON[k % 6]); SFX.splat(0);
    if (k % 2 === 0) beam(rnd(H * .2, H * .8), rnd(-24, 24), k % 4 ? 1 : -1);
    zsp.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(0,0)' }], { duration: 120 }); });
  // contador 1 → 100 que se va acelerando
  let last = 0; (function tick() { const e = el(); if (e >= B[0]) return; const pr = Math.max(0, Math.min(1, (e - .25) / (B[0] - .25))), v = Math.max(1, Math.floor(1 + 99 * pr * pr)); if (v !== last) { last = v; cnt.textContent = v; } requestAnimationFrame(tick); })();
  await wait(B[0]);                                                   // EL 100: golpe, logo y estallido de color
  cnt.textContent = '100'; SFX.boom(); SFX.splat(0); SFX.splat(.05); SFX.splat(.1); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 420);
  A(flash, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); A(ring, [{ opacity: 1, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(8)' }], { duration: 700 });
  A(cntBox, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 260 });
  A(lg, [{ transform: 'scale(2.6) rotate(-6deg)', opacity: 0 }, { transform: 'scale(.94) rotate(1deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
  for (let i = 0; i < 9; i++) { const an = i / 9 * 6.283 + rnd(-.3, .3), rd = rnd(.34, .62) * Math.min(W, H); splatAt(zsp, W / 2 + Math.cos(an) * rd * 1.5, H / 2 + Math.sin(an) * rd, rnd(220, 460), NEON[i % 6]); }   // alrededor del logo
  for (let s = B[0] + .35; s < B[1]; s += G[1]) later(s, () => A(lg, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 220 }));
  await wait(B[1]);                                                   // cortinas de pintura de colores que caen y chorrean
  SFX.riser(.9);
  const cols = ['#ff2d8a', '#19e6ff', '#ffd800', '#7dff3a'], curs = [], Hc = 2.2 * H, ty = k => `translateY(${k * H}px)`;
  cols.forEach((c, i) => { const cu = document.createElement('div'); cu.className = 'cur'; cu.style.backgroundImage = `url("${curtainURL(c)}")`; cu.style.height = Hc + 'px'; cu.style.transform = ty(-2.2); cur.append(cu); curs.push(cu);
    A(cu, [{ transform: ty(-2.2) }, { transform: ty(-.35) }], { duration: 700, delay: i * 110, easing: 'cubic-bezier(.5,0,.7,1)' }); });
  await wait(B[2]);                                                   // todo cubierto: aparece la pagina del anime
  showAnime(a); card.style.visibility = ''; entering = false; fx.style.pointerEvents = 'none'; SFX.stage.level(.6, 2); SFX.sweepOut(); SFX.chime();
  [bg, zsp, bm, cntBox, q('.zlg'), ring].forEach(x => x.remove());
  await Promise.all(curs.map((cu, i) => A(cu, [{ transform: ty(-.35) }, { transform: ty(1.05) }], { duration: 800, delay: (curs.length - 1 - i) * 110, easing: 'cubic-bezier(.6,0,.9,.4)' })));
  fx.className = ''; fx.innerHTML = ''; fx.style.pointerEvents = '';
}
async function paintWipe(a, e, midAction) {
  const fx = $('#fx'), t = a.theme, W = innerWidth, H = innerHeight, S = Math.hypot(W, H) * 2.4;
  fx.style.setProperty('--ta', t.a);
  fx.innerHTML = `<div class="zr"><div class="zbg"></div><div class="zsp"></div><div class="zsheet"><img alt=""><div class="zrow"><span class="zbox"><svg viewBox="0 0 64 56"><path d="M6 30 L24 48 L58 6" fill="none" stroke="#7dff3a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="110" stroke-dashoffset="110"/></svg></span><span class="ztxt">Ver el episodio ${e.n}</span></div><small>LISTA DE COSAS POR HACER · N.º 1 DE 100</small></div></div>`; fx.className = 'on';
  const q = s => fx.querySelector(s), zr = q('.zr'), bg = q('.zbg'), zsp = q('.zsp'), sheet = q('.zsheet'), path = q('.zbox path');
  q('.zsheet img').src = a.logo;
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  const t0 = performance.now(), el = () => (performance.now() - t0) / 1000, wait = s => sleep(Math.max(0, t0 + s * 1000 - performance.now())), later = (s, fn) => setTimeout(fn, Math.max(0, (s - el()) * 1000));
  SFX.stage.level(.3, .5); SFX.whoosh();
  A(bg, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  for (let i = 0; i < 14; i++) { later(i * .075, () => splatAt(zsp, rnd(0, W), rnd(0, H), rnd(260, 560), NEON[i % 6])); SFX.splat(i * .075); }   // lluvia de manchas
  await wait(1.05); SFX.hit();                                         // la lista aparece
  A(sheet, [{ transform: 'translate(-50%,-50%) scale(0) rotate(-12deg)' }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(-2deg)', offset: .65 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-2deg)' }], { duration: 480, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  await wait(1.55); SFX.splat(0); SFX.chime();                         // se tacha el primer punto con una palomita pintada
  A(path, [{ strokeDashoffset: 110 }, { strokeDashoffset: 0 }], { duration: 360 });
  await wait(2.35); SFX.sweepOut(); await midAction();                 // debajo ya esta el reproductor
  A(sheet, [{ transform: 'translate(-50%,-50%) scale(1) rotate(-2deg)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(.3) rotate(8deg)', opacity: 0 }], { duration: 260, easing: 'ease-in' });
  const mi = `linear-gradient(#000 0 0), url("${splatURL('#000', true)}")`;   // una salpicadura gigante se abre como agujero
  Object.assign(zr.style, { maskImage: mi, webkitMaskImage: mi, maskComposite: 'exclude', webkitMaskComposite: 'xor', maskRepeat: 'no-repeat', webkitMaskRepeat: 'no-repeat', maskPosition: '0 0, center', webkitMaskPosition: '0 0, center', maskSize: '100% 100%, 0px 0px', webkitMaskSize: '100% 100%, 0px 0px' });
  const ms = v => ({ maskSize: '100% 100%, ' + v, webkitMaskSize: '100% 100%, ' + v });
  await A(zr, [ms('0px 0px'), ms(`${S}px ${S}px`)], { duration: 950, delay: 100, easing: 'cubic-bezier(.65,0,.9,.5)' });
  fx.className = ''; fx.innerHTML = '';
}

/* ---------- TRANSICION CINEMATOGRAFICA ---------- */
async function transition(a, midAction) {
  const tx = $('#tx'), t = a.theme, cols = [t.a, t.b, t.c];
  tx.style.setProperty('--ta', t.a); tx.style.setProperty('--tc', t.c); tx.style.setProperty('--rays', t.rays || '#ffffffcc'); tx.style.setProperty('--flash', t.flash || '#fff'); tx.style.background = t.bg; tx.className = 'on';
  const slats = $('#slats'); slats.style.opacity = 1; slats.innerHTML = '';
  for (let i = 0; i < 10; i++) { const s = document.createElement('i'); s.style.background = cols[i % 3]; slats.append(s); }
  const clip = !!a.introClip, fig = clip ? $('#figv') : $('#fig'); $('#fig').style.display = clip ? 'none' : 'block'; $('#figv').style.display = clip ? 'block' : 'none';
  const burst = $('#burst'), ttl = $('#ttl'), flash = $('#flash');
  if (clip) { fig.src = a.introClip; fig.currentTime = 0; fig.loop = true; } else fig.src = a.cover; ttl.textContent = a.jp; burst.style.opacity = 0; fig.style.opacity = 0; ttl.style.opacity = 0; flash.style.opacity = 0;
  const A = (el, kf, o) => el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }).finished;
  SFX.whoosh();
  await Promise.all([...slats.children].map((s, i) => A(s, [{ transform: `translateY(${i % 2 ? '101%' : '-101%'})` }, { transform: 'translateY(0)' }], { duration: 420, delay: i * 45 })));
  slats.style.opacity = 0;                                  // aparece el fondo con rayos
  SFX.hit(); if (clip) fig.play().catch(() => {});
  A(burst, [{ opacity: 0, transform: 'rotate(0)' }, { opacity: .85, transform: 'rotate(14deg)' }], { duration: 1800, easing: 'linear' });
  A(fig, [{ opacity: 0, transform: 'scale(.25) rotate(-16deg)' }, { opacity: 1, transform: 'scale(1.06) rotate(-3deg)', offset: .6 }, { opacity: 1, transform: 'scale(1) rotate(-2deg)' }], { duration: 650, easing: 'cubic-bezier(.2,1.4,.4,1)' });
  await sleep(380);
  ttl.style.opacity = 1; await A(ttl, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520 });
  SFX.chime(); await sleep(750);
  flash.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, fill: 'forwards' }).finished.then(() => {});
  await sleep(170); SFX.sweepOut(); await midAction();       // aqui ya se muestra el reproductor
  await Promise.all([A(flash, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }), A(fig, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3)' }], { duration: 500 }), A(ttl, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }), A(burst, [{ opacity: .85 }, { opacity: 0 }], { duration: 500 })]);
  tx.className = ''; tx.style.background = '';
}

/* ---------- REPRODUCTOR ---------- */
const vid = $('#vid');
const localFiles = {};                                                // archivos elegidos desde tu computadora (solo durante la sesion)
const vsrc = (a, e) => localFiles[`${a.id}:${e.n}`] || e.src || `anime/${a.id}/${e.file}`;
function showMissing() { vid.style.display = 'none'; $('#miss').classList.add('on'); $('#pick').onclick = () => $('#file').click(); }
function useFile(f) { if (!f || !curEp) return; const k = `${anime.id}:${curEp.n}`; localFiles[k] = URL.createObjectURL(f);
  $('#miss').classList.remove('on'); vid.style.display = 'block'; vid.src = localFiles[k]; vid.play().catch(() => {}); $('#file').value = ''; }
$('#file').onchange = () => useFile($('#file').files[0]);
$('#miss').addEventListener('dragover', e => e.preventDefault());                       // tambien se puede arrastrar el archivo aqui
$('#miss').addEventListener('drop', e => { e.preventDefault(); useFile(e.dataTransfer.files[0]); });
async function loadVideo(a, e) { $('#miss').classList.remove('on'); vid.style.display = 'block'; vid.onerror = showMissing; vid.src = vsrc(a, e); }
let busy = false, curEp = null;
const playingPresence = paused => presence({ details: `Viendo ${anime.short}`, state: paused ? `Episodio ${curEp.n} · en pausa` : `Episodio ${curEp.n}`, large: anime.rpcKey, largeText: anime.title, small: paused ? 'pause' : 'play', smallText: paused ? 'En pausa' : 'Reproduciendo', startMs: paused ? undefined : Date.now() - vid.currentTime * 1000 });
vid.addEventListener('play', () => { if (current === 'player' && curEp) playingPresence(false); });
vid.addEventListener('pause', () => { if (current === 'player' && curEp && !vid.ended) playingPresence(true); });
vid.addEventListener('seeked', () => { if (current === 'player' && curEp && !vid.paused) playingPresence(false); });
async function play(e) {
  if (busy) return; busy = true; curEp = e;
  const mid = async () => { SFX.music.pause(); SFX.stage.stop(1.5); go('player', true); await loadVideo(anime, e); };
  if (anime.playFx === 'workshop') await workshop(anime, e, mid);
  else if (anime.playFx === 'notebook') await notebook(anime, e, mid);
  else if (anime.playFx === 'vectors') await vectors(anime, e, mid);
  else if (anime.playFx === 'heart') await heartWipe(anime, e, mid);
  else if (anime.playFx === 'splat') await paintWipe(anime, e, mid);
  else { SFX.click(); SFX.stage.muffle(.8); await transition(anime, mid); }
  vid.play().catch(() => {}); busy = false;
}
function leavePlayer() { if (current !== 'player') return; vid.pause(); go('detail'); SFX.chime(); }
$('#pback').onclick = leavePlayer;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.fullscreenElement) leavePlayer(); });
let hide; $('#player').addEventListener('mousemove', () => { $('#player').classList.add('show'); clearTimeout(hide); hide = setTimeout(() => $('#player').classList.remove('show'), 2500); });

/* ---------- NIEVE SUAVE ---------- */
const cv = $('#snow'), cx = cv.getContext('2d'), flakes = Array.from({ length: 38 }, () => ({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 4, v: .3 + Math.random() * .6, p: Math.random() * 6 }));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function snow(t) {
  cv.width = innerWidth; cv.height = innerHeight; cx.clearRect(0, 0, cv.width, cv.height);
  if (current === 'catalog') { cx.fillStyle = '#ffffffdd'; flakes.forEach(f => { f.y += f.v * .0009 * 16; if (f.y > 1.03) f.y = -.03; const x = (f.x + Math.sin(t / 1800 + f.p) * .012) * cv.width; cx.beginPath(); cx.arc(x, f.y * cv.height, f.r, 0, 7); cx.fill(); }); }
  if (!still) requestAnimationFrame(snow);
}
requestAnimationFrame(snow);

/* ---------- INICIO ---------- */
const unlock = () => { SFX.unlock(); SFX.music.start(); };            // el sonido arranca con el primer clic (regla de los navegadores)
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlock, { once: true, capture: true }));
presenceFor('home');
