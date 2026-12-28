/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The reader crosses the solar field from the first glint to the eclipse.
import { journey } from './journey.js';
import { optics } from './optics.js';
import { field, layout } from './valley.js';
import { birds } from './swifts.js';
import { observatory } from './eclipse.js';
import { flight } from './glider.js';
import { heliograph } from './telegraph.js';
import { workshop } from './workshop.js';
import { gantry } from './array.js';

async function sunrise() {
  const d = await optics();
  if (!d) return;
  const gl = d.gl;
  let pending, submitted;
  const events = ['glass', 'shutter', 'project', 'motor', 'umbra'];
  const name = gantry(d);
  const swifts = birds(d);
  const last = observatory(d);
  const stations = [name, heliograph(d), workshop(d), flight(d), last];
  journey({
    gl: d.gl,
    size: d.size,
    pixels: 1730000,
    density: 1.75,
    draw(s) {
      // Keep at most one moving frame ahead of input. The next frame will
      // use the latest scroll position. A still picture has no next frame.
      if (pending) {
        if (
          !s.calm &&
          !s.held &&
          performance.now() - submitted < 1000 &&
          gl.clientWaitSync(pending, 0, 0) === gl.TIMEOUT_EXPIRED
        )
          return;
        gl.deleteSync(pending);
        pending = null;
      }
      const v = layout(s);
      last.sky(s, v);
      d.begin(s, v);
      let signal = -3;
      for (let i = 0; i < stations.length; i++) {
        if (!stations[i] || (!s.narrow && !s.at(i))) continue;
        const f = s.frame(i),
          y = i && !s.narrow ? s.H * (0.5 + i - s.u) : f.top + f.y - s.scroll;
        if (s.narrow && (y + f.h * 0.6 < 0 || y - f.h * 0.6 > s.H)) continue;
        const flash = stations[i].draw(s, f, y);
        if (flash != null) signal = flash;
      }
      field(s, d, v, signal);
      swifts(s, v);
      d.finish();
      if (!s.calm && !s.held) {
        pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        submitted = performance.now();
      }
    },
    tap(s, x, y, i) {
      stations[i].tap(s, x, y);
      document.dispatchEvent(new CustomEvent('noise', { detail: events[i] }));
    },
    change(s, sign) {
      stations[2]?.change(s, sign);
    },
  });
}
sunrise().catch((e) => console.error(e));
