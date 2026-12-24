// What a room this size sounds like: threads that ping, things that land, one bomb. All worked out here, nothing is played back.
export function make() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), out = A.createGain(), wet = A.createGain(), hall = A.createConvolver(), R = A.sampleRate, L = R * 2.6 | 0, b = A.createBuffer(2, L, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let s = 0; for (let i = 0; i < L; i++) { const t = i / R; s += (Math.random() * 2 - 1 - s) * (.55 * Math.exp(-t * .9) + .05); d[i] = s * Math.exp(-t * 2.3); } } hall.buffer = b; out.gain.value = 0; wet.gain.value = .55; out.connect(A.destination); out.connect(hall); hall.connect(wet); wet.connect(A.destination);
  const nb = A.createBuffer(1, R, R), nd = nb.getChannelData(0); for (let i = 0; i < R; i++) nd[i] = Math.random() * 2 - 1; let busy = 0;
  const env = (g, v, a, d) => { const t = A.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + a + d); }, tone = (f, v, d, type = 'sine', to = f) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; if (to !== f) o.frequency.exponentialRampToValueAtTime(to, A.currentTime + d); env(g, v, .003, d); o.connect(g).connect(out); o.start(); o.stop(A.currentTime + d + .1); }, hiss = (f, q, v, d, type = 'bandpass') => { const s = A.createBufferSource(), k = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; s.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; env(g, v, .004, d); s.connect(k).connect(g).connect(out); s.start(0, Math.random()); s.stop(A.currentTime + d + .1); };
  return {
    on(q) { A.resume(); out.gain.setTargetAtTime(q ? .5 : 0, A.currentTime, .08); },
    tick(r) { const n = performance.now(); if (n - busy < 45) return; busy = n; const f = [523, 587, 659, 784, 880, 1047, 1175][Math.min(6, .9 / r | 0)]; tone(f * 2, .035, .7, 'triangle'); tone(f * 5.4, .008, .25); },
    thud(r, v) { const n = performance.now(); if (n - busy < 22) return; busy = n; const k = Math.min(1, v / 8); tone(170 / (r + .35), .22 * k, .16, 'sine', 60 / (r + .3)); hiss(900 / (r + .25), 2.5, .2 * k, .07); if (r < .3) tone(1400 + Math.random() * 1600, .035 * k, .22, 'triangle'); },
    snip() { hiss(5200, 3, .16, .035); setTimeout(() => hiss(3600, 3, .18, .04), 60); },
    fuse(s) { hiss(6500, .8, .14, s); },
    boom() { tone(95, .9, 1.6, 'sine', 24); hiss(240, .6, .9, 1.5, 'lowpass'); hiss(1800, .7, .3, .5); }
  };
}
