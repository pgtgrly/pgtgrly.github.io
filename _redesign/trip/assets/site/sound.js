// The radio. Slow notes, each of which leaves a ring of its own colour on the wall. Nothing plays until the button is pressed.
export function noises(button, ring) {
  let ac,
    out,
    wet,
    drone,
    on = false,
    strange = 0,
    calm = 0,
    next = 0,
    n = 0,
    noise;
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21],
    ROOT = 146.83,
    wow = [];
  const start = () => {
    ac = new AudioContext();
    out = ac.createGain();
    out.gain.value = 0.5;
    const c = ac.createDynamicsCompressor();
    out.connect(c).connect(ac.destination);
    const d = ac.createDelay(2),
      f = ac.createGain(),
      l = ac.createBiquadFilter();
    d.delayTime.value = 0.47;
    f.gain.value = 0.56;
    l.type = 'lowpass';
    l.frequency.value = 1500;
    wet = ac.createGain();
    wet.gain.value = 0.5;
    wet.connect(d);
    d.connect(l).connect(f).connect(d);
    l.connect(out);
    drone = ac.createGain();
    drone.gain.value = 0.0;
    drone.connect(out);
    drone.connect(wet);
    for (const [r, g] of [
      [0.5, 0.5],
      [0.75, 0.22],
      [1, 0.2],
      [1.5, 0.1],
    ]) {
      const o = ac.createOscillator(),
        a = ac.createGain();
      o.type = 'triangle';
      o.frequency.value = ROOT * r;
      a.gain.value = g;
      o.connect(a).connect(drone);
      o.start();
      wow.push(o);
    }
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const b = noise.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  };
  button?.addEventListener('click', () => {
    on = !on;
    button.setAttribute('aria-pressed', on);
    button.textContent = on ? 'Sound on' : 'Sound off';
    if (on && !ac) start();
    on ? ac.resume() : ac?.suspend();
    if (on) {
      next = 0;
      drone.gain.setTargetAtTime(0.1, ac.currentTime, 1.5);
    }
  });
  const note = (f, len, g, type = 'sine') => {
    const o = ac.createOscillator(),
      a = ac.createGain(),
      T = ac.currentTime + 0.02;
    o.type = type;
    o.frequency.setValueAtTime(f, T);
    o.detune.setValueAtTime(0, T);
    o.detune.linearRampToValueAtTime(-60 * strange, T + len);
    a.gain.setValueAtTime(0, T);
    a.gain.linearRampToValueAtTime(g, T + 0.03);
    a.gain.exponentialRampToValueAtTime(0.0005, T + len);
    o.connect(a);
    a.connect(out);
    a.connect(wet);
    o.start(T);
    o.stop(T + len + 0.05);
  };
  const hiss = (len, f, to, q, g, type = 'bandpass') => {
    if (!on) return;
    const s = ac.createBufferSource(),
      b = ac.createBiquadFilter(),
      a = ac.createGain(),
      T = ac.currentTime;
    s.buffer = noise;
    s.loop = true;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, T);
    b.frequency.exponentialRampToValueAtTime(to, T + len);
    a.gain.setValueAtTime(0.0005, T);
    a.gain.linearRampToValueAtTime(g, T + len * 0.3);
    a.gain.exponentialRampToValueAtTime(0.0005, T + len);
    s.connect(b).connect(a).connect(out);
    s.start(T, Math.random());
    s.stop(T + len + 0.05);
  };
  return {
    at(s, u, k) {
      strange = s;
      calm = k;
      if (!on) return;
      const T = ac.currentTime;
      wow.forEach((o, i) =>
        o.detune.setTargetAtTime(Math.sin(T * (0.2 + 0.07 * i) + i) * (4 + 34 * s), T, 0.3),
      );
      if (T < next) return;
      next = T + (calm > 0.5 ? 2.6 : 1.7 - 0.5 * s) * (0.8 + 0.5 * Math.random());
      const i = Math.floor(Math.random() * SCALE.length);
      note(ROOT * 2 ** (SCALE[i] / 12), 2.6, 0.16, 'sine');
      if (Math.random() < s * 0.7)
        note(ROOT * 2 ** (SCALE[(i + 2) % SCALE.length] / 12) * 2, 2.2, 0.05, 'triangle');
      ring(i + n++);
    },
    touch(name) {
      if (!on) return;
      const f =
        {
          cup: 1318,
          table: 220,
          chair: 110,
          tiles: 660,
          lamp: 880,
          radio: 440,
          pot: 330,
          plant: 587,
          picture: 392,
          curtain: 294,
          floor: 147,
          rug: 165,
        }[name] || 247;
      note(f, name === 'cup' ? 1.8 : 1.1, 0.22, name === 'chair' ? 'triangle' : 'sine');
    },
    fuse() {
      hiss(1.15, 4800, 8000, 1.2, 0.16);
    },
    whoomp() {
      if (!on) return;
      hiss(4.2, 240, 900, 0.7, 0.5, 'lowpass');
      const o = ac.createOscillator(),
        a = ac.createGain(),
        T = ac.currentTime;
      o.frequency.setValueAtTime(70, T);
      o.frequency.exponentialRampToValueAtTime(320, T + 1.9);
      o.frequency.exponentialRampToValueAtTime(73, T + 4.4);
      a.gain.setValueAtTime(0.0005, T);
      a.gain.linearRampToValueAtTime(0.28, T + 0.5);
      a.gain.exponentialRampToValueAtTime(0.0005, T + 4.6);
      o.connect(a);
      a.connect(out);
      a.connect(wet);
      o.start(T);
      o.stop(T + 4.7);
    },
  };
}
