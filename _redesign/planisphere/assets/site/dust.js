/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters and pictures made of star dust. Each one is drawn once as flat shapes, then shown as thousands of fine bright grains that keep its colour and its crisp edge.
// Before it is there it is only a cloud, and it can go back to being one.
import { TAU } from './kit/shape.js';
import { ribbon, lay } from './letters.js';
import { after } from './speller.js';
import { draw } from './marks.js';
const INK = '#111215',
  IVORY = '#f4f0e6',
  ORANGE = '#ff5a1f';
export const DUST_V = `in vec2 q;uniform vec2 uAt,uHalf;uniform mat3 uTo;out vec2 l;void main(){l=(q*2.-1.)*1.35;vec3 c=uTo*dirAt(uAt+l*uHalf);vec2 p=plane(c)/uK;gl_Position=c.z<-.5?vec4(2.):vec4(p.x*uRes.y/uRes.x,p.y,0.,1.);}`;
export const DUST_F = `in vec2 l;out vec4 o;uniform sampler2D uArt;uniform vec2 uHalf;uniform float uM,uOut,uSeed,uPxU,uPx,uWave,uName,uHot,uCrest,uPulse;
float gr(vec2 p,float c,float s,float k){vec2 i=floor(p/c),f=p/c-i,j=.3+.4*vec2(h1(i+k),h1(i+k+19.));float r=length((f-j)*c),b=h1(i+k+7.);return pow(b,6.)*exp(-r*r/(s*s))*(.85+.15*sin(uT*(1.+b)+b*90.));}
void main(){vec2 P=l*uHalf/uHalf.y;float m=clamp(uM*(1.+uWave)-uWave*clamp(l.x*.5+.5+(l.y<0.?.12:0.),0.,1.),0.,1.),n=1.-m;vec2 dr=vec2(fb(P*1.6+uSeed),fb(P*1.6+uSeed+40.))-.5;vec2 d2=vec2(fb(P*5.+uSeed),fb(P*5.+uSeed+20.))-.5;
vec2 s=P/(1.+uOut*1.9)+dr*(n*n*1.7+uOut*1.5)+d2*(n*.30*n+uOut*.3);s+=vec2(-s.y,s.x)*n*n*.25;vec2 uv=s*uHalf.y/uHalf*.5+.5;uv.y=1.-uv.y;vec2 wn=smoothstep(1.,.80,abs(uv*2.-1.));float win=wn.x*wn.y;float blur=5.*n*n+uOut*3.;
vec4 a=texture(uArt,uv,blur-.4),g2=texture(uArt,uv,blur+2.4),g5=texture(uArt,uv,min(blur+4.6,6.));float here=smoothstep(.02,.45,m);if(uOut>0.){float k=fb(P*3.+uSeed+7.);here*=smoothstep(uOut*1.25-.15,uOut*1.25+.12,k+.25*(1.-uOut));}
if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.){a=vec4(0.);g2=vec4(0.);g5=vec4(0.);}
float cloud=fb(s*vec2(1.7,2.1)+uSeed+3.),fine=fb(s*9.+uSeed);vec2 G=s*uPxU/uPx;float st=1.6*gr(G,2.6,.75,1.)+1.7*gr(G,5.3,.95,2.)+2.6*gr(G,13.,1.35,3.);
vec3 c;if(uName>.5){vec3 t=mix(vec3(.52,.68,1.),vec3(1.,.90,.74),smoothstep(.34,.62,cloud+.10*l.y*-1.));t=mix(t,vec3(1.,.60,.30),smoothstep(.62,.82,fb(s*1.1+uSeed+60.))*.6);c=t*a.a*(.50+.42*fine+.34*cloud);c+=a.a*st*mix(vec3(1.),t,.35)*1.25;c+=t*clamp(a.a-g2.a,0.,1.)*.62*a.a;c+=t*g5.a*(1.-a.a)*.20*win;}
else{c=a.rgb*(.80+.34*fine+.16*cloud);c+=st*mix(vec3(.55),a.rgb,.45)*(.30+.5*a.a)*a.a+a.rgb*clamp(a.a-g2.a,0.,1.)*.22;c+=g5.rgb*(1.-a.a)*uHot*win;}
if(uCrest>.5) {
  // Bright rims of interstellar gas and a moving line of hot stars.
  vec3 tint=vec3(1.,.72,.38);
  float phase=s.x+s.y;
  if(uCrest<1.5){tint=vec3(1.,.36,.18);phase=abs(s.x)+.26*s.y;}
  else if(uCrest<2.5){tint=vec3(1.,.68,.25);phase=atan(s.y,s.x)*.42;}
  else if(uCrest<3.5){tint=vec3(.11,.76,1.);phase=-s.y+.14*sin(s.x*5.);}
  float run=pow(max(0.,.5+.5*cos(phase*9.-uT*2.55)),5.);
  float edge=abs(a.a-g2.a);
  c*=mix(tint,vec3(1.),.26+.38*run);
  c+=tint*(.75*edge+.43*g5.a*win);
  c+=(.36*run+.9*uPulse)*(a.a+st*g5.a);
}
o=vec4(c*here,a.a*here*(uName>.5?.90:.97));}`;
const sheet = (hw, hh, px, paint) => {
  const c = document.createElement('canvas');
  c.width = Math.round(hw * 2 * px);
  c.height = Math.round(hh * 2 * px);
  const g = c.getContext('2d');
  g.setTransform(px, 0, 0, -px, hw * px, hh * px);
  g.lineJoin = g.lineCap = 'round';
  paint(g);
  return c;
};
const line = (g, pts, close) => {
    g.beginPath();
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
    if (close) g.closePath();
  },
  disc = (g, x, y, r, c, ry = r, a = 0) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, r, ry, a, 0, TAU);
    g.fill();
  },
  box = (g, x, y, w, h, r) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  };
