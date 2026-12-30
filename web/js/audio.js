/* Suoni: un valzer dolce che cambia tonalità con la briscola e rumori realistici delle carte, tutto sintetizzato. */
(function (root) {
  'use strict';
  var KEY = 'tavolo_settings';
  var DEF = { music: true, musicVol: 0.5, sfx: true, sfxVol: 0.8, fx: true, vibrate: true };
  var set = (function () { try { var s = JSON.parse(localStorage.getItem(KEY)); return Object.assign({}, DEF, s || {}); } catch (e) { return Object.assign({}, DEF); } })();
  function saveSet() { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} }

  var ctx = null, master, musicBus, sfxBus, verb, NOISE, duckLevel = 1, hidden = false;
  function ensure() {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(comp); comp.connect(ctx.destination);
      verb = ctx.createConvolver(); verb.buffer = impulse(2.8); var vg = ctx.createGain(); vg.gain.value = 0.55; verb.connect(vg); vg.connect(master);
      musicBus = ctx.createGain(); var mf = ctx.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 5200;
      musicBus.connect(mf); mf.connect(master); var ms = ctx.createGain(); ms.gain.value = 0.7; mf.connect(ms); ms.connect(verb);
      sfxBus = ctx.createGain(); sfxBus.connect(master); var ss = ctx.createGain(); ss.gain.value = 0.12; sfxBus.connect(ss); ss.connect(verb);
      var n = ctx.sampleRate * 2; NOISE = ctx.createBuffer(1, n, ctx.sampleRate); var d = NOISE.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      applyVolumes();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function impulse(sec) {
    var sr = ctx.sampleRate, n = Math.floor(sr * sec), b = ctx.createBuffer(2, n, sr);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c), lp = 0;
      for (var i = 0; i < n; i++) { var t = i / sr, x = (Math.random() * 2 - 1) * Math.exp(-t / 0.7); lp += 0.35 * (x - lp); d[i] = lp * (i < sr * 0.01 ? i / (sr * 0.01) : 1); }
    }
    return b;
  }
  function applyVolumes() {
    if (!ctx) return;
    var t = ctx.currentTime;
    musicBus.gain.setTargetAtTime(set.music && !hidden ? set.musicVol * 0.6 * duckLevel : 0, t, 0.4);
    sfxBus.gain.setTargetAtTime(set.sfx ? set.sfxVol : 0, t, 0.05);
  }

  /* ---- Corda pizzicata (Karplus-Strong): arpa e liuto ---- */
  var plucks = {};
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function pluckBuf(m) {
    if (plucks[m]) return plucks[m];
    var sr = ctx.sampleRate, f = mtof(m), dur = Math.max(1.0, 2.6 - (m - 48) * 0.035), n = Math.floor(sr * dur);
    var b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.max(2, Math.round(sr / f)), line = new Float32Array(N), prev = 0, i;
    for (i = 0; i < N; i++) { prev += 0.45 * ((Math.random() * 2 - 1) - prev); line[i] = prev; }
    var rho = 0.9965 + Math.min(0.003, 30 / f * 0.01), p = 0, last = 0, peak = 0;
    for (i = 0; i < n; i++) {
      var cur = line[p], nx = line[(p + 1) % N], y = rho * 0.5 * (cur + nx);
      line[p] = y; p = (p + 1) % N;
      var out = cur * 0.7 + last * 0.3; last = cur;
      if (i > n - sr * 0.3) out *= (n - i) / (sr * 0.3);
      d[i] = out; if (Math.abs(out) > peak) peak = Math.abs(out);
    }
    for (i = 0; i < n; i++) d[i] /= peak || 1;
    plucks[m] = b;
    return b;
  }
  function pluck(m, t, vol, bus, bright) {
    var s = ctx.createBufferSource(); s.buffer = pluckBuf(m);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = bright || 3200;
    var g = ctx.createGain(); g.gain.value = vol;
    var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    s.connect(lp); lp.connect(g);
    if (pan) { pan.pan.value = Math.max(-0.6, Math.min(0.6, (m - 64) / 30)); g.connect(pan); pan.connect(bus); } else g.connect(bus);
    s.start(t);
  }
  function bell(m, t, vol, bus) {
    var f = mtof(m), car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    car.frequency.value = f; mod.frequency.value = f * 3.5;
    mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(1, t + 1.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    mod.connect(mg); mg.connect(car.frequency); car.connect(g); g.connect(bus);
    car.start(t); mod.start(t); car.stop(t + 2.5); mod.stop(t + 2.5);
  }
  function flute(m, t, dur, vol) {
    var f = mtof(m), o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f;
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.005, t + 0.4);
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 2400;
    var o2g = ctx.createGain(); o2g.gain.value = 0.35;
    o.connect(lp); o2.connect(o2g); o2g.connect(lp); lp.connect(g); g.connect(musicBus);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.09); g.gain.setValueAtTime(vol * 0.9, t + dur - 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
    var n = ctx.createBufferSource(); n.buffer = NOISE; var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; var ng = ctx.createGain(); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(vol * 0.25, t + 0.05); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(bp); bp.connect(ng); ng.connect(musicBus);
    [o, o2, lfo].forEach(function (x) { x.start(t); x.stop(t + dur + 0.2); }); n.start(t, Math.random(), dur + 0.1);
  }
  /* Celesta: campanella morbida e cristallina */
  function celesta(m, t, vol, dur) {
    var f = mtof(m), car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    var o2 = ctx.createOscillator(), g2 = ctx.createGain();
    car.frequency.value = f; mod.frequency.value = f * 4; o2.frequency.value = f * 2; o2.type = 'sine';
    mg.gain.setValueAtTime(f * 0.55, t); mg.gain.exponentialRampToValueAtTime(f * 0.02, t + 0.5);
    var d = Math.max(1.2, dur || 1.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(vol * 0.18, t + 0.006); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    mod.connect(mg); mg.connect(car.frequency); car.connect(g); o2.connect(g2);
    var out = musicBus;
    if (pan) { pan.pan.value = 0.12; pan.connect(musicBus); out = pan; }
    g.connect(out); g2.connect(out);
    [car, mod, o2].forEach(function (x) { x.start(t); x.stop(t + d + 0.1); });
  }
  /* Archi lontani: triangoli leggermente stonati tra loro, attacco lento, filtrati */
  function strings(notes, t, dur, vol) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.3;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1.1); g.gain.setValueAtTime(vol, t + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.4);
    lp.connect(g); g.connect(musicBus);
    notes.forEach(function (m) {
      [-4, 4].forEach(function (cents) { var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = cents; o.connect(lp); o.start(t); o.stop(t + dur + 1.6); });
    });
  }

  /* ---- Colonna sonora: un valzer lento e dolce, in tonalità diverse a seconda della briscola ---- */
  var THEMES = {
    none: { root: 57, minor: true, prog: [0, 5, 3, 4] },
    b: { root: 52, minor: true, prog: [0, 5, 3, 4] },
    r: { root: 50, minor: true, prog: [0, 5, 3, 4] },
    g: { root: 55, minor: false, prog: [0, 5, 3, 4] },
    y: { root: 53, minor: false, prog: [0, 5, 3, 4] }
  };
  var MINOR = [0, 2, 3, 5, 7, 8, 10], MAJOR = [0, 2, 4, 5, 7, 9, 11];
  /* nota di un grado della scala; sull'accordo di dominante in minore il settimo grado sale di mezzo tono */
  function deg(T, d, oct, chord) {
    var sc = T.minor ? MINOR : MAJOR, o = Math.floor(d / 7), k = ((d % 7) + 7) % 7;
    var m = T.root + sc[k] + 12 * (o + (oct || 0));
    if (T.minor && k === 6 && chord !== undefined && ((chord % 7) + 7) % 7 === 4) m += 1;
    return m;
  }
  /* Frasi di 8 battute: per ogni battuta l'accordo (grado) e la melodia come [durata in ottavi, grado] */
  var PHRASES = {
    A: { chords: [0, 5, 3, 4, 0, 3, 4, 0], mel: [
      [[3, 4], [1, 3], [2, 2]], [[2, 2], [2, 0], [2, -2]], [[3, 3], [1, 5], [2, 7]], [[4, 6], [2, 4]],
      [[3, 4], [1, 3], [2, 2]], [[2, 3], [2, 5], [2, 7]], [[3, 8], [1, 7], [2, 6]], [[6, 7]]] },
    B: { chords: [0, 5, 3, 4, 0, 5, 4, 0], mel: [
      [[2, 7], [1, 8], [1, 9], [2, 11]], [[3, 12], [1, 11], [2, 9]], [[2, 10], [2, 9], [2, 7]], [[3, 8], [1, 6], [2, 4]],
      [[2, 4], [2, 7], [2, 9]], [[3, 9], [1, 8], [2, 7]], [[2, 8], [2, 6], [2, 4]], [[4, 7], [2, null]]] },
    C: { chords: [5, 2, 3, 4, 5, 2, 3, 4], mel: [
      [[4, 2], [2, 0]], [[4, 4], [2, 2]], [[2, 3], [2, 5], [2, 7]], [[6, 6]],
      [[3, 5], [1, 4], [2, 2]], [[3, 4], [1, 2], [2, 1]], [[2, 0], [2, -2], [2, -4]], [[4, -1], [2, 1]]] },
    I: { chords: [0, 5, 3, 4], mel: null }
  };
  var FORM = ['I', 'A', 'B', 'C', 'A', 'I'];
  var EIGHTH = 60 / (72 * 2);
  var M = { on: false, theme: 'none', want: 'none', next: 0, step: 0, cycle: 0, timer: null };
  function sectionAt(bar) {
    /* posizione nella forma: quale frase e quale battuta */
    var len = FORM.map(function (k) { return PHRASES[k].chords.length; }), total = len.reduce(function (a, b) { return a + b; }, 0);
    var b = bar % total, cyc = Math.floor(bar / total);
    for (var i = 0; i < FORM.length; i++) { if (b < len[i]) return { key: FORM[i], bar: b, idx: i, cycle: cyc }; b -= len[i]; }
    return { key: 'I', bar: 0, idx: 0, cycle: cyc };
  }
  function scheduleStep(t) {
    var s = M.step, e = s % 6, bar = Math.floor(s / 6), sec = sectionAt(bar), P = PHRASES[sec.key];
    if (e === 0 && sec.bar === 0 && M.want !== M.theme) { M.theme = M.want; }
    var T = THEMES[M.theme], ch = P.chords[sec.bar], R = Math.random;
    var tone = function (k, oct) { return deg(T, ch + k, oct, ch); };
    /* basso e archi all'inizio della battuta */
    if (e === 0) {
      pluck(tone(0, -1), t, 0.3, musicBus, 900);
      strings([tone(0, 0), tone(2, 0), tone(4, 0)], t, EIGHTH * 6, sec.key === 'C' ? 0.03 : 0.022);
    }
    /* accompagnamento: arpa a valzer nelle frasi A, arpeggio sciolto nelle altre */
    if (sec.key === 'A') {
      if (e === 2 || e === 4) [2, 4].forEach(function (k, j) { pluck(tone(k, 0), t + j * 0.018, 0.11, musicBus, 2000); });
    } else {
      var arp = [null, 2, 4, 7, 4, 2][e];
      if (arp !== null && !(sec.key === 'C' && e % 2)) pluck(tone(arp, 0), t + (R() - 0.5) * 0.01, (e === 3 ? 0.15 : 0.115) * (0.9 + R() * 0.2), musicBus, 2200);
    }
    /* melodia: celesta; nella seconda frase, ai giri dispari, la canta il flauto */
    if (P.mel && e === 0) {
      var at = t, line = P.mel[sec.bar], fl = sec.key === 'B' && sec.cycle % 2 === 1;
      line.forEach(function (n) {
        if (n[1] !== null) {
          var m = deg(T, n[1], 1, ch), dur = n[0] * EIGHTH;
          if (fl) flute(m, at, dur * 0.96, 0.075);
          else {
            if (n[0] >= 3 && R() < 0.22) celesta(deg(T, n[1] + 1, 1, ch), at - 0.07, 0.05, 0.8);
            celesta(m, at, 0.14, dur + 1.2);
            if (sec.key === 'A' && sec.idx === 4 && n[0] >= 2) celesta(m - 12, at, 0.055, dur + 1);
          }
        }
        at += n[0] * EIGHTH;
      });
    }
    /* nell'introduzione qualche nota sospesa di celesta */
    if (sec.key === 'I' && e === 3 && R() < 0.55) celesta(tone([4, 7, 9][Math.floor(R() * 3)], 1), t, 0.08, 2.2);
  }
  /* Prepara in anticipo, una corda alla volta, i suoni pizzicati del tema: così il calcolo non rallenta il gioco */
  var warmQ = [], warmT = null;
  function warm(theme) {
    var T = THEMES[theme] || THEMES.none;
    if (root.SOUND_STYLE === 'sabbie') { for (var sd = -7; sd < 18; sd++) { var sm = HIJ.root + HIJ.sc[((sd % 7) + 7) % 7] + 12 * Math.floor(sd / 7); if (!plucks[sm] && warmQ.indexOf(sm) < 0) warmQ.push(sm); } }
    else if (root.SOUND_STYLE === 'duello') { for (var xd = -7; xd < 18; xd++) { var xm = MIX.root + MIX.sc[((xd % 7) + 7) % 7] + 12 * Math.floor(xd / 7); if (!plucks[xm] && warmQ.indexOf(xm) < 0) warmQ.push(xm); } }
    else if (PARTY[root.SOUND_STYLE]) { for (var pd = -7; pd < 18; pd++) { var pm = pt(PARTY[root.SOUND_STYLE], pd, 0); if (!plucks[pm] && warmQ.indexOf(pm) < 0) warmQ.push(pm); } }
    else if (root.SOUND_STYLE === 'feudo') { for (var dd = -7; dd < 18; dd++) { var mm = 50 + [0, 2, 3, 5, 7, 9, 10][((dd % 7) + 7) % 7] + 12 * Math.floor(dd / 7); if (!plucks[mm] && warmQ.indexOf(mm) < 0) warmQ.push(mm); } }
    else for (var d = 0; d < 14; d++) [-1, 0].forEach(function (o) { [0, 4].forEach(function (ch) { var m = deg(T, d, o, ch); if (!plucks[m] && warmQ.indexOf(m) < 0) warmQ.push(m); }); });
    if (warmT) return;
    var step = function () {
      warmT = null; if (!warmQ.length || !ctx) return;
      pluckBuf(warmQ.shift());
      warmT = (root.requestIdleCallback ? function (f) { return root.requestIdleCallback(f, { timeout: 400 }); } : function (f) { return setTimeout(f, 60); })(step);
    };
    warmT = setTimeout(step, 400);
  }
  function tick() {
    if (!ctx || hidden) return;
    if (STYLE === 'sabbie') { while (M.next < ctx.currentTime + 0.6) { sabbieStep(M.next); M.next += S_EIGHTH; M.step++; } return; }
    if (STYLE === 'feudo') { while (M.next < ctx.currentTime + 0.6) { feudoStep(M.next); M.next += F_EIGHTH; M.step++; } return; }
    if (STYLE === 'rotte' || STYLE === 'lanterne') { var PE = PARTY[STYLE].e; while (M.next < ctx.currentTime + 0.6) { partyStep(M.next); M.next += PE; M.step++; } return; }
    if (STYLE === 'duello') { while (M.next < ctx.currentTime + 0.6) { duelloStep(M.next); M.next += D_EIGHTH; M.step++; } return; }
    while (M.next < ctx.currentTime + 0.6) { scheduleStep(M.next); M.next += EIGHTH; M.step++; }
  }

  /* ---- Il Feudo: danza lenta in 6/8, modo dorico; flauto dolce, liuto, bordone e tamburello ---- */
  var STYLE = root.SOUND_STYLE || 'maghi';
  var DOR = { root: 50, sc: [0, 2, 3, 5, 7, 9, 10] };
  function dg(d, oct) { var o = Math.floor(d / 7), k = ((d % 7) + 7) % 7; return DOR.root + DOR.sc[k] + 12 * (o + (oct || 0)); }
  var FP = {
    I: { chords: [0, 0, 6, 0], mel: null },
    A: { chords: [0, 3, 0, 6, 0, 3, 4, 0], mel: [
      [[2, 4], [1, 5], [2, 4], [1, 2]], [[3, 3], [3, 1]], [[2, 0], [1, 2], [2, 4], [1, 5]], [[6, 6]],
      [[2, 7], [1, 6], [2, 4], [1, 2]], [[2, 3], [1, 4], [3, 5]], [[2, 4], [1, 3], [2, 2], [1, 1]], [[6, 0]]] },
    B: { chords: [6, 4, 0, 3, 6, 4, 1, 0], mel: [
      [[3, 6], [3, 7]], [[2, 8], [1, 7], [3, 4]], [[2, 5], [1, 4], [3, 2]], [[3, 3], [2, 5], [1, 6]],
      [[3, 7], [3, 9]], [[2, 8], [1, 7], [2, 6], [1, 4]], [[2, 5], [1, 4], [2, 1], [1, 2]], [[6, 0]]] }
  };
  var FFORM = ['I', 'A', 'B', 'A', 'I', 'B'], F_EIGHTH = 0.2;
  function fsection(bar) {
    var len = FFORM.map(function (k) { return FP[k].chords.length; }), total = len.reduce(function (a, b) { return a + b; }, 0);
    var b = bar % total, cyc = Math.floor(bar / total);
    for (var i = 0; i < FFORM.length; i++) { if (b < len[i]) return { key: FFORM[i], bar: b, idx: i, cycle: cyc }; b -= len[i]; }
    return { key: 'I', bar: 0, idx: 0, cycle: cyc };
  }
  function tabor(t, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.18);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.35);
    var n = ctx.createBufferSource(); n.buffer = NOISE; var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(vol * 0.35, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    n.connect(lp); lp.connect(ng); ng.connect(musicBus); n.start(t, Math.random(), 0.1);
  }
  function feudoStep(t) {
    var s = M.step, e = s % 6, bar = Math.floor(s / 6), sec = fsection(bar), P = FP[sec.key], ch = P.chords[sec.bar], R = Math.random;
    var tone = function (k, oct) { return dg(ch + k, oct); };
    if (e === 0) {
      strings([dg(0, -1), dg(4, -1)], t, F_EIGHTH * 6, 0.016);
      strings([tone(0, 0), tone(2, 0), tone(4, 0)], t, F_EIGHTH * 6, sec.key === 'B' ? 0.012 : 0.009);
      if (sec.key !== 'I' || sec.bar > 1) tabor(t, 0.16);
    }
    if (e === 3 && sec.key !== 'I') tabor(t, 0.07);
    /* liuto: arpeggio a dondolo */
    var pat = [[0, -1], null, [4, -1], [2, 0], null, [4, 0]][e];
    if (pat) pluck(tone(pat[0], pat[1]), t + (R() - 0.5) * 0.012, (e === 0 ? 0.24 : 0.13) * (0.88 + R() * 0.24), musicBus, e === 0 ? 1200 : 2400);
    if (P.mel && e === 0) {
      var at = t, line = P.mel[sec.bar];
      line.forEach(function (n) {
        var m = dg(n[1], 1), dur = n[0] * F_EIGHTH;
        if (sec.key === 'A') flute(m, at, dur * 0.94, sec.cycle % 2 ? 0.062 : 0.07);
        else { pluck(m, at, 0.26, musicBus, 3400); if (n[0] >= 3) pluck(m, at + dur * 0.5, 0.12, musicBus, 3000); }
        at += dur;
      });
    }
  }
  /* ---- Sabbie dell'Impero: marcia lenta in 4/4, scala orientale (hijaz); bordone, oud, flauto e tamburi a mano ---- */
  var HIJ = { root: 50, sc: [0, 1, 4, 5, 7, 8, 10] };
  function hj(d, oct) { var o = Math.floor(d / 7), k = ((d % 7) + 7) % 7; return HIJ.root + HIJ.sc[k] + 12 * (o + (oct || 0)); }
  var SPh = {
    I: { chords: [0, 0, 0, 6], mel: null },
    A: { chords: [0, 0, 3, 0, 6, 0, 4, 0], mel: [
      [[2, 0], [1, 1], [1, 2], [4, 3]], [[2, 4], [2, 3], [3, 2], [1, 1]], [[2, 3], [1, 4], [1, 5], [4, 4]], [[3, 2], [1, 1], [4, 0]],
      [[2, 6], [2, 5], [2, 4], [2, 3]], [[3, 2], [1, 3], [4, 1]], [[2, 4], [1, 5], [1, 4], [2, 3], [2, 2]], [[8, 0]]] },
    B: { chords: [3, 3, 0, 0, 6, 4, 1, 0], mel: [
      [[3, 7], [1, 8], [4, 7]], [[2, 6], [2, 5], [4, 4]], [[2, 5], [1, 4], [1, 3], [4, 2]], [[4, 1], [4, 0]],
      [[2, 4], [2, 6], [4, 7]], [[3, 8], [1, 7], [2, 6], [2, 4]], [[2, 3], [2, 2], [2, 1], [2, 2]], [[8, 0]]] }
  };
  var SFORM = ['I', 'A', 'A', 'B', 'I', 'A', 'B'], S_EIGHTH = 0.22;
  function ssection(bar) {
    var len = SFORM.map(function (k) { return SPh[k].chords.length; }), total = len.reduce(function (a, b) { return a + b; }, 0);
    var b = bar % total, cyc = Math.floor(bar / total);
    for (var i = 0; i < SFORM.length; i++) { if (b < len[i]) return { key: SFORM[i], bar: b, idx: i, cycle: cyc }; b -= len[i]; }
    return { key: 'I', bar: 0, idx: 0, cycle: cyc };
  }
  /* colpo secco sul bordo del tamburo (tek) */
  function tek(t, vol) {
    var n = ctx.createBufferSource(); n.buffer = NOISE; var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600 + Math.random() * 500; bp.Q.value = 2.2; var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    n.connect(bp); bp.connect(g); g.connect(musicBus); n.start(t, Math.random(), 0.08);
  }
  function sabbieStep(t) {
    var s = M.step, e = s % 8, bar = Math.floor(s / 8), sec = ssection(bar), P = SPh[sec.key], ch = P.chords[sec.bar], R = Math.random;
    var tone = function (k, oct) { return hj(ch + k, oct); };
    if (e === 0) {
      strings([hj(0, -1), hj(4, -1)], t, S_EIGHTH * 8, 0.018);
      if (sec.key !== 'I') strings([tone(0, 0), tone(2, 0)], t, S_EIGHTH * 8, sec.key === 'B' ? 0.011 : 0.008);
    }
    /* tamburi: dum . tek tek dum . tek . */
    var drums = sec.key !== 'I' || sec.bar > 1;
    if (drums) {
      if (e === 0) tabor(t, 0.2);
      if (e === 4) tabor(t, 0.12);
      if (e === 2 || e === 3 || e === 6) tek(t, e === 6 ? 0.08 : 0.06 * (0.8 + R() * 0.4));
      if (e === 7 && R() < 0.4) tek(t + S_EIGHTH * 0.5, 0.035);
    }
    /* oud: ostinato sulla tonica del bordone */
    var pat = [[0, -1], null, [0, 0], [1, 0], [0, -1], null, [2, 0], null][e];
    if (pat) pluck(tone(pat[0], pat[1]), t + (R() - 0.5) * 0.01, (e === 0 ? 0.22 : 0.12) * (0.88 + R() * 0.24), musicBus, e === 0 ? 1100 : 2200);
    if (P.mel && e === 0) {
      var at = t, line = P.mel[sec.bar];
      line.forEach(function (n) {
        var m = hj(n[1], 1), dur = n[0] * S_EIGHTH;
        if (sec.key === 'A') flute(m, at, dur * 0.95, sec.cycle % 2 ? 0.058 : 0.066);
        else { pluck(m, at, 0.25, musicBus, 3200); if (n[0] >= 3) pluck(m, at + dur * 0.5, 0.11, musicBus, 2800); }
        at += dur;
      });
    }
  }
  /* ---- Duello dei Prodigi: processione in 3/4, modo misolidio; lira, aulos, tamburo a cornice e campanelle ---- */
  var MIX = { root: 50, sc: [0, 2, 4, 5, 7, 9, 10] };
  function mx(d, oct) { var o = Math.floor(d / 7), k = ((d % 7) + 7) % 7; return MIX.root + MIX.sc[k] + 12 * (o + (oct || 0)); }
  var DP = {
    I: { chords: [0, 0, 6, 0], mel: null },
    A: { chords: [0, 3, 6, 0, 0, 3, 4, 0], mel: [
      [[2, 4], [1, 5], [3, 7]], [[2, 8], [1, 7], [3, 5]], [[2, 6], [1, 5], [3, 4]], [[6, 2]],
      [[2, 4], [1, 5], [3, 7]], [[2, 9], [1, 8], [3, 7]], [[2, 6], [1, 5], [2, 4], [1, 2]], [[6, 0]]] },
    B: { chords: [3, 3, 0, 0, 6, 6, 4, 0], mel: [
      [[3, 8], [3, 10]], [[2, 9], [1, 8], [3, 7]], [[3, 7], [2, 5], [1, 4]], [[6, 4]],
      [[3, 6], [3, 8]], [[2, 7], [1, 6], [3, 5]], [[2, 4], [1, 5], [3, 6]], [[6, 7]]] }
  };
  var DFORM = ['I', 'A', 'B', 'A', 'I', 'B'], D_EIGHTH = 0.21;
  function dsection(bar) {
    var len = DFORM.map(function (k) { return DP[k].chords.length; }), total = len.reduce(function (a, b) { return a + b; }, 0);
    var b = bar % total, cyc = Math.floor(bar / total);
    for (var i = 0; i < DFORM.length; i++) { if (b < len[i]) return { key: DFORM[i], bar: b, idx: i, cycle: cyc }; b -= len[i]; }
    return { key: 'I', bar: 0, idx: 0, cycle: cyc };
  }
  function duelloStep(t) {
    var s = M.step, e = s % 6, bar = Math.floor(s / 6), sec = dsection(bar), P = DP[sec.key], ch = P.chords[sec.bar], R = Math.random;
    var tone = function (k, oct) { return mx(ch + k, oct); };
    if (e === 0) {
      strings([mx(0, -1), mx(4, -1)], t, D_EIGHTH * 6, 0.014);
      strings([tone(0, 0), tone(2, 0), tone(4, 0)], t, D_EIGHTH * 6, sec.key === 'B' ? 0.012 : 0.008);
      if (sec.key !== 'I' || sec.bar > 1) tabor(t, 0.17);
    }
    if ((e === 2 || e === 4) && sec.key !== 'I') tek(t, 0.05 * (0.8 + R() * 0.4));
    /* lira: arpeggio che sale e scende */
    var pat = [[0, -1], [4, -1], [2, 0], [4, 0], [7, 0], [4, 0]][e];
    pluck(tone(pat[0], pat[1]), t + (R() - 0.5) * 0.01, (e === 0 ? 0.22 : 0.11) * (0.88 + R() * 0.24), musicBus, e === 0 ? 1400 : 2600);
    if (P.mel && e === 0) {
      var at = t, line = P.mel[sec.bar];
      line.forEach(function (n) {
        var m = mx(n[1], 1), dur = n[0] * D_EIGHTH;
        if (sec.key === 'A') flute(m, at, dur * 0.94, sec.cycle % 2 ? 0.058 : 0.066);
        else { pluck(m, at, 0.24, musicBus, 3600); if (n[0] >= 3) celesta(m + 12, at + 0.02, 0.045, dur + 0.8); }
        at += dur;
      });
    }
  }
  /* ---- Giochi di gruppo. Rotte Segrete: canto di mare in 6/8, dorico, con flauto e tamburello.
     Cento Lanterne: notturno lento in 3/4, celesta e archi su una scala luminosa. ---- */
  var PARTY = {
    rotte: { root: 52, sc: [0, 2, 3, 5, 7, 9, 10], e: 0.19, form: ['I', 'A', 'B', 'A', 'B'], P: {
      I: { chords: [0, 0, 6, 0], mel: null },
      A: { chords: [0, 0, 6, 6, 0, 0, 6, 0], mel: [
        [[2, 4], [1, 4], [2, 4], [1, 5]], [[2, 4], [1, 2], [3, 0]], [[2, 3], [1, 3], [2, 3], [1, 4]], [[2, 3], [1, 1], [3, -1]],
        [[2, 4], [1, 4], [2, 5], [1, 6]], [[2, 7], [1, 6], [3, 4]], [[2, 6], [1, 5], [2, 3], [1, 1]], [[6, 0]]] },
      B: { chords: [2, 6, 0, 4, 2, 6, 4, 0], mel: [
        [[3, 9], [3, 8]], [[2, 8], [1, 7], [3, 6]], [[2, 7], [1, 6], [2, 4], [1, 2]], [[6, 4]],
        [[3, 9], [2, 8], [1, 9]], [[2, 10], [1, 8], [3, 6]], [[2, 5], [1, 4], [2, 3], [1, 1]], [[6, 0]]] } } },
    lanterne: { root: 53, sc: [0, 2, 4, 6, 7, 9, 11], e: 0.36, form: ['I', 'A', 'I', 'B', 'A'], P: {
      I: { chords: [0, 1, 0, 4], mel: null },
      A: { chords: [0, 1, 0, 5, 1, 4, 0, 0], mel: [
        [[3, 4], [3, 6]], [[4, 8], [2, 7]], [[3, 6], [3, 4]], [[6, 2]], [[3, 3], [3, 5]], [[4, 6], [2, 4]], [[2, 4], [4, 7]], [[6, null]]] },
      B: { chords: [5, 2, 1, 0, 5, 2, 4, 0], mel: [
        [[4, 9], [2, 7]], [[6, 6]], [[3, 8], [3, 5]], [[6, 4]], [[4, 9], [2, 11]], [[3, 9], [3, 6]], [[4, 5], [2, 6]], [[6, 4]]] } } }
  };
  function pt(S, d, oct) { var o = Math.floor(d / 7), k = ((d % 7) + 7) % 7; return S.root + S.sc[k] + 12 * (o + (oct || 0)); }
  function partyStep(t) {
    var S = PARTY[STYLE], s = M.step, e = s % 6, bar = Math.floor(s / 6), R = Math.random, sea = STYLE === 'rotte';
    var len = S.form.map(function (k) { return S.P[k].chords.length; }), total = len.reduce(function (a, b) { return a + b; }, 0), b = bar % total, cyc = Math.floor(bar / total), i = 0;
    while (b >= len[i]) b -= len[i++];
    var key = S.form[i], P = S.P[key], ch = P.chords[b], tone = function (k, oct) { return pt(S, ch + k, oct); };
    if (e === 0) {
      strings([tone(0, 0), tone(2, 0), tone(4, 0)], t, S.e * 6, sea ? 0.009 : 0.021);
      pluck(tone(0, -1), t, sea ? 0.26 : 0.2, musicBus, 1000);
      if (sea && (key !== 'I' || b > 1)) tabor(t, 0.15);
    }
    if (sea) {
      if (e === 3 && key !== 'I') { tabor(t, 0.07); tek(t, 0.03); }
      if (e === 2 || e === 3 || e === 5) [2, 4].forEach(function (k, j) { pluck(tone(k, 0), t + j * 0.014, 0.1 * (0.85 + R() * 0.3), musicBus, 2300); });
    } else {
      var arp = [0, 4, 7, 9, 7, 4][e];
      if (e) pluck(tone(arp, 0), t + (R() - 0.5) * 0.02, 0.085 * (0.85 + R() * 0.3), musicBus, 1900);
      if (key === 'I' && e === 3 && R() < 0.6) celesta(tone([4, 7, 9][Math.floor(R() * 3)], 1), t, 0.06, 2.6);
    }
    if (P.mel && e === 0) {
      var at = t;
      P.mel[b].forEach(function (n) {
        var dur = n[0] * S.e;
        if (n[1] !== null) {
          var m = pt(S, n[1], 1);
          if (sea) { if (key === 'A' || cyc % 2) flute(m, at, dur * 0.93, 0.058); else pluck(m, at, 0.24, musicBus, 3600); }
          else { celesta(m, at, 0.1, dur + 1.6); if (key === 'B' && n[0] >= 3) flute(m - 12, at, dur * 0.95, 0.03); }
        }
        at += dur;
      });
    }
  }
  var music = {
    start: function () {
      if (!set.music || M.on) return;
      if (!ensure()) return;
      M.on = true; M.next = ctx.currentTime + 0.3; M.step = 0; M.theme = M.want;
      M.timer = setInterval(tick, 120); applyVolumes(); warm(M.want);
    },
    stop: function () { M.on = false; clearInterval(M.timer); if (ctx) applyVolumes(); },
    theme: function (s) { M.want = THEMES[s] ? s : 'none'; if (M.on) warm(M.want); },
    get playing() { return M.on; }
  };

  /* ---- Rumori delle carte: carta che striscia sul legno, schiocco sul tavolo, mescolata ---- */
  function nsrc(t, dur) { var s = ctx.createBufferSource(); s.buffer = NOISE; s.start(t, Math.random() * 1.6, dur + 0.05); return s; }
  function slide(t, vol, dur, f) {
    var s = nsrc(t, dur), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = 700;
    bp.type = 'bandpass'; bp.Q.value = 0.7; bp.frequency.setValueAtTime(f, t); bp.frequency.linearRampToValueAtTime(f * 0.62, t + dur);
    var curve = new Float32Array(40);
    for (var i = 0; i < 40; i++) { var x = i / 39, envv = x < 0.12 ? x / 0.12 : Math.pow(1 - (x - 0.12) / 0.88, 1.6); curve[i] = Math.max(0.0001, vol * envv * (0.65 + Math.random() * 0.35)); }
    g.gain.setValueAtTime(0.0001, t); g.gain.setValueCurveAtTime(curve, t + 0.001, dur);
    s.connect(hp); hp.connect(bp); bp.connect(g); g.connect(sfxBus);
  }
  function tap(t, vol, low) {
    var s = nsrc(t, 0.02), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = 1800;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.55, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);
    s.connect(hp); hp.connect(g); g.connect(sfxBus);
    var o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(low || 210, t); o.frequency.exponentialRampToValueAtTime((low || 210) * 0.55, t + 0.045);
    og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(vol * 0.32, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(og); og.connect(sfxBus); o.start(t); o.stop(t + 0.08);
    var s2 = nsrc(t, 0.05), lp = ctx.createBiquadFilter(), g2 = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 750;
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(vol * 0.45, t + 0.002); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    s2.connect(lp); lp.connect(g2); g2.connect(sfxBus);
  }
  function click(t, vol, f, q) {
    var s = nsrc(t, 0.01), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q || 1.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + (q > 5 ? 0.06 : 0.006));
    s.connect(bp); bp.connect(g); g.connect(sfxBus);
  }
  function jingle(t, vol) {
    [0, 0.11, 0.19].forEach(function (dt, k) {
      var s = nsrc(t + dt, 0.2), g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + dt); g.gain.linearRampToValueAtTime(vol * (1 - k * 0.2), t + dt + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.18);
      [5300, 7400, 9700].forEach(function (f) { var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * (0.97 + Math.random() * 0.06); bp.Q.value = 14; s.connect(bp); bp.connect(g); });
      g.connect(sfxBus);
    });
  }
  function whoosh(t, vol, dur, f0, f1) {
    var s = nsrc(t, dur), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(sfxBus);
  }
  function boom(t, vol, f) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(f || 95, t); o.frequency.exponentialRampToValueAtTime((f || 95) * 0.45, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.45);
    var n = ctx.createBufferSource(); n.buffer = NOISE; var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(vol * 0.4, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    n.connect(lp); lp.connect(ng); ng.connect(sfxBus); n.start(t, Math.random(), 0.15);
  }
  function chord() { if (PARTY[STYLE]) return [0, 2, 4, 7].map(function (k) { return pt(PARTY[STYLE], k, 1); }); if (STYLE === 'duello') return [62, 66, 69, 72]; if (STYLE === 'sabbie') return [62, 66, 69, 74]; if (STYLE === 'feudo') return [62, 65, 69, 74]; var T = THEMES[M.theme] || THEMES.none; return [0, 2, 4, 7].map(function (k) { return deg(T, k, 1); }); }

  var SFX = {
    card: function (t) { slide(t, 0.45, 0.085, 3200); tap(t + 0.075, 0.55); },
    deal: function (t) { slide(t, 0.22, 0.055, 3800); tap(t + 0.045, 0.26, 260); },
    select: function (t) { slide(t, 0.13, 0.045, 2400); },
    shuffle: function (t) {
      for (var i = 0; i < 34; i++) click(t + i * 0.021 + Math.random() * 0.006, 0.12 + Math.random() * 0.14, 2600 + Math.random() * 3200);
      slide(t + 0.74, 0.32, 0.26, 1900); tap(t + 1.0, 0.35, 160);
    },
    gather: function (t) { slide(t, 0.25, 0.07, 3000); slide(t + 0.05, 0.22, 0.07, 2700); slide(t + 0.1, 0.25, 0.09, 2500); tap(t + 0.19, 0.4, 170); },
    stamp: function (t) { tap(t, 0.7, 130); slide(t + 0.01, 0.12, 0.05, 1800); },
    flip: function (t) { slide(t, 0.3, 0.07, 2200); tap(t + 0.06, 0.35); },
    turn: function (t) { var c = chord(); pluck(c[2] + 12, t, 0.34, sfxBus, 4200); pluck(c[3] + 12, t + 0.13, 0.3, sfxBus, 4200); },
    win: function (t) { var c = chord(); c.slice(0, 3).forEach(function (m, i) { pluck(m + 12, t + i * 0.07, 0.3, sfxBus, 4000); }); },
    good: function (t) { var c = chord(); c.forEach(function (m, i) { pluck(m + 12, t + i * 0.09, 0.34, sfxBus, 4200); }); bell(c[0] + 24, t + 0.4, 0.05, sfxBus); },
    bad: function (t) { var c = chord(); [c[2], c[1], c[0] - 1].forEach(function (m, i) { pluck(m, t + i * 0.16, 0.4, sfxBus, 1800); }); },
    wizard: function (t) { whoosh(t, 0.16, 0.6, 700, 5200); var c = chord(); c.forEach(function (m, i) { bell(m + 24, t + 0.05 + i * 0.06, 0.05, sfxBus); }); },
    jester: function (t) { jingle(t, 0.45); },
    tick: function (t) { click(t, 0.5, 1850, 9); },
    tile: function (t) { slide(t, 0.18, 0.05, 1500); tap(t + 0.04, 0.85, 120); click(t + 0.045, 0.25, 900, 3); },
    rotate: function (t) { click(t, 0.22, 1300, 2.5); tap(t + 0.01, 0.15, 260); },
    meeple: function (t) { tap(t, 0.6, 300); click(t + 0.004, 0.3, 2400, 4); tap(t + 0.09, 0.25, 340); },
    score: function (t) { var c = chord(); [c[0], c[1], c[2]].forEach(function (m, i) { pluck(m, t + i * 0.07, 0.3, sfxBus, 3600); }); },
    ui: function (t) { click(t, 0.12, 3000, 1.2); },
    coin: function (t) { click(t, 0.32, 5200, 12); click(t + 0.07, 0.26, 4300, 12); click(t + 0.15, 0.18, 6100, 12); },
    war: function (t) { boom(t, 0.55, 100); boom(t + 0.17, 0.4, 90); boom(t + 0.34, 0.62, 80); },
    wonder: function (t) { var c = chord(); whoosh(t, 0.1, 0.7, 500, 3600); [0, 1, 2, 3].forEach(function (i) { pluck(c[i] + 12, t + 0.05 + i * 0.1, 0.3, sfxBus, 4400); }); bell(c[0] + 24, t + 0.5, 0.06, sfxBus); bell(c[2] + 24, t + 0.66, 0.05, sfxBus); },
    end: function (t) { var c = chord(); c.concat([c[0] + 12, c[2] + 12]).forEach(function (m, i) { pluck(m + 12, t + i * 0.1, 0.32, sfxBus, 4400); }); [0, 1, 2].forEach(function (i) { bell(c[i] + 24, t + 0.7 + i * 0.15, 0.04, sfxBus); }); }
  };
  function sfx(name, delay) {
    if (!set.sfx || !ctx || ctx.state !== 'running' || !SFX[name]) return;
    SFX[name](ctx.currentTime + 0.005 + (delay || 0));
  }

  document.addEventListener('visibilitychange', function () {
    hidden = document.hidden;
    if (!ctx) return;
    if (!hidden && M.on) M.next = Math.max(M.next, ctx.currentTime + 0.2);
    applyVolumes();
  });

  if (root.__TEST__) root.__soundDebug = function () { return { ctx: ctx, master: master, musicBus: musicBus, sfxBus: sfxBus }; };
  root.Sound = {
    unlock: function () { ensure(); if (set.music) music.start(); },
    sfx: sfx, music: music,
    settings: function () { return Object.assign({}, set); },
    set: function (k, v) {
      set[k] = v; saveSet();
      if (k === 'music') { if (v) { ensure(); music.start(); } else music.stop(); }
      applyVolumes();
    },
    duck: function (on) { duckLevel = on ? 0.3 : 1; applyVolumes(); },
    vibrate: function (ms) { if (set.vibrate && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } },
    ctx: function () { return ensure(); }
  };
})(typeof self !== 'undefined' ? self : this);
