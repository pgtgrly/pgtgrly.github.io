/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whoever acts is drawn with ink and flat paint on a small sheet of their own, which is laid over the picture. A new drawing only when the pose is new.
const CEL = [-1.15, -0.75, 1.25, 1.75]; // the piece of the world that one sheet covers, round the feet
const [CELW, CELH] = [CEL[2] - CEL[0], CEL[3] - CEL[1]];

/** One of them on a small canvas of their own. */
export class Cel {
  constructor(film, actor, draw, scale) {
    Object.assign(this, { film, actor, draw, scale, pose: null, tex: null });
    this.c = document.createElement('canvas');
    this.c.width = Math.ceil(CELW * scale);
    this.c.height = Math.ceil(CELH * scale);
    this.g = this.c.getContext('2d');
  }

  /** Only when there is a new drawing: 24 times a second at most. */
  fresh(coil) {
    const { g, actor, scale } = this;
    if (this.pose === actor.pose || !actor.pose) return;
    this.pose = actor.pose;
    this.pose.coil = coil;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.c.width, this.c.height);
    g.setTransform(scale, 0, 0, -scale, -CEL[0] * scale, CEL[3] * scale);
    const turn = this.pose.turn ?? 0;
    if (turn) {
      g.translate(0, 0.5);
      g.rotate(turn);
      g.translate(0, -0.5);
    }
    this.draw(g, this.pose);
    this.tex = this.film.cel(this.c, this.tex);
  }

  drop() {
    if (this.tex) this.film.gl.deleteTexture(this.tex.tex);
    this.tex = null;
    this.c.width = this.c.height = 0;
  }

  lay(view, wash, fade) {
    if (!this.tex) return;
    const { b } = this.actor;
    const [l, , r] = CEL;
    const box = [b.x + (b.face > 0 ? l : -r), b.y + CEL[1], b.x + (b.face > 0 ? r : -l), b.y + CEL[3]];
    this.film.lay(view, this.tex.tex, box, {
      wash,
      fade,
      part: b.face > 0 ? undefined : [1, 0, 0, 1],
      cel: true,
    });
  }
}
