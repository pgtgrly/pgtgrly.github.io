// Every pane has a note, like the rim of a wine glass: high panes sing high, and each colour has its own place in the scale. Silent until asked.
let ctx, out, rainG, purrG;
const SCALE = [0, 2, 4, 7, 9];
export const bells = {
  on: false,
  toggle() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain();
      const d = ctx.createDelay(1),
        f = ctx.createGain(),
        lp = ctx.createBiquadFilter(),
        wet = ctx.createGain();
      d.delayTime.value = 0.19;
      f.gain.value = 0.62;
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      wet.gain.value = 0.55;
      out.connect(ctx.destination);
      out.connect(d);
      d.connect(lp);
      lp.connect(f);
      f.connect(d);
      lp.connect(wet);
      wet.connect(ctx.destination);
      const n = this.noise(3);
      n.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      bp.Q.value = 0.4;
      rainG = ctx.createGain();
      rainG.gain.value = 0;
      n.connect(bp);
      bp.connect(rainG);
      rainG.connect(ctx.destination);
      n.start();
      const o = ctx.createOscillator(),
        am = ctx.createGain(),
        l = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 44;
      l.frequency.value = 23;
      l.connect(am.gain);
      am.gain.value = 0.5;
      purrG = ctx.createGain();
      purrG.gain.value = 0;
      const p = ctx.createBiquadFilter();
      p.frequency.value = 220;
      o.connect(p);
      p.connect(am);
      am.connect(purrG);
      purrG.connect(ctx.destination);
      o.start();
      l.start();
    }
    this.on = !this.on;
    this.on ? ctx.resume() : ctx.suspend();
    return this.on;
  },
  noise(s) {
    const b = ctx.createBuffer(1, ctx.sampleRate * s, ctx.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const n = ctx.createBufferSource();
    n.buffer = b;
    return n;
  },
  ping(high, hue, loud = 1, wait = 0) {
    if (!this.on) return;
    const k = Math.round(high * 14) + Math.round(hue * 5),
      f = 220 * 2 ** ((SCALE[k % 5] + 12 * Math.floor(k / 5)) / 12),
      t = ctx.currentTime + wait;
    for (const [m, a, d] of [
      [1, 0.1, 2.6],
      [2.76, 0.045, 1.3],
      [5.4, 0.02, 0.6],
      [8.9, 0.008, 0.3],
    ]) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a * loud, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + d + 0.05);
    }
  },
  crash() {
    if (!this.on) return;
    const n = this.noise(0.5),
      h = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    h.type = 'highpass';
    h.frequency.value = 3200;
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    n.connect(h);
    h.connect(g);
    g.connect(out);
    n.start();
    for (let i = 0; i < 16; i++)
      this.ping(0.5 + Math.random() * 0.6, Math.random(), 0.35, 0.05 + Math.random() * 0.8);
  },
  thunder(far = 0.5) {
    if (!this.on) return;
    const t = ctx.currentTime + far * 1.6,
      n = this.noise(4),
      l = ctx.createBiquadFilter(),
      g = ctx.createGain();
    l.type = 'lowpass';
    l.frequency.setValueAtTime(420, t);
    l.frequency.exponentialRampToValueAtTime(60, t + 3.4);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.8);
    g.gain.linearRampToValueAtTime(0.35, t + 1.3);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.9);
    n.connect(l);
    l.connect(g);
    g.connect(out);
    n.start(t);
  },
  rain(v) {
    if (rainG) rainG.gain.setTargetAtTime(v * 0.06, ctx.currentTime, 0.8);
  },
  purr(v) {
    if (purrG) purrG.gain.setTargetAtTime(v * 0.05, ctx.currentTime, 0.3);
  },
};
