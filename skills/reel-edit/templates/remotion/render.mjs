// Renders reel-edit animations: node render.mjs <jobs.json>
// jobs.json: [{ "template": "Steps", "props": {...}, "out": "C:/.../steps.mov", "alpha": true, "stills": [1.0, 2.5] }]
// One shared browser and concurrency 1 (font timeouts otherwise). alpha = ProRes 4444 with transparency (animate.py
// turns it into a VP9 WebM, which Open Recorder's editor can play); otherwise H.264.
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia, renderStill, openBrowser } from '@remotion/renderer';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const serveUrl = await bundle({ entryPoint: path.join(here, 'Entry.tsx'), publicDir: path.join(here, 'public') });
const browser = await openBrowser('chrome');
for (const j of jobs) {
  const composition = await selectComposition({ serveUrl, id: j.template, inputProps: j.props, puppeteerInstance: browser });
  if (j.stills) {
    for (const s of j.stills) {
      const frame = Math.min(composition.durationInFrames - 1, Math.round(s * 30));
      await renderStill({ serveUrl, composition, frame, inputProps: j.props, output: j.out.replace(/\.[^.]+$/, `-${s}.png`), scale: 0.5,
        puppeteerInstance: browser, imageFormat: 'png', overwrite: true });
    }
    console.log('stills', j.out);
    continue;
  }
  const a = !!j.alpha;
  await renderMedia({ serveUrl, composition, inputProps: j.props, outputLocation: j.out, scale: 4 / 3, concurrency: 1, puppeteerInstance: browser, overwrite: true,
    codec: a ? 'prores' : 'h264', proResProfile: a ? '4444' : undefined, pixelFormat: a ? 'yuva444p10le' : 'yuv420p', imageFormat: a ? 'png' : 'jpeg', crf: a ? undefined : 18,
    onProgress: ({ progress }) => process.stdout.write(`\r  ${path.basename(j.out)}: ${Math.round(progress * 100)}%   `) });
  console.log('\n ->', j.out);
}
await browser.close({ silent: true });
