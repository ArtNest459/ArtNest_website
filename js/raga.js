/* =========================================
   ARTNEST TREASURES — CARNATIC: VEENA · MRIDANGAM · TANPURA
   South Indian (Karnataka) classical ambience generated live with
   the Web Audio API, so it is original and free to use:
   · Tanpura: Pa – Sa – Sa – low Sa drone
   · Mridangam: Adi talam (8 beats) — "thom" bass strokes with the
     upward bend, ringing "nam" / "dhi" and crisp "ta" / "ki" strokes
   · Venu (bamboo flute): the lead, playing composed, singable
     phrases in Raga Hamsadhwani (S R2 G3 P N3) — bright and joyful,
     much loved in Karnataka — with glides and gentle gamakas
   · Veena: answers the flute and marks the cycle on Sa and Pa
   Off by default; the speaker button starts and stops it. Pauses
   while the tab is hidden.
   ========================================= */

(() => {
  const btn = document.querySelector(".sound-toggle");
  if (!btn) return;

  const SA = 146.83;                       // D3
  const RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 15 / 8]; // Hamsadhwani: S R2 G3 P N3
  const NOTES = [];                        // three octaves
  [1, 2, 4].forEach((o) => RATIOS.forEach((r) => NOTES.push(SA * o * r)));
  const HOME = 5;                          // middle Sa
  const BEAT = 0.56;                       // seconds per beat (~107 bpm, lively madhyama kalam)

  let ctx, master, bus, verb, playing = false, timer = 0;
  let nextBeat = 0, beatNo = 0, melodyAt = 0;

  /* ---------- setup ---------- */
  const build = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    bus = ctx.createGain(); bus.connect(master);
    verb = ctx.createConvolver();
    const len = ctx.sampleRate * 3.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
    }
    verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.32;
    verb.connect(wet).connect(master);
  };

  const send = (node, gain = 1, reverb = 1) => {
    const g = ctx.createGain(); g.gain.value = gain;
    node.connect(g); g.connect(bus);
    const r = ctx.createGain(); r.gain.value = reverb;
    g.connect(r).connect(verb);
  };

  /* ---------- tanpura ---------- */
  const tanpura = (freq, t) => {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = "sawtooth"; o2.type = "sawtooth";
    o.frequency.value = freq; o2.frequency.value = freq * 1.003;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 2;
    f.frequency.setValueAtTime(2000, t);
    f.frequency.exponentialRampToValueAtTime(500, t + 4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.03, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    o.connect(f); o2.connect(f); f.connect(g); send(g, 1, 0.6);
    o.start(t); o2.start(t); o.stop(t + 5.1); o2.stop(t + 5.1);
  };

  /* ---------- veena (Karplus–Strong plucked string) ---------- */
  const sitarCache = new Map();
  const sitarBuffer = (freq) => {
    const key = Math.round(freq * 10);
    if (sitarCache.has(key)) return sitarCache.get(key);
    const sr = ctx.sampleRate, dur = 3.2, N = Math.round(sr / freq);
    const buf = ctx.createBuffer(1, Math.round(sr * dur), sr), d = buf.getChannelData(0);
    const line = new Float32Array(N);
    for (let i = 0; i < N; i++) line[i] = Math.random() * 2 - 1;
    let p = 0, prev = 0;
    for (let i = 0; i < d.length; i++) {
      const cur = line[p];
      const avg = 0.997 * (0.5 * cur + 0.5 * prev);
      prev = cur; line[p] = avg; p = (p + 1) % N;
      // jawari: a soft asymmetric clip gives the sitar's buzzing brightness
      d[i] = cur > 0 ? Math.tanh(cur * 1.8) * 0.75 : cur * 0.9;
    }
    sitarCache.set(key, buf);
    return buf;
  };

  // veena pluck: optional glide in from `from`, and a kampita gamaka
  // (gentle oscillation toward the next note) on held notes
  const sitar = (to, t, from = to, glide = 0, vol = 0.32, hold = 0) => {
    const src = ctx.createBufferSource();
    src.buffer = sitarBuffer(to);
    src.playbackRate.setValueAtTime(from / to, t);
    if (glide) src.playbackRate.exponentialRampToValueAtTime(1, t + glide);
    if (hold > 0.9) {
      const g0 = t + Math.max(glide, 0.15) + 0.15;
      for (let k = 0; k < Math.floor(hold / 0.32); k++) {
        src.playbackRate.setValueAtTime(1, g0 + k * 0.32);
        src.playbackRate.linearRampToValueAtTime(1.06, g0 + k * 0.32 + 0.14);
        src.playbackRate.linearRampToValueAtTime(1, g0 + k * 0.32 + 0.3);
      }
    }
    const body = ctx.createBiquadFilter(); body.type = "peaking"; body.frequency.value = 900; body.gain.value = 5; body.Q.value = 0.9;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 110;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);
    src.connect(hp).connect(body).connect(g); send(g, 1, 1);
    src.start(t); src.stop(t + 3.2);
  };

  /* ---------- mridangam ---------- */
  let NOISE;
  const noiseBuf = () => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    return b;
  };

  // right head (valanthalai): pitched ring tuned to Sa, with a tap
  const dayan = (t, open = true, vol = 0.22) => {
    const f = SA * 2;
    [[1, 1], [2.01, 0.35], [3.02, 0.18]].forEach(([m, a]) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f * m;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol * a, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.7 : 0.12) / m);
      o.connect(g); send(g, 1, 0.35);
      o.start(t); o.stop(t + 0.8);
    });
    const n = ctx.createBufferSource(); n.buffer = NOISE;
    const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 3200; nf.Q.value = 1.5;
    const ng = ctx.createGain(); ng.gain.value = vol * 0.5;
    n.connect(nf).connect(ng); send(ng, 1, 0.2);
    n.start(t);
  };

  // left head (thoppi): deep "thom" whose pitch rises after the stroke
  const bayan = (t, vol = 0.5) => {
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(68, t);
    o.frequency.exponentialRampToValueAtTime(98, t + 0.28);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    o.connect(g); send(g, 1, 0.25);
    o.start(t); o.stop(t + 0.9);
  };

  // Adi talam, two strokes per beat (8 beats = 16 strokes):
  // tha ka dhi mi | tha ka ju nu  — rendered as thom / ta / nam / ki strokes
  const THEKA = ["thom", "ki", "nam", "ta", "dhi", "ki", "nam", "-",
                 "thom", "ta", "dhi", "ki", "nam", "ta", "thom", "ki"];
  const stroke = (bol, t, accent) => {
    const v = accent ? 1.2 : 1;
    if (bol === "thom") { bayan(t, 0.5 * v); dayan(t, false, 0.08 * v); }
    if (bol === "dhi") { bayan(t, 0.34 * v); dayan(t, true, 0.18 * v); }
    if (bol === "nam") dayan(t, true, 0.2 * v);
    if (bol === "ta") dayan(t, false, 0.16 * v);
    if (bol === "ki") dayan(t, false, 0.1 * v);
  };

  /* ---------- venu (bamboo flute) ---------- */
  const flute = (from, to, t, dur, vol = 0.085) => {
    const o = ctx.createOscillator(), h = ctx.createOscillator();
    o.type = "sine"; h.type = "triangle";
    const glide = from === to ? 0 : Math.min(0.12, dur * 0.3);
    [[o, 1], [h, 2]].forEach(([osc, m]) => {
      osc.frequency.setValueAtTime(from * m, t);
      if (glide) osc.frequency.exponentialRampToValueAtTime(to * m, t + glide);
    });
    // gentle gamaka on longer notes
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 5.5;
    lg.gain.setValueAtTime(0, t);
    if (dur > BEAT * 0.9) lg.gain.linearRampToValueAtTime(to * 0.012, t + dur * 0.6);
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(h.frequency);
    // breath at the start of each note
    const n = ctx.createBufferSource(); n.buffer = NOISE;
    const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = to * 2.5; nf.Q.value = 3;
    const ng = ctx.createGain(); ng.gain.value = 0.05;
    n.connect(nf).connect(ng);
    const hg = ctx.createGain(); hg.gain.value = 0.18;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
    g.gain.setValueAtTime(vol, t + Math.max(0.06, dur - 0.08));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
    o.connect(g); h.connect(hg).connect(g); ng.connect(g); send(g, 1, 0.9);
    [o, h, lfo].forEach((x) => { x.start(t); x.stop(t + dur + 0.4); });
    n.start(t);
  };

  /* ---------- composed phrases in Hamsadhwani ----------
     Notes are scale steps from middle Sa (0 = Sa, 1 = Ri, 2 = Ga,
     3 = Pa, 4 = Ni, 5 = upper Sa, -1 = lower Ni); durations in beats. */
  const PHRASES = [
    [[2, .5], [3, .5], [4, .5], [5, .5], [4, .5], [3, .5], [2, .5], [1, .5], [0, 2]],
    [[0, .5], [1, .5], [2, .5], [3, .5], [2, .5], [1, .5], [0, .5], [-1, .5], [0, 2]],
    [[3, .5], [4, .5], [5, .5], [6, .5], [5, .5], [4, .5], [3, .5], [2, .5], [3, 2]],
    [[5, 1], [4, .5], [3, .5], [4, 1], [3, .5], [2, .5], [3, 1], [2, .5], [1, .5], [2, 2]],
    [[2, .5], [1, .5], [0, .5], [-1, .5], [0, .5], [1, .5], [2, .5], [3, .5], [4, 1], [5, 1]],
    [[5, .5], [5, .5], [4, .5], [3, .5], [2, 1], [3, .5], [4, .5], [5, 2]],
  ];
  const freqOf = (step) => NOTES[HOME + step];
  let phraseNo = 0, lastFreq = freqOf(2);

  const phrase = (t) => {
    // play phrases in order, each heard twice (call and repeat), the
    // repeat sometimes an octave of colour higher on the veena
    const p = PHRASES[Math.floor(phraseNo / 2) % PHRASES.length];
    const echo = phraseNo % 2 === 1;
    let at = t;
    p.forEach(([step, beats], k) => {
      const f = freqOf(step), dur = beats * BEAT;
      flute(lastFreq, f, at, dur * 0.95);
      // the veena answers the repeat on the strong notes
      if (echo && (beats >= 1 || k === 0)) sitar(f, at, f, 0, 0.18, beats >= 2 ? dur : 0);
      lastFreq = f;
      at += dur;
    });
    phraseNo++;
    return at;
  };

  /* ---------- scheduler (look-ahead) ---------- */
  const schedule = () => {
    while (nextBeat < ctx.currentTime + 0.25) {
      const m = beatNo % 8;
      stroke(THEKA[m * 2], nextBeat, m === 0);
      stroke(THEKA[m * 2 + 1], nextBeat + BEAT / 2, false);
      if (beatNo % 4 === 0) tanpura([SA * 0.75, SA, SA, SA / 2][(beatNo / 4) % 4], nextBeat);
      if (m === 0) sitar(NOTES[HOME], nextBeat, NOTES[HOME], 0, 0.14);
      if (m === 4) sitar(NOTES[HOME - 2], nextBeat, NOTES[HOME - 2], 0, 0.1);
      if (beatNo >= 8 && nextBeat >= melodyAt) {
        melodyAt = phrase(nextBeat) + BEAT * (phraseNo % 2 ? 1 : 2);
      }
      nextBeat += BEAT;
      beatNo++;
    }
  };

  const start = () => {
    if (!ctx) { build(); NOISE = noiseBuf(); }
    ctx.resume();
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.8, now + 2.5);
    nextBeat = now + 0.15; beatNo = 0; melodyAt = 0; phraseNo = 0;
    schedule();
    timer = setInterval(schedule, 80);
  };

  const stop = () => {
    clearInterval(timer);
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8);
    setTimeout(() => { if (!playing) ctx.suspend(); }, 900);
  };

  btn.addEventListener("click", () => {
    playing = !playing;
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    playing ? start() : stop();
  });

  document.addEventListener("visibilitychange", () => {
    if (!ctx || !playing) return;
    if (document.hidden) { clearInterval(timer); ctx.suspend(); }
    else {
      ctx.resume().then(() => {
        nextBeat = ctx.currentTime + 0.1;
        schedule();
        timer = setInterval(schedule, 80);
      });
    }
  });
})();
