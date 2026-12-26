/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For whoever takes pictures of the page: the ride set to one place, some time gone by, and one finished picture.

// where `u` is on the way: a whole number is a stop, 1.5 is half way from the first to the second
const along = (u) => (Number.isInteger(u) ? 2 * u + (u ? 0.45 : 0) : 2 * Math.floor(u) + 1 + (u % 1));

export function hooks({ gl }, night) {
  const { scene, ride } = night;
  window.photograph = (u, warm = 0) => {
    scrollTo(0, ride.tops[Math.floor(u)] ?? 0);
    ride.way = along(u);
    night.run(3 + warm / 20);
    night.draw(true);
    gl.finish();
    return { triangles: scene.size.solid + scene.size.ball };
  };
  window.world = {
    ...night,
    draw: () => night.draw(true),
    run: (n = 1) => {
      night.run(n / 20);
      night.draw(true);
    },
    // milliseconds that one picture takes, waiting for the graphics card
    cost(n = 5) {
      const px = new Uint8Array(4);
      const t = performance.now();
      for (let i = 0; i < n; i++) {
        night.draw();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      }
      return (performance.now() - t) / n;
    },
  };
}
