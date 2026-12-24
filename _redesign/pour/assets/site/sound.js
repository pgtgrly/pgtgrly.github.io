// Every sound is made here: drops, a thick stream, a fuse and a thud.
let A, out, noise, run, hiss, on = false, lastP = 0;
const osc = (f0, f1, t, v, type = 'sine', pan = 0, at = 0) => { const n = A.currentTime + at, o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0001, n + t); p.pan.value = Math.max(-1, Math.min(1, pan)); o.connect(g).connect(p).connect(out); o.start(n); o.stop(n + t + .02); };
const puff = (f, q, t, v, type = 'lowpass', to = f) => { const n = A.currentTime, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, n); b.frequency.exponentialRampToValueAtTime(to, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(b).connect(g).connect(out); s.start(n, Math.random()); s.stop(n + t); };
const steady = (f, q, type) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { g: g.gain, f: b.frequency }; };
const hear = (k, x = 0, v = 1) => {
  if (!on) return; const n = A.currentTime, pan = x / 2.4;
  if (k === 'plip' || k === 'pat') { if (n - lastP < .045) return; lastP = n; const s = Math.min(1, Math.cbrt(v / 6e-5)), f = (k === 'plip' ? 300 : 150) * (1.35 - s * .6) * (.9 + Math.random() * .2); if (k === 'plip') { osc(f, f * 2.1, .10, .05 + .07 * s, 'sine', pan); osc(f * .5, f * .3, .16, .05 * s, 'sine', pan); } else osc(f, f * .5, .09, .035 + .05 * s, 'sine', pan); }
  else if (k === 'run') { run.g.setTargetAtTime(v ? .11 : 0, n, v ? .06 : .18); run.f.setTargetAtTime(220 + 60 * Math.sin(n * 9), n, .05); }
  else if (k === 'hiss') { hiss.g.cancelScheduledValues(n); hiss.g.setTargetAtTime(.03 + Math.random() * .03, n, .01); hiss.g.setTargetAtTime(0, n + .08, .05); }
  else if (k === 'pssh') puff(4200, .7, .5, .12, 'bandpass', 900); else if (k === 'thud') { osc(95, 34, .5, .5 * v); puff(420, .5, .22, .2 * v, 'lowpass', 90); } else if (k === 'gulp') { osc(120, 260, .16, .22); osc(210, 90, .2, .2, 'sine', 0, .15); }
  else if (k === 'boom') { osc(120, 24, 1.7, .75); osc(62, 20, 2.2, .5, 'triangle'); puff(1800, .3, 1.5, .42, 'lowpass', 60); osc(70, 210, 4.4, .06, 'sine', 0, .5); }
};
export function start() {
  if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); const c = A.createDynamicsCompressor(); out.connect(c).connect(A.destination); noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .94 + w * .06; d[i] = b * 2.4 + w * .22; } run = steady(230, 1.4, 'lowpass'); hiss = steady(5200, .8, 'highpass'); document.addEventListener('visibilitychange', () => { if (document.hidden) A.suspend(); else if (on) A.resume(); }); }
  A.resume(); on = true; out.gain.setTargetAtTime(.8, A.currentTime, .05); osc(180, 360, .12, .08); return hear;
}
export function stop() { on = false; out?.gain.setTargetAtTime(0, A.currentTime, .05); }
