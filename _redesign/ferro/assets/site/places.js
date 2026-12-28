/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the drop hangs, where the camera is, and where the page leaves room for both.
import { state } from './state.js';
import { rng } from './kit/shape.js';
import { seats } from './liquid.js';
import { root, canvas, band, pin, still, acts, scenes, after, WIDE, TALL_ } from './drop.js';
import { G, soft, economical } from './stage.js';

/* the camera, and finding places on the sheet through it */
export const K = 0.34,
  cam = { eye: [0, 0, 0], m: new Float32Array(9), pitch: 0, eye0: [0, 0, 0], m0: new Float32Array(9) },
  dist = () => (state.tall ? 13.6 : band ? 6.4 : 9 * Math.max(1, 1.5 / state.asp));
export const aim = (deg, yaw = 0, sway = [0, 0]) => {
  const p = ((deg + sway[1]) * Math.PI) / 180,
    y = yaw + sway[0],
    D = dist(),
    c = Math.cos(p),
    s = Math.sin(p),
    sy = Math.sin(y),
    cy = Math.cos(y);
  return {
    eye: [D * sy * c, D * s, D * cy * c],
    m: [cy, 0, -sy, -sy * s, c, -cy * s, sy * c, s, cy * c],
    pitch: p,
  };
};
const ray = (C, x, y) => {
  const a = x * K * state.asp,
    b = y * K,
    m = C.m,
    d = [m[0] * a + m[3] * b - m[6], m[1] * a + m[4] * b - m[7], m[2] * a + m[5] * b - m[8]];
  return d;
};
export const at = (C, x, y, lift = 0) => {
  const d = ray(C, x, y),
    t = (lift - C.eye[1]) / Math.min(-0.02, d[1]);
  return [C.eye[0] + d[0] * t, lift, C.eye[2] + d[2] * t];
};
export const see = (C, p) => {
  const v = [p[0] - C.eye[0], p[1] - C.eye[1], p[2] - C.eye[2]],
    m = C.m,
    X = m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    Y = m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    Z = -(m[6] * v[0] + m[7] * v[1] + m[8] * v[2]);
  return [X / Z / K / state.asp, Y / Z / K, Z];
};

/* what each stop looks like at this size of window */
export let set_ = [],
  extra = null;
const plan = (s) => {
  if (band) {
    const word = s.rows.length;
    return {
      rows: [[-0.5, state.asp < 1.6 ? 0.5 : 0.42, 0.62, -0.4]],
      drop: state.asp < 1.6 ? [0.58, -0.42, 0.46, 0.9] : [word ? 0.62 : 0.5, -0.16, 0.72, 1.3],
      pitch: 56,
    };
  }
  const layout = (state.tall ? TALL_ : WIDE)[s.form];
  if (state.columns && s.form === 'ball') {
    return {
      ...layout,
      rows: [
        [-0.91, 0.88, 0.61, 0.256],
        [-0.91, 0.31, 0.14, -0.25],
      ],
      drop: [0.66, -0.18, 0.78, 1.36],
    };
  }
  if (state.columns && state.edge !== null) {
    // All the steel, including the last letter of each line, belongs on
    // the open half of the sheet. The inscription has its own travel.
    const l = state.edge,
      r = 0.948,
      x = 0.5 * (l + r);
    if (s.form === 'bomb') {
      const rows = [
        [l, r, 0.89, 0.67],
        [l, r, 0.592, 0.381],
      ];
      return {
        ...layout,
        rows,
        alt: rows,
        drop: [x, -0.231, 0.722, 1.54],
        crew: [x - 0.139, -0.755, x + 0.14, -0.807, 0.286],
      };
    }
    if (s.form === 'wave' || s.form === 'nib')
      return {
        ...layout,
        rows: [[l, r, 0.817, 0.337]],
        drop: [x, -0.293, 0.864, layout.drop[3]],
      };
    if (s.form === 'pool')
      return {
        ...layout,
        rows: [
          [l, r - 0.155, 0.874, 0.535],
          [l, r, 0.43, 0.138],
        ],
        drop: [x, -0.379, 0.844, 0.55],
      };
  }
  if (!state.tall || s.form !== 'ball') return layout;
  // Two lines of controls and their tap area stand above the spikes.
  const top = Math.min(0.73, 1 - 214 / Math.max(580, canvas.clientHeight));
  return {
    ...layout,
    rows: layout.rows.map(([l, r, t, b]) => [
      l,
      r,
      0.12 + ((t - 0.12) * (top - 0.12)) / 0.68,
      0.12 + ((b - 0.12) * (top - 0.12)) / 0.68,
    ]),
  };
};
export const lay = (s, rows, boxes, opt = {}) => {
  const p = plan(s),
    C = aim(p.pitch),
    d = at(C, p.drop[0], p.drop[1], p.drop[3]),
    foot = [d[0], d[2]];
  return seats(
    rows.map((r, i) => {
      const b = boxes[Math.min(i, boxes.length - 1)],
        a = at(C, b[0], b[3]),
        c = at(C, b[1], b[3]),
        top = at(C, 0, b[2]);
      return { s: r, x0: a[0], x1: c[0], top: top[2], base: a[2], gap: r.length > 9 ? 0.34 : 0.42 };
    }),
    foot,
    rng(3),
    { across: state.tall ? 1.55 : 1.62, written: s.form === 'nib', max: band ? 860 : 3000, ...opt },
  );
};
const layout = () => {
  set_ = scenes.map((s) => {
    const p = plan(s),
      C = aim(p.pitch);
    return {
      s,
      p,
      C,
      made: null,
      get word() {
        return (this.made ||= s.rows.length ? lay(s, s.rows, p.rows) : { list: [], sp: 0.15 });
      },
    };
  });
  const b = scenes.findIndex((s) => s.form === 'bomb');
  extra =
    b < 0
      ? null
      : {
          made: null,
          get word() {
            return (this.made ||= lay(scenes[b], after, plan(scenes[b]).alt));
          },
        };
};
// The lettering on the orange surface stays still while long labels are
// read. On a low screen the last line sticks until the next word pours in.
export function measure() {
  if (band) return;
  const H = innerHeight;
  const heights = acts.map((act) => act.querySelector('.inscription').offsetHeight);
  const edge = state.columns && document.querySelector('.act[data-form="wave"] .inscription')?.offsetWidth;
  state.edge = edge && edge < canvas.clientWidth * 0.72 ? (edge * 2) / canvas.clientWidth - 0.94 : null;
  state.leads = [];
  state.spill = [];
  acts.forEach((act, i) => {
    const h = heights[i],
      form = act.dataset.form;
    const reserve =
      H *
      (form === 'ball'
        ? 0.656
        : form === 'lens'
          ? 0.675
          : state.edge !== null
            ? 0.114
            : form === 'bomb'
              ? 0.54
              : form === 'pool'
                ? 0.59
                : 0.49);
    const edge = H - h - 10;
    const lead = Math.round(Math.max(reserve, edge));
    state.leads.push(lead);
    state.spill.push(state.columns ? Math.max(0, lead - edge) : 0);
    act.style.setProperty('--start', lead + 'px');
    act.style.setProperty('--stay', edge + 'px');
    act.style.setProperty('--leg', Math.ceil(H * (i === acts.length - 1 ? 1 : 1.45) + state.spill[i]) + 'px');
  });
  state.tops = acts.map((a) => a.getBoundingClientRect().top + scrollY);
}
export function readAt(i, control) {
  const top = state.tops[i];
  const label = control?.closest('.inscription');
  if (!label) return top;
  const target = control.closest('.apps-nav') ?? control,
    end = target.getBoundingClientRect().bottom - label.getBoundingClientRect().top;
  if (!state.columns) {
    if (label.scrollHeight > label.clientHeight)
      label.scrollTop += Math.max(0, end - label.clientHeight + 14);
    return top;
  }
  return top + Math.max(0, Math.min(state.spill[i], state.leads[i] + end - innerHeight + 24));
}

