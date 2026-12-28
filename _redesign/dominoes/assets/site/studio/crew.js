/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two at the studio's field. Botch is putting in the last stone, with great care. Fetch sits beside him and is glad, and his tail gets nearer and nearer.
import { place } from '../gpu.js';
import { Thing } from '../things.js';
import { botch, POSES as ROBOT } from '../crew/botch.js';
import { fetch, POSES as DOG, SWEEP, TAIL_LONG } from '../crew/fetch.js';
import { COLUMN } from '../course/course.js';
import { PITCH } from '../topple.js';

const SIZE = 1.22; // they are as large as they need to be to be seen
const PATIENCE = 13; // seconds until the tail gets there
const FUSE = 1.25;
const PAPER = ['#d42a20', '#f6bf26', '#1c5cb0', '#f1e7d0', '#1c8a55', '#ef7a1c'];

export class Crew {
  constructor(board, bits, say) {
    Object.assign(this, {
      board,
      bits,
      say,
      t: 0,
      more: 0.15,
      state: 'careful',
      since: 0,
      fuse: 0,
      hop: 1,
      i: 0,
    });
    this.botch = botch();
    this.fetch = fetch();
    const x = board.x0 + (board.gap[0] + 0.5) * COLUMN;
    // his right hand is 17 centimetres to one side and 21 in front of him
    this.botch.put(x - 0.17 * SIZE, 0, board.z0 + PITCH / 2 - 0.3 * SIZE, 0, SIZE);
    // he sits with his side to us. When his tail has gone as far as it can, its tip is at the first stone
    const [tx, tz] = board.touch;
    const turn = -1.2;
    const back = (a, far) => [-Math.sin(a) * far, -Math.cos(a) * far];
    const [seat, tail] = [back(turn, 0.24 * SIZE), back(turn - SWEEP, TAIL_LONG * SIZE)];
    this.fetch.put(tx - seat[0] - tail[0], 0, tz - seat[1] - tail[1], turn, SIZE);
    this.bomb = [board.x1 + 0.2, 0, board.z1 - 0.18];
    this.ball = new Thing((p) => {
      p.at([0, 0.012, 0], () => p.slab(0.16, 0.16, 0.001, 0.02, 0.0004, '#8a5a34'));
      p.at([0, 0.09, 0], () => p.ball(0.082, 0.082, 0.082, '#1b1c20', { shine: 1 }));
      p.at([0.02, 0.16, 0, 0, 0, -0.35], () =>
        p.tube(
          [
            [0, 0, 0],
            [0, 0.03, 0],
          ],
          0.024,
          '#33363c',
          { sides: 14 },
        ),
      );
      p.tube(
        [
          [0.03, 0.185, 0],
          [0.045, 0.215, 0.004],
          [0.07, 0.232, 0.008],
          [0.1, 0.225, 0.006],
        ],
        0.0045,
        '#e9dcc0',
        { sides: 6 },
      );
    });
    this.size = this.featured ? 1 : 0;
    // This shadow moves with the bomb. Baking it into the floor leaves
    // a dark patch beside the board in every other app.
    this.shade = [this.bomb[0], this.bomb[2], this.size];
    this.feet = [
      [this.botch.at[0], this.botch.at[2], 0.44, 0.36, 0],
      [this.fetch.at[0], this.fetch.at[2], 0.36, 0.6, turn],
    ];
    this.pose(Infinity);
  }
  get featured() {
    return !!this.board.list[this.board.i]?.spell?.[0];
  }
  #go(state) {
    this.state = state;
    this.since = 0;
  }
  /* the tail got there */
  strike() {
    if (this.state !== 'careful' || !this.board.resting) return;
    this.#go('oops');
    this.say('tick', { x: this.board.touch[0], gain: 0.8 });
    const n = this.board.run();
    this.board.turn(this.board.i, true, this.board.enter, n);
  }
  light() {
    if (this.fuse || !this.featured) return;
    this.fuse = FUSE;
    this.say('fuse', { x: this.bomb[0] });
  }
  #bang() {
    const [x, , z] = this.bomb;
    this.say('bang', { x });
    this.bits.burst([x, 0.12, z], PAPER, 260, 6.4, { size: 0.026, life: 2.6 });
    for (let i = 0; i < 44; i++) {
      const a = Math.random() * 6.283;
      this.bits.add('dust', [x, 0.08, z], [Math.cos(a) * 0.9, 0.2 + 0.7 * Math.random(), Math.sin(a) * 0.9], {
        ink: '#d8c8ae',
        size: 0.16,
        life: 1.9,
      });
    }
    this.hop = 0;
    this.board.turn(this.board.i, !this.board.late, [x, z]);
    this.#go('oops');
  }
  /* another app: everything goes over, or stands up again, and shows that one */
  change(i) {
    this.fuse = 0;
    this.#go('busy');
    this.say(this.board.down ? 'setup' : 'rush', { x: this.board.x });
    this.board.turn(i, false);
    this.size = this.featured ? 1 : 0;
  }
  ripple() {
    this.#go('oops');
    this.say('rush', { x: this.board.x });
    this.board.turn(this.board.i, !this.board.late, this.board.touch);
  }
  press(who) {
    if (who === 'botch') {
      this.say('hello', { x: this.botch.at[0], press: true });
      if (this.state === 'careful') this.#go('hello');
    } else {
      this.say('bark', { x: this.fetch.at[0], press: true });
      this.barking = 1.1;
    }
  }
  /* near: the visitor is here. calm: nothing moves by itself */
  tick(dt, near) {
    this.t += dt;
    this.since += dt;
    const { board } = this;
    const want = this.featured ? 1 : 0;
    this.size += (want - this.size) * (1 - Math.exp(-dt * 9));
    this.hop = Math.min(1, this.hop + dt / 0.7);
    if (this.fuse > 0) {
      this.fuse -= dt;
      if (near && Math.random() < dt * 60)
        this.bits.add(
          'spark',
          this.wick(),
          [(Math.random() - 0.5) * 1.2, 0.6 * Math.random() + 0.2, (Math.random() - 0.5) * 1.2],
          { ink: '#ffb04a', size: 0.012, life: 0.35 },
        );
      if (this.fuse <= 0) {
        this.fuse = 0;
        this.#bang();
      }
    }
    if (this.state === 'careful') {
      if (near && board.resting && !this.fuse)
        this.more = Math.min(1, this.more + (dt / PATIENCE) * (this.featured ? 1 : 0));
      if (this.more >= 1) this.strike();
    } else this.more += (0.1 - this.more) * (1 - Math.exp(-dt * 3));
    if (this.state === 'oops' && this.since > 2.1) this.#go('sulking');
    if (this.state === 'sulking' && this.since > 2.6 && board.resting) {
      this.#go('busy');
      if (this.board.leadDown) this.board.run(true);
      if (board.down || board.late) {
        this.say('setup', { x: board.x });
        board.turn(board.i, false);
      }
    }
    if (this.state === 'busy' && this.since > 1.5 && board.resting) {
      if (this.board.leadDown) this.board.run(true);
      this.#go('careful');
    }
    if (this.state === 'hello' && this.since > 1.8) this.#go('careful');
    if (this.barking > 0) this.barking -= dt;
    this.pose(dt);
  }
  pose(dt) {
    const { t, state } = this;
    const robot = { careful: 'careful', oops: 'startled', sulking: 'sulking', busy: 'busy', hello: 'hello' }[
      state
    ];
    this.botch.move(dt, ROBOT[robot](t), state === 'busy' ? 26 : 9);
    const dog = this.barking > 0 ? 'bark' : { oops: 'startled', sulking: 'sorry' }[state];
    this.fetch.move(dt, dog ? DOG[dog](t) : DOG.glad(t, this.more, -1), dog ? 12 : 16);
    const up = 0.35 * 4 * this.hop * (1 - this.hop);
    this.shade[2] = this.size / (1 + up * 9);
    this.ball.model = place(
      [this.bomb[0], up, this.bomb[2]],
      [0, this.hop * 6.283, 0],
      Math.max(0.001, this.size),
    );
  }
  wick() {
    const k = 1 - this.fuse / FUSE;
    return [this.bomb[0] + 0.1 - 0.065 * k, 0.225 - 0.03 * k, this.bomb[2] + 0.005];
  }
  get things() {
    return [...this.botch.things, ...this.fetch.things, ...(this.size > 0.02 ? [this.ball] : [])];
  }
  /* what can be touched: where, how large, who */
  get spots() {
    const [b, f] = [this.botch.at, this.fetch.at];
    return [
      { who: 'botch', p: [b[0], 0.6, b[2] + 0.05], r: 0.44 },
      { who: 'fetch', p: [f[0], 0.44, f[2]], r: 0.4 },
      ...(this.featured && this.size > 0.5
        ? [{ who: 'bomb', p: [this.bomb[0], 0.1, this.bomb[2]], r: 0.14 }]
        : []),
    ];
  }
}
