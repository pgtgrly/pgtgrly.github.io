/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keeps every lump of wax up to date: asks the worker for the ones that have burnt on the most, and puts what comes back on the card.
import * as T from '../kit/three.min.js';
import { KINDS } from './kinds.js';

const SPARE = 1.25; // buffers are made so much larger than needed, so that they last
const SMALL = 0.0012; // a change of less than this can't be seen

export class Lump {
  constructor(id, spec) {
    Object.assign(this, { id, spec, want: 0, has: null, busy: false, level: null, wicks: [], on: false });
    this.geo = new T.BufferGeometry();
    this.geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
    this.room = [-1, -1];
  }
  fill({ pos, nor, idx, burnt, y, wicks }) {
    const { geo, room } = this;
    if (pos.length > room[0] || idx.length > room[1]) {
      geo.dispose();
      this.room = [3 + Math.ceil((pos.length * SPARE) / 3) * 3, 3 + Math.ceil((idx.length * SPARE) / 3) * 3];
      const make = (Kind, n, size) => {
        const a = new T.BufferAttribute(new Kind(n), size);
        a.setUsage(T.DynamicDrawUsage);
        return a;
      };
      geo.setAttribute('position', make(Float32Array, this.room[0], 3));
      geo.setAttribute('normal', make(Float32Array, this.room[0], 3));
      geo.setIndex(make(Uint32Array, this.room[1], 1));
    }
    for (const [a, list] of [
      [geo.attributes.position, pos],
      [geo.attributes.normal, nor],
      [geo.index, idx],
    ]) {
      a.array.set(list);
      a.clearUpdateRanges();
      a.addUpdateRange(0, list.length);
      a.needsUpdate = true;
    }
    geo.setDrawRange(0, idx.length);
    Object.assign(this, { has: burnt, level: y, wicks, busy: false });
    this.filled?.(this);
  }
}

export class Foundry {
  constructor() {
    this.lumps = new Map();
    this.waiting = [];
    this.next = [];
    try {
      this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }) => this.take(data);
      this.worker.onerror = () => this.alone();
    } catch {
      this.alone();
    }
  }
  // no worker here: the same work, one lump at a time, on the page
  alone() {
    this.worker?.terminate();
    this.worker = null;
    for (const go of this.waiting.splice(0)) go();
    this.own = new Map([...this.lumps.values()].map((l) => [l.id, new KINDS[l.spec.kind](l.spec)]));
    for (const l of this.lumps.values()) l.busy = false;
  }
  // Fresh wax can use the same GPU buffers and flame slots. Give the worker
  // a new id each time so an older parcel in flight cannot replace this one.
  cast(id, spec, again = null) {
    const l = again || new Lump(id, spec);
    if (again) {
      this.lumps.delete(l.id);
      this.worker?.postMessage({ id: l.id, drop: true });
      this.own?.delete(l.id);
      Object.assign(l, { id, spec, has: null, busy: false, wicks: [], level: null });
      l.geo.setDrawRange(0, 0);
    }
    this.lumps.set(id, l);
    if (this.worker) this.worker.postMessage({ id, kind: spec.kind, spec });
    else this.own.set(id, new KINDS[spec.kind](spec));
    return l;
  }
  stale(l) {
    return l.on && !l.busy && (l.has === null ? 9 : Math.abs(l.want - l.has)) > SMALL;
  }
  // `many` lumps may be on their way at once
  step(many = 4) {
    const { next } = this;
    next.length = 0;
    let busy = 0;
    for (const l of this.lumps.values()) {
      if (l.busy) busy++;
      else if (this.stale(l)) next.push(l);
    }
    if (busy >= many || !next.length) return;
    next.sort(
      (a, b) =>
        (b.has === null ? 9 : Math.abs(b.want - b.has)) - (a.has === null ? 9 : Math.abs(a.want - a.has)),
    );
    for (const l of next) {
      if (busy++ >= many) break;
      if (this.worker) {
        l.busy = true;
        this.worker.postMessage({ id: l.id, burnt: l.want });
      } else {
        l.fill({ ...this.own.get(l.id).at(l.want), burnt: l.want });
        break;
      }
    }
  }
  take(data) {
    this.lumps.get(data.id)?.fill(data);
    this.dirty = true;
    for (const l of this.lumps.values()) if (l.busy) return;
    for (const go of this.waiting.splice(0)) go();
  }
  get settled() {
    for (const l of this.lumps.values()) if (l.busy || this.stale(l)) return false;
    return true;
  }
  close() {
    this.worker?.terminate();
    this.own?.clear();
    this.lumps.clear();
    this.next.length = 0;
    for (const go of this.waiting.splice(0)) go();
  }
  // for a photograph: when everything that shows is as burnt as it should be
  async rest() {
    while (!this.settled) {
      this.step(99);
      if (this.worker) await new Promise((go) => this.waiting.push(go));
    }
  }
}
