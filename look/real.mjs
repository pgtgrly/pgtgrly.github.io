/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// job.card: let the worlds believe that there is a real graphics card, so that they do what they do on a phone. job.longest: ms until the loader gives up.
export async function real(page, job) {
  if (job.card) await page.addInitScript((name) => {
    for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
      if (!C) continue;
      const get = C.prototype.getParameter;
      C.prototype.getParameter = function (k) { return k === 37446 || k === 7937 ? name : k === 37445 || k === 7936 ? 'ARM' : get.call(this, k); };
    }
  }, job.card === true ? 'Mali-G68 MC4' : job.card);
  if (job.longest) await page.route((u) => /^\/remix\/worlds\/[\w-]+\/$/.test(u.pathname), async (r) => {
    const a = await r.fetch(), t = await a.text();
    await r.fulfill({ response: a, body: t.replace(/LONGEST\s*=\s*20000/, 'LONGEST=' + job.longest) });
  });
}
