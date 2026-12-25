// A worker that paints: a job comes in, its pictures go back.
import { paintThing } from './painter.js';

onmessage = ({ data }) => {
  const done = paintThing(data);
  postMessage(done, [...done.pictures, ...(done.small ?? [])]);
};
