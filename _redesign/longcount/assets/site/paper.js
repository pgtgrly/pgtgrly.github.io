/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The band over the blog and the posts: today, cut into a course of stone. The light on it comes from the last tap.
import { LIST, CELL } from './signs.js';
import { read, dayOf } from './count.js';
const c = document.querySelector('.paper'),
  gl = c?.getContext('webgl', { alpha: false, antialias: false }),
  slow = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (gl) {
  const now = new Date(),
    d = read(dayOf(now.getFullYear(), now.getMonth() + 1, now.getDate())),
    M = CELL.month ?? 40,
    D = CELL.day ?? 20,
    U = CELL.unit ?? 59,
    row = [];
  d.long.forEach((n, i) => row.push([n, U + i]));
  row.push([d.number, D + d.sign], [d.day, M + d.month]);
  let W = 0,
    H = 0,
    tex = gl.createTexture(),
    aim = [0.25, 0.8],
    at = [0.25, 0.8],
    raf = 0;
  const cut = (x, text) => {
    for (const one of text.split(';')) {
      const t = one.trim().split(' ');
      if (t.length < 4) continue;
      const n = t.slice(1).map(Number),
        [w, s] = t[0] === 's' ? 'os' : t[0],
        A = (v) => (v * Math.PI) / 180,
        tone = w === '+' ? '#8c8c8c' : w === 'o' ? '#f0f0f0' : w === '-' ? '#5a5a5a' : '#202020';
      x.fillStyle = x.strokeStyle = tone;
      x.beginPath();
      x.lineCap = 'round';
      if (s === 'b') {
        x.save();
        x.translate(n[0], n[1]);
        x.rotate(A(n[5] || 0));
        x.roundRect(-n[2], -n[3], n[2] * 2, n[3] * 2, Math.min(n[4] ?? 2, n[2], n[3]));
        x.fill();
        x.restore();
      } else if (s === 'f') {
        x.lineWidth = n[5] * 2;
        x.roundRect(n[0] - n[2], n[1] - n[3], n[2] * 2, n[3] * 2, n[4]);
        x.stroke();
      } else if (s === 'e') {
        x.ellipse(n[0], n[1], n[2], n[3], A(n[4] || 0), 0, 7);
        x.fill();
      } else if (s === 'l') {
        x.lineWidth = n[4] * 2;
        x.moveTo(n[0], n[1]);
        x.lineTo(n[2], n[3]);
        x.stroke();
      } else if (s === 'c') {
        x.lineWidth = n[3] * 2;
        x.arc(n[0], n[1], n[2], 0, 7);
        x.stroke();
      } else if (s === 'a') {
        x.lineWidth = n[5] * 2;
        x.arc(n[0], n[1], n[2], A(n[3]), A(n[4]));
        x.stroke();
      } else if (s === 's') {
        x.lineWidth = n[6] * 2;
        for (let i = 0; i <= 60; i++) {
          const f = i / 60,
            r = n[2] + (n[3] - n[2]) * f,
            a = A(n[4] + (n[5] - n[4]) * f);
          x.lineTo(n[0] + r * Math.cos(a), n[1] + r * Math.sin(a));
        }
        x.stroke();
      }
    }
  };
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    },
    P = gl.createProgram();
  gl.attachShader(
    P,
    sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'),
  );
  gl.attachShader(
    P,
    sh(
      gl.FRAGMENT_SHADER,
      `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 R,L;float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*7.);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.3+n(p*4.7+9.)*.2;}
float H(vec2 p){vec2 q=p/R;return (texture2D(t,q).r*.55+texture2D(t,q+vec2(1.2,0.)/R).r*.225+texture2D(t,q-vec2(0.,1.2)/R).r*.225)*22.+fb(p*.035)*4.+fb(p*.16)*1.1+n(p*.55)*.32;}
void main(){vec2 p=u*R;float a=H(p);vec3 N=normalize(vec3(H(p-vec2(1.5,0.))-H(p+vec2(1.5,0.)),H(p-vec2(0.,1.5))-H(p+vec2(0.,1.5)),3.6));vec3 l=vec3(L*R-p,R.y*.55);float q=length(l)/R.y;l=normalize(l);float s=1.,k=.5+h(p);for(int i=0;i<16;i++){float d=(float(i)+k)*2.4;s=min(s,1.-(H(p+l.xy*d)-a-l.z*d*1.0)*.35);}s=clamp(s,0.,1.);float g=texture2D(t,u).r;vec3 c=mix(vec3(.40,.35,.26),vec3(.62,.56,.44),fb(p*.02+4.))*(.86+.28*n(p*.6))*(.80+.4*fb(p*.007));float w=fb(p*.022+2.)*.7+n(p*.21)*.3;c=mix(c,mix(vec3(.30,.045,.022),vec3(.40,.085,.045),fb(p*.05)),smoothstep(.16,.05,abs(g-.12))*(1.-.85*smoothstep(.60,.70,w)));c*=1.-.45*smoothstep(.72,.80,n(p*.11+5.))*smoothstep(.5,.7,fb(p*.012+7.));float e=max(1.-u.y*5.,u.y*3.4-2.3);c=mix(c,vec3(.055,.075,.022),smoothstep(.62,.86,fb(p*.03+11.)*.8+.42*e)*.85);vec3 o=c*(vec3(.16,.21,.23)+vec3(2.6,2.0,1.35)*max(dot(N,l),0.)*s/(1.+q*q*.35));gl_FragColor=vec4(pow(o/(o+.42)*1.18,vec3(.4545)),1.);}`,
    ),
  );
  gl.linkProgram(P);
  gl.useProgram(P);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(P, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
  const draw = () => {
    gl.viewport(0, 0, W, H);
    gl.uniform2f(gl.getUniformLocation(P, 'R'), W, H);
    gl.uniform2f(gl.getUniformLocation(P, 'L'), ...at);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const step = () => {
    raf = 0;
    at = at.map((v, i) => v + (aim[i] - v) * 0.14);
    draw();
    if (Math.abs(aim[0] - at[0]) + Math.abs(aim[1] - at[1]) > 0.002) raf = requestAnimationFrame(step);
  };
  function fit() {
    const k = Math.min(devicePixelRatio, 1.6),
      w = Math.round(c.clientWidth * k),
      h = Math.round(c.clientHeight * k);
    if (!w || !h || (w === W && h === H)) return;
    W = c.width = w;
    H = c.height = h;
    const o = document.createElement('canvas');
    o.width = W;
    o.height = H;
    const x = o.getContext('2d');
    x.fillStyle = '#202020';
    x.fillRect(0, 0, W, H);
    const nav = Math.min(H * 0.34, 74 * k),
      top = nav,
      room = H - nav - 16 * k,
      cols = Math.max(1, Math.floor(W / (room * 1.62))),
      show = cols >= 7 ? row : row.slice(cols === 1 ? 5 : -Math.max(2, cols)),
      size = Math.min(room, W / show.length / 1.62),
      x0 = (W - show.length * size * 1.62) / 2;
    x.fillStyle = '#6c6c6c';
    x.fillRect(0, 0, W, top - 7 * k);
    x.fillRect(0, H - 9 * k, W, 9 * k);
    show.forEach(([a, g], i) => {
      const s = (size * 0.94) / 100,
        X = x0 + i * size * 1.62,
        Y = top + (room - size) / 2 + size * 0.03;
      x.save();
      x.translate(X + size * 0.1, Y);
      x.scale(s, s);
      x.save();
      x.translate(4, 98);
      x.rotate(-Math.PI / 2);
      x.scale(0.96, 0.5);
      cut(x, LIST[a]);
      x.restore();
      x.translate(50, 0);
      cut(x, LIST[g]);
      x.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o);
    // The relief now lives on the card. Reclaim the full-size paper
    // straight away, even in a long series of resizes.
    o.width = 0;
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    draw();
  }
  addEventListener('resize', fit);
  fit();
  if (!slow)
    addEventListener(
      'click',
      (e) => {
        const r = c.getBoundingClientRect();
        if (e.clientY > r.bottom + 200) return;
        aim = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
        raf ||= requestAnimationFrame(step);
      },
      { passive: true },
    );
} else if (c) document.documentElement.classList.add('noband');
