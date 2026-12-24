// What a board sounds like if you put your ear to it. Worked out here; nothing is played back.
export function make() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), out = A.createGain(), R = A.sampleRate; out.gain.value = 0; out.connect(A.destination); const nb = A.createBuffer(1, R, R), nd = nb.getChannelData(0); for (let i = 0; i < R; i++) nd[i] = Math.random() * 2 - 1; let busy = 0, hum = null;
  const env = (g, v, a, d) => { const t = A.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + a + d); }, tone = (f, v, d, type = 'sine', to = f, a = .003) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; if (to !== f) o.frequency.exponentialRampToValueAtTime(to, A.currentTime + a + d); env(g, v, a, d); o.connect(g).connect(out); o.start(); o.stop(A.currentTime + a + d + .1); }, hiss = (f, q, v, d, type = 'bandpass', a = .003) => { const s = A.createBufferSource(), k = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; s.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; env(g, v, a, d); s.connect(k).connect(g).connect(out); s.start(0, Math.random()); s.stop(A.currentTime + a + d + .1); };
  return {
    on(q) { A.resume(); out.gain.setTargetAtTime(q ? .5 : 0, A.currentTime, .08); if (q && !hum) { hum = A.createGain(); hum.gain.value = .012; for (const [f, v] of [[100, 1], [200, .5], [300, .22], [600, .06]]) { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(hum); o.start(); } hum.connect(out); } },
    click() { hiss(3200, 4, .25, .025); tone(1900, .06, .03, 'square'); },
    lift() { hiss(2400, 3, .12, .05); tone(420, .06, .09, 'triangle', 760); },
    land(w, v) { const n = performance.now(); if (n - busy < 25) return; busy = n; const k = Math.min(1, v); tone(900 / (w * .3 + .6), .13 * k, .06, 'triangle', 300 / (w * .3 + .6)); hiss(2600 / (w * .2 + .6), 3, .2 * k, .03); },
    snip() { hiss(5200, 2, .3, .06); tone(2600, .08, .05, 'sawtooth', 200); },
    solder() { hiss(4200, .7, .1, .5, 'highpass', .05); tone(660, .05, .3, 'sine', 880); },
    squeak() { tone(700, .12, .16, 'sine', 1500); },
    charge(s) { tone(90, .2, .1, 'sawtooth', 1400, s); hiss(5000, 1, .14, .1, 'bandpass', s); },
    boom() { tone(120, .9, 1.1, 'sine', 28); hiss(420, .6, .9, .9, 'lowpass'); hiss(3000, .8, .4, .3); }
  };
}
