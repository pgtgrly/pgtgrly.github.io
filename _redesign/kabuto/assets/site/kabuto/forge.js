// The forge: hammers one mask after another, away from the page, so scrolling never waits for iron.
import { raise } from './hammer.js';
import * as tempers from './tempers.js';

addEventListener('message', ({ data: { name } }) => {
  const made = raise(tempers[name].plan);
  postMessage(
    { name, made },
    Object.values(made).map((a) => a.buffer),
  );
});