export let T = {};
const HX = () => (band || !state.tall ? [2048, 1312] : [1024, 1920]);
export const fit = () => {
  const cw = canvas.clientWidth,
    ch = canvas.clientHeight;
  if (!cw || !ch) return false;
  // Three full-resolution half-float surfaces share this budget.
  const tall = !band && cw / ch < 0.82;
  const d = Math.min(devicePixelRatio, tall ? 2 : 1.75, Math.sqrt((tall ? 1350000 : 2400000) / (cw * ch)));
  state.W = Math.round(cw * d);
  state.H = Math.round(ch * d);
  if (canvas.width !== state.W) canvas.width = state.W;
  if (canvas.height !== state.H) canvas.height = state.H;
  const wasTall = state.tall,
    wasEdge = state.edge,
    wasColumns = state.columns,
    was = state.asp;
  state.asp = state.W / state.H;
  state.tall = !band && state.asp < 0.82;
  state.columns = !band && !state.tall && (cw < 1060 || innerHeight < 764);
  root.classList.toggle('columns', state.columns);
  state.w = Math.max(16, Math.round(state.W * state.scale));
  state.h = Math.max(16, Math.round(state.H * state.scale));
  // Keep the field and shadow maps through small resizes and scale
  // changes. A role's format and mip policy never change.
  const target = (role, w, h, options) => {
    const old = T[role];
    if (old?.w === w && old.h === h) return old;
    old?.drop();
    return G.target(w, h, options);
  };
  const [a, b] = HX(),
    k = soft && !pin && !still ? 0.5 : economical ? 0.75 : 1,
    hw = Math.round(a * k),
    hh = Math.round(b * k);
  T = {
    splat: target('splat', hw, hh),
    skin: target('skin', hw, hh, { mip: true }),
    m0: target('m0', hw >> 3, hh >> 3),
    m1: target('m1', hw >> 3, hh >> 3),
    m2: target('m2', hw >> 5, hh >> 5),
    stain: target('stain', hw >> 1, hh >> 1),
    shade: target('shade', 192, 192, { mip: true }),
    now: target('now', state.w, state.h, { depth: true }),
    a: target('a', state.w, state.h),
    b: target('b', state.w, state.h),
    b1: target('b1', state.w >> 2, state.h >> 2),
    b2: target('b2', state.w >> 2, state.h >> 2),
    c1: target('c1', state.w >> 4, state.h >> 4),
    c2: target('c2', state.w >> 4, state.h >> 4),
  };
  state.fresh = 1;
  measure();
  if (
    wasTall !== state.tall ||
    wasEdge !== state.edge ||
    wasColumns !== state.columns ||
    Math.abs(was - state.asp) > 0.01 ||
    !set_.length
  ) {
    layout();
    return 2;
  }
  return true;
};