const glow = (g, x, y, r, stops, fx = x, fy = y) => {
  const k = g.createRadialGradient(fx, fy, 0, x, y, r);
  stops.forEach(([t, c]) => k.addColorStop(t, c));
  return k;
};
export const letters = (L, px, pad = 0.3) =>
  sheet(L.w / 2 + pad, L.h / 2 + pad, px, (g) => {
    g.fillStyle = '#fff';
    for (const s of L.strokes) {
      line(g, ribbon(s.p), true);
      g.fill();
    }
  });
// the studio's own mark, shape for shape (rim, sun, bomb, highlight, crack, spark), with a little light on the sun and the ball. It is drawn 63 wide round (32, 32)
const MARK = [
    [
      IVORY,
      'M63.5 32C63.5 49.4 49.4 63.5 32 63.5C14.6 63.5 0.5 49.4 0.5 32C0.5 14.6 14.6 0.5 32 0.5C49.4 0.5 63.5 14.6 63.5 32Z',
    ],
    [ORANGE, 'M58 32C58 46.4 46.4 58 32 58C17.6 58 6 46.4 6 32C6 17.6 17.6 6 32 6C46.4 6 58 17.6 58 32Z'],
    [
      INK,
      'M46.6 36Q46.6 43.5 41.3 48.8Q36 54.1 28.5 54.1Q21 54.1 15.7 48.8Q10.4 43.5 10.4 36Q10.4 28.5 15.7 23.2Q21 17.9 28.5 17.9Q29.9 17.9 31.3 18.1L33.1 15.3Q34.9 12.4 37.8 14.2L38.2 14.5Q38.7 13.8 39.1 13.5Q40.4 12.3 42.8 12.5Q44.6 12.7 46.6 12.4Q47.8 12.2 48.9 13Q49.9 13.8 50.1 15.1Q50.3 16.3 49.5 17.4Q48.7 18.4 47.4 18.6Q46.1 18.8 44.8 18.8Q45.4 19.4 45.5 20.2Q45.9 21.6 45.1 22.8L43.3 25.6Q46.6 30.2 46.6 36Z',
    ],
    [
      INK,
      'M37.5 18.7Q37.8 18.2 38.3 17.4Q39.6 15.2 40.1 14.7Q41 14 42.6 14.1Q44.6 14.3 46.8 14Q47.4 13.9 47.9 14.3Q48.4 14.7 48.5 15.3Q48.6 15.9 48.2 16.4Q47.8 16.9 47.2 17Q44.7 17.4 42.4 17.1Q42.1 17.1 42 17.1Q41.7 17.5 40.9 18.9Q40.4 19.7 40.1 20.2Q39.8 20.8 39.2 20.9Q38.6 21.1 38.1 20.8Q37.5 20.4 37.4 19.8Q37.2 19.2 37.5 18.7Z',
    ],
    [
      INK,
      'M36.9 15.6L43.2 19.5C44 20 44.3 21.1 43.8 22L41.6 25.3C41.1 26.2 40 26.4 39.2 25.9L32.9 22C32 21.5 31.8 20.4 32.3 19.5L34.4 16.1C35 15.3 36.1 15 36.9 15.6Z',
    ],
    [
      INK,
      'M45 36C45 45.1 37.6 52.5 28.5 52.5C19.4 52.5 12 45.1 12 36C12 26.9 19.4 19.5 28.5 19.5C37.6 19.5 45 26.9 45 36Z',
    ],
    [
      '#3B3E47',
      'M16.2 31.5Q17.8 27 22 24.7Q22.5 24.3 23.2 24.5Q23.8 24.7 24.1 25.2Q24.5 25.8 24.3 26.5Q24.1 27.1 23.5 27.4Q20.4 29.2 19.2 32.6Q19 33.2 18.4 33.5Q17.8 33.8 17.1 33.6Q16.5 33.3 16.2 32.7Q16 32.1 16.2 31.5Z',
    ],
    [IVORY, 'M40.3 26.6L38.5 30.2L34.8 30.1L32.4 33.8L32.4 33.8L35.2 30.9L39.2 31.7L42.4 28.1Z'],
    [
      INK,
      'M50.4 8.1L50.4 9.6L51.7 8.9Q52.9 8.2 54.3 8.5Q55.6 8.9 56.4 10.1Q57.1 11.3 56.7 12.7Q56.3 14 55.1 14.7L53.8 15.5L55.1 16.3Q56.3 17 56.7 18.3Q57.1 19.7 56.4 20.9Q55.6 22.1 54.3 22.5Q52.9 22.8 51.7 22.1L50.4 21.4L50.4 22.9Q50.4 24.3 49.4 25.3Q48.4 26.3 47 26.3Q45.6 26.3 44.6 25.3Q43.6 24.3 43.6 22.9L43.6 21.4L42.3 22.1Q41.1 22.8 39.7 22.5Q38.4 22.1 37.6 20.9Q36.9 19.7 37.3 18.3Q37.7 17 38.9 16.3L40.2 15.5L38.9 14.7Q37.7 14 37.3 12.7Q36.9 11.3 37.6 10.1Q38.4 8.9 39.7 8.5Q41.1 8.2 42.3 8.9L43.6 9.6L43.6 8.1Q43.6 6.7 44.6 5.7Q45.6 4.7 47 4.7Q48.4 4.7 49.4 5.7Q50.4 6.7 50.4 8.1Z',
    ],
    [
      IVORY,
      'M48.8 8.1L48.8 12.4L52.5 10.2Q53.2 9.9 53.9 10.1Q54.6 10.3 55 10.9Q55.3 11.5 55.1 12.3Q55 13 54.3 13.4L50.6 15.5L54.3 17.6Q55 18 55.1 18.7Q55.3 19.5 55 20.1Q54.6 20.7 53.9 20.9Q53.2 21.1 52.5 20.8L48.8 18.6L48.8 22.9Q48.8 23.6 48.3 24.2Q47.7 24.7 47 24.7Q46.3 24.7 45.7 24.2Q45.2 23.6 45.2 22.9L45.2 18.6L41.5 20.8Q40.8 21.1 40.1 20.9Q39.4 20.7 39 20.1Q38.7 19.5 38.9 18.7Q39 18 39.7 17.6L43.4 15.5L39.7 13.4Q39 13 38.9 12.3Q38.7 11.5 39 10.9Q39.4 10.3 40.1 10.1Q40.8 9.9 41.5 10.2L45.2 12.4L45.2 8.1Q45.2 7.4 45.7 6.8Q46.3 6.3 47 6.3Q47.7 6.3 48.3 6.8Q48.8 7.4 48.8 8.1Z',
    ],
    [
      ORANGE,
      'M48.7 15.5C48.7 16.4 47.9 17.2 47 17.2C46.1 17.2 45.3 16.4 45.3 15.5C45.3 14.6 46.1 13.8 47 13.8C47.9 13.8 48.7 14.6 48.7 15.5Z',
    ],
  ],
  MK = 1.72 / 31.5;
