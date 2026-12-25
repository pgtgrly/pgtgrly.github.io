// Paper, a press and a bang, made from noise. Nothing plays until the button is pressed.
export function sounds() {
  let a = null,
    out = null,
    on = false,
    hiss = null;
  const start = () => {
    a = new AudioContext();
    out = a.createGain();
    out.gain.value = 0.5;
    const c = a.createDynamicsCompressor();
    out.connect(c);
    c.connect(a.destination);
    hiss = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  const noise = (when, len, f0, f1, vol, type = 'bandpass', Q = 0.8) => {
    if (!on) return;
    const t = a.currentTime + when,
      s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = hiss;
    f.type = type;
    f.Q.value = Q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + len * 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f);
    f.connect(g);
    g.connect(out);
    s.start(t, Math.random());
    s.stop(t + len + 0.05);
  };
  const tone = (when, len, f0, f1, vol, type = 'sine') => {
    if (!on) return;
    const t = a.currentTime + when,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  };
  return {
    toggle() {
      if (!a) start();
      on = !on;
      if (on) {
        a.resume();
        this.paper(0.6);
      }
      return on;
    },
    hush() {
      if (a && a.state === 'running') a.suspend();
    },
    paper(v) {
      if (on && a.state !== 'running') a.resume();
      for (let i = 0; i < 5; i++)
        noise(
          i * 0.035 + Math.random() * 0.05,
          0.05 + Math.random() * 0.09,
          2600 + Math.random() * 3800,
          1500,
          0.2 * v,
        );
    },
    air() {
      noise(0, 0.9, 380, 900, 0.1);
    },
    tick(v) {
      noise(0, 0.03, 3200, 2200, 0.22 * v, 'bandpass', 4);
      tone(0, 0.05, 1500, 900, 0.05 * v, 'triangle');
    },
    press() {
      for (let i = 0; i < 4; i++) {
        tone(i * 0.42, 0.3, 86, 48, 0.3);
        noise(i * 0.42, 0.34, 300, 160, 0.22, 'lowpass');
      }
    },
    fuse() {
      noise(0, 2.1, 5200, 7600, 0.09, 'highpass');
    },
    boom() {
      tone(0, 1.1, 118, 26, 0.8);
      noise(0, 1.3, 900, 70, 0.75, 'lowpass');
      this.paper(1);
    },
    drip() {
      tone(0, 0.12, 420, 900, 0.14);
      tone(0.13, 0.16, 330, 760, 0.1);
      noise(0.1, 0.3, 700, 300, 0.1);
    },
  };
}
