/* Sonidos y musica kawaii, todo sintetizado (sin archivos). */
const SFX = (() => {
  let ctx, out, muted = false;
  const mf = n => 440 * Math.pow(2, (n - 69) / 12);
  function C() {
    if (ctx) return ctx; ctx = new AudioContext();
    out = ctx.createGain(); out.gain.value = 1;
    const d = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();   // eco suave tipo "brillito"
    d.delayTime.value = .27; fb.gain.value = .32; wet.gain.value = .35;
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    out.connect(comp); out.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(comp);
    return ctx;
  }
  function bell(f, at = 0, dur = 1.1, v = .1) {                 // campanita / caja de musica
    if (muted) return; const c = C(), t = c.currentTime + at;
    [[1, 1], [2, .28], [4.1, .08]].forEach(([m, a]) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur / m ** .4);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + .1);
    });
  }
  function pop(f1, f2, d = .08, v = .08) {
    if (muted) return; const c = C(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d);
  }
  function noise(d, f1, f2, v = .3, at = 0) {
    if (muted) return; const c = C(), t = c.currentTime + at, n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.Q.value = 1.1;
    fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .85); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(g).connect(out); s.start(t);
  }
  function tn(type, f1, f2, d, v = .1, at = 0) {                 // tono con retardo programable
    if (muted) return; const c = C(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
  }
  const PENTA = [72, 76, 79, 84, 88, 91, 96];
  const sparkle = (up, n = 7, gap = .05) => { for (let i = 0; i < n; i++) bell(mf(PENTA[up ? i % 7 : 6 - i % 7]), i * gap, .5, .06); };
  const sfx = {
    tick: () => pop(800, 1500, .07, .05),
    click: () => { bell(mf(88), 0, .5, .1); bell(mf(95), .07, .6, .09); },
    whoosh: () => sparkle(true, 7, .06),
    hit: () => { pop(320, 700, .12, .14); pop(700, 420, .18, .1); [84, 88, 91, 96].forEach((n, i) => bell(mf(n), .02 + i * .015, 1.3, .1)); },
    chime: () => [84, 88, 91, 96].forEach((n, i) => bell(mf(n), i * .08, .9, .1)),
    sweepOut: () => sparkle(false, 7, .045),
    riser(d = .95) {                                      // tension: sube de tono y de brillo
      if (muted) return; const c = C(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(2600, t + d);
      g.gain.setValueAtTime(.01, t); g.gain.exponentialRampToValueAtTime(.16, t + d * .95); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05);
      o.connect(g).connect(out); o.start(t); o.stop(t + d + .1); noise(d, 500, 7000, .3);
      for (let i = 0; i < 10; i++) bell(mf(PENTA[i % 7] + (i > 6 ? 12 : 0)), d * Math.pow(i / 10, 1.4), .5, .05);
    },
    boom() {                                              // PUM: golpe grave + estallido de campanitas
      if (muted) return; const c = C(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(38, t + .7);
      g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.0001, t + .75); o.connect(g).connect(out); o.start(t); o.stop(t + .8);
      noise(.35, 6000, 200, .5); [84, 88, 91, 96, 100].forEach((n, i) => bell(mf(n), .02 + i * .02, 1.8, .12)); setTimeout(() => sparkle(false, 8, .04), 120);
    },
    scribble(d = 1.2, at = 0) { for (let i = 0; i < Math.floor(d / .09); i++) noise(.06, 3600 + (i % 3) * 400, 2600, .05, at + i * .09); },   // pluma escribiendo
    splat(at = 0) { noise(.14, 1900, 500, .3, at); tn('sine', 230, 70, .15, .4, at); tn('sine', 950, 420, .05, .1, at + .02); },   // salpicadura de pintura
    /* ---- sonidos pop (Somos polos opuestos) ---- */
    boing(at = 0) {                                       // resorte
      if (muted) return; const c = C(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(820, t + .12); o.frequency.exponentialRampToValueAtTime(420, t + .4);
      l.frequency.value = 22; lg.gain.value = 40; l.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
      o.connect(g).connect(out); l.start(t); o.start(t); o.stop(t + .5); l.stop(t + .5);
    },
    confetti(at = 0) { noise(.25, 6000, 2500, .18, at); [88, 91, 96, 100].forEach((n, i) => bell(mf(n), at + i * .04, .6, .06)); },
    /* ---- sonidos oscuros (Elfen Lied) ---- */
    heartbeat(at = 0) { tn('sine', 75, 38, .2, .55, at); tn('sine', 68, 34, .22, .42, at + .23); },
    slash(at = 0) { noise(.16, 7000, 1800, .2, at); tn('sawtooth', 3200, 700, .1, .04, at); },
    whisper(d = 1.2, at = 0) { noise(d, 1500, 2600, .05, at); },
    glitch(at = 0) { for (let i = 0; i < 4; i++) noise(.05, 800 + Math.random() * 5000, 300 + Math.random() * 3000, .11, at + i * .07); tn('square', 120, 55, .08, .05, at); },
    drone(d = 6, at = 0) {                                 // zumbido grave que va creciendo
      if (muted) return; const c = C(), t = c.currentTime + at, g = c.createGain(), lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 220; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.14, t + d * .85); g.gain.linearRampToValueAtTime(.0001, t + d);
      [55, 55.6, 82.4].forEach((f, i) => { const o = c.createOscillator(), og = c.createGain(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; og.gain.value = i === 2 ? .4 : 1; o.connect(og).connect(lp); o.start(t); o.stop(t + d + .1); });
      lp.connect(g).connect(out);
    },
    darkHit(at = 0) { tn('sine', 110, 26, 1.1, .75, at); noise(.5, 2500, 120, .5, at); tn('sawtooth', 180, 45, .6, .08, at); },
    /* ---- sonidos suaves (intro tranquila) ---- */
    twinkle(at = 0) { bell(mf(PENTA[3 + ((Math.random() * 4) | 0)]), at, 1.3, .03); },
    rustle(at = 0) { noise(.4, 2200, 700, .07, at); },                              // pagina de libreta
    penClick(at = 0) { tn('square', 2100, 1500, .018, .03, at); tn('square', 1300, 900, .03, .025, at + .07); },
    bloom() { [72, 76, 79, 83, 88].forEach((n, i) => bell(mf(n), i * .05, 3, .07)); noise(1.2, 800, 4000, .07); },
    /* ---- sonidos de taller (anime DIY) ---- */
    hammer(at = 0, big = false) {                         // martillazo en madera + "ting" metalico
      tn('triangle', 300, 95, .13, big ? .45 : .3, at); noise(.08, 2600, 800, big ? .4 : .26, at); bell(mf(big ? 91 : 96), at + .012, .55, .08);
      if (big) tn('sine', 140, 42, .4, .5, at);
    },
    drill(d = .8, at = 0, up = true) {                    // taladro con vibrato
      if (muted) return; const c = C(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(), e = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(up ? 150 : 560, t); o.frequency.exponentialRampToValueAtTime(up ? 560 : 140, t + d);
      g.gain.value = .06; l.frequency.value = 34; lg.gain.value = .05; l.connect(lg).connect(g.gain);
      e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(1, t + .06); e.gain.setValueAtTime(1, t + Math.max(.07, d - .08)); e.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(e).connect(out); l.start(t); o.start(t); o.stop(t + d + .05); l.stop(t + d + .05);
      noise(d, up ? 1500 : 3500, up ? 3800 : 1400, .12, at);
    },
    ratchet(n = 6, gap = .06, at = 0) {                   // carraca de herramienta
      for (let i = 0; i < n; i++) { noise(.025, 4200, 2600, .2, at + i * gap); tn('square', i % 2 ? 2200 : 1900, 1700, .02, .025, at + i * gap); }
    },
    unscrew(d = .7, at = 0) { sfx.drill(d, at, false); sfx.ratchet(8, d / 8, at); },
    get muted() { return muted; }
  };

  /* musica de fondo: caja de musica en Do mayor (C - Am - F - G) */
  const CH = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], ARP = [0, 1, 2, 3, 2, 1, 2, 1];
  const MEL = [79, 0, 0, 76, 79, 0, 81, 0, 84, 0, 81, 0, 79, 0, 0, 76, 77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 86, 0, 0, 0];
  const STEP = 60 / 78 / 2;
  let timer = null, nextT = 0, step = 0, file = null, wanted = false;
  function sched() {
    const c = C(); if (nextT < c.currentTime) nextT = c.currentTime + .05;
    while (nextT < c.currentTime + .4) {
      const bar = (step >> 3) % 4, s = step % 8, at = nextT - c.currentTime;
      bell(mf(CH[bar][ARP[s]]), at, 1.2, .045);
      if (s === 0) bell(mf(CH[bar][0] - 24), at, 2.4, .08);
      const m = MEL[step % 32]; if (m) bell(mf(m), at, 1.5, .085);
      step++; nextT += STEP;
    }
  }
  const music = {
    useFile(url) { file = new Audio(url); file.loop = true; file.volume = .35; },
    start() { wanted = true; if (muted) return; if (file) file.play().catch(() => {}); else if (!timer) { C(); timer = setInterval(sched, 120); } },
    pause() { wanted = false; if (file) file.pause(); if (timer) { clearInterval(timer); timer = null; } },
    resume() { this.start(); }
  };

  /* tema de un anime: empieza bajito y sube; al dar play se "apaga" como musica de fiesta oida desde el bano */
  const stage = (() => {
    const bufs = {}, els = {}; let mode = null, src = null, lp = null, g = null, sm = null, active = false, el = null, rt = null;
    const rampEl = (to, secs, done) => { clearInterval(rt); if (!el) return; const e = el, from = e.volume, t0 = performance.now();           // alternativa con <audio>
      rt = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (secs * 1000)); e.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { clearInterval(rt); done && done(); } }, 40); };
    return {
      async load(key, ab) { bufs[key] = await C().decodeAudioData(ab); },
      register(key, url) { if (!els[key]) { els[key] = new Audio(url); els[key].loop = true; els[key].preload = 'auto'; } },   // si el navegador no deja descargar el archivo (abierto con doble clic)
      has: key => !!bufs[key] || !!els[key], get active() { return active; },
      play(key, fade = 8, offset = 0, vol = .9) {
        if (active) return;
        if (!bufs[key] && els[key]) { mode = 'el'; el = els[key]; el.muted = muted; el.volume = .03; try { el.currentTime = offset; } catch (e) {} el.play().catch(() => {}); active = true; rampEl(vol, fade); return; }
        if (!bufs[key]) return; mode = 'wa'; const c = C(), t = c.currentTime;
        if (!sm) { sm = c.createGain(); sm.gain.value = muted ? 0 : 1; sm.connect(c.destination); }
        lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 20000; lp.Q.value = .7;
        g = c.createGain(); g.gain.setValueAtTime(.03, t); g.gain.linearRampToValueAtTime(vol, t + fade);
        src = c.createBufferSource(); src.buffer = bufs[key]; src.loop = true; src.loopStart = offset; src.connect(lp).connect(g).connect(sm); src.start(0, offset); active = true;
      },
      muffle(secs = .8) {                                   // puerta que se cierra: graves apagados y mas bajito
        if (!active) return; if (mode === 'el') { rampEl(.25, secs); return; } const t = ctx.currentTime;
        lp.frequency.cancelScheduledValues(t); lp.frequency.setValueAtTime(lp.frequency.value, t); lp.frequency.exponentialRampToValueAtTime(320, t + secs);
        lp.Q.setTargetAtTime(3, t, .3);
        g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(.7, t + secs);
      },
      level(v, secs = 1.5) {                                // cambia el volumen suavemente
        if (!active) return; if (mode === 'el') { rampEl(v, secs); return; } const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + secs);
      },
      stop(secs = 1.2) {
        if (!active) return; active = false; if (mode === 'el') { const e = el; rampEl(0, secs, () => e.pause()); return; }
        const t = ctx.currentTime, s = src, gg = g;
        gg.gain.cancelScheduledValues(t); gg.gain.setValueAtTime(gg.gain.value, t); gg.gain.linearRampToValueAtTime(.0001, t + secs); s.stop(t + secs + .05);
      },
      setMuted(m) { if (sm) sm.gain.value = m ? 0 : 1; if (el) el.muted = m; }
    };
  })();
  return Object.assign(sfx, {
    music, stage, unlock() { try { C().resume(); } catch (e) {} },        // los navegadores solo dejan sonar tras un clic
    toggle() { muted = !muted; stage.setMuted(muted); if (muted) { const w = wanted; music.pause(); wanted = w; } else if (wanted) music.start(); return muted; }
  });
})();