export const SPARK = [15 * MK, 16.5 * MK],
  REACH = 2.3; // where the spark sits, and how far the picture reaches
export const PICTURES = {
  bomb: [
    REACH,
    REACH,
    (g) => {
      g.save();
      g.scale(MK, -MK);
      g.translate(-32, -32);
      MARK.forEach(([c, d], i) => {
        const p = new Path2D(d);
        g.fillStyle = c;
        g.fill(p);
        if (i === 1) {
          g.save();
          g.clip(p);
          g.fillStyle = glow(
            g,
            32,
            32,
            27,
            [
              [0, '#ff9a5c'],
              [0.5, '#ff6a2e00'],
              [1, '#c93a0880'],
            ],
            22,
            18,
          );
          g.fillRect(0, 0, 64, 64);
          disc(g, 31.5, 39.5, 19, 'rgba(110,24,0,.38)');
          g.restore();
        }
        if (i === 5) {
          g.save();
          g.clip(p);
          g.fillStyle = glow(
            g,
            28.5,
            36,
            17,
            [
              [0, '#4a4e5b'],
              [0.45, '#22242b'],
              [1, '#0b0c0f'],
            ],
            21,
            28,
          );
          g.fillRect(0, 0, 64, 64);
          g.lineWidth = 1;
          g.strokeStyle = 'rgba(255,120,60,.55)';
          g.beginPath();
          g.arc(28.5, 36, 15.8, 0.1, 1.5);
          g.stroke();
          g.restore();
        }
      });
      g.restore();
    },
  ],
  fizz: [
    1.5,
    1.6,
    (g) => {
      const body = (k) => {
          g.beginPath();
          g.moveTo(0, 1.02 + k);
          g.bezierCurveTo(0.62 + k, 1.02 + k, 0.66 + k, 0.42, 0.74 + k, -0.22);
          g.bezierCurveTo(0.8 + k, -0.86 - k, 0.42, -1.02 - k, 0, -1.02 - k);
          g.bezierCurveTo(-0.42, -1.02 - k, -0.8 - k, -0.86 - k, -0.74 - k, -0.22);
          g.bezierCurveTo(-0.66 - k, 0.42, -0.62 - k, 1.02 + k, 0, 1.02 + k);
        },
        wing = (s, a, w, c) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(s * 0.6, 0.18);
          g.quadraticCurveTo(s * 0.92, 0.06, s * 0.9, a);
          g.stroke();
        };
      for (const s of [-1, 1])
        for (const [w, c] of [
          [0.4, INK],
          [0.26, ORANGE],
        ]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(s * 0.3, -1.04);
          g.lineTo(s * 0.46, -1.06);
          g.stroke();
        }
      wing(-1, 0.52, 0.4, INK);
      wing(1, -0.42, 0.4, INK);
      body(0.075);
      g.fillStyle = INK;
      g.fill();
      wing(-1, 0.52, 0.26, '#2a63dd');
      wing(1, -0.42, 0.26, '#1f4cb4');
      body(0);
      g.fillStyle = glow(
        g,
        0,
        0,
        1.5,
        [
          [0, '#86bdff'],
          [0.4, '#3f82f2'],
          [1, '#1b3f9e'],
        ],
        -0.35,
        0.6,
      );
      g.fill();
      disc(g, 0, -0.36, 0.5, IVORY, 0.6);
      disc(g, -0.25, 0.36, 0.3, IVORY, 0.32);
      disc(g, 0.25, 0.36, 0.3, IVORY, 0.32);
      disc(g, -0.3, 0.42, 0.115, INK, 0.13);
      disc(g, 0.2, 0.42, 0.115, INK, 0.13);
      disc(g, -0.33, 0.47, 0.04, IVORY);
      disc(g, 0.17, 0.47, 0.04, IVORY);
      line(
        g,
        [
          [-0.17, 0.2],
          [0.15, 0.2],
          [-0.02, -0.04],
        ],
        true,
      );
      g.fillStyle = ORANGE;
      g.fill();
      g.lineWidth = 0.05;
      g.strokeStyle = INK;
      g.stroke();
      g.strokeStyle = '#c9c1ae';
      g.lineWidth = 0.035;
      for (const [a, b] of [
        [-0.16, -0.3],
        [0.12, -0.36],
        [-0.06, -0.54],
        [0.22, -0.6],
        [-0.24, -0.62],
      ]) {
        g.beginPath();
        g.arc(a, b, 0.07, 3.5, 5.9);
        g.stroke();
      }
    },
  ],
  ...Object.fromEntries(
    [...new Set(after)].map((c) => [
      c,
      [
        1.4,
        1.46,
        (g) => {
          g.fillStyle = INK;
          box(g, -1.06, -1.14, 2.12, 2.28, 0.3);
          g.fill();
          g.fillStyle = '#b9a988';
          box(g, -0.97, -1.05, 1.94, 1.9, 0.24);
          g.fill();
          const k = g.createLinearGradient(0, 1.05, 0, -0.8);
          k.addColorStop(0, '#fffdf6');
          k.addColorStop(1, '#e6dec9');
          g.fillStyle = k;
          box(g, -0.97, -0.8, 1.94, 1.85, 0.24);
          g.fill();
          const L = lay([c]);
          g.save();
          g.translate(0, 0.12);
          g.scale(1.3, 1.3);
          g.fillStyle = INK;
          g.strokeStyle = INK;
          g.lineWidth = 0.035;
          for (const s of L.strokes) {
            line(g, ribbon(s.p), true);
            g.fill();
            g.stroke();
          }
          g.restore();
          disc(g, 0.7, -0.55, 0.07, ORANGE);
        },
      ],
    ]),
  ),
};
export const picture = (id, px) => sheet(PICTURES[id][0], PICTURES[id][1], px, PICTURES[id][2]);
// the mark of an app, 1 from its middle to its side
export const markOf = (app, px) =>
  sheet(1.2, 1.2, px, (g) => {
    g.fillStyle = '#fff';
    g.scale(1, -1);
    draw(g, app, 0, 0, 2);
  });
