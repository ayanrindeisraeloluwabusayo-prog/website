// Long-form render in chapters (video only), then the whole soundtrack once as WAV.
// usage: node scripts/render-chapters.mjs <comp> <outDir> <chunkFrames> [concurrency]   (skips finished chapters)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [id, outDir, chunk = "1440", conc = "4"] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: process.env.GL || "swangle" };
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
const N = composition.durationInFrames, C = Number(chunk);
for (let a = 0, k = 0; a < N; a += C, k++) {
  const out = path.join(outDir, `part${String(k).padStart(2, "0")}.mp4`); if (fs.existsSync(out)) continue;
  const t0 = Date.now(); const tmp = out + ".tmp.mp4";
  await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: tmp, frameRange: [a, Math.min(N, a + C) - 1], browserExecutable, chromiumOptions,
    concurrency: Number(conc), crf: 14, imageFormat: "jpeg", jpegQuality: 94, timeoutInMilliseconds: 300000, muted: true });
  fs.renameSync(tmp, out); console.log("chapter", k, "frames", a, "-", Math.min(N, a + C) - 1, ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
const wav = path.join(outDir, "sound.wav");
if (!fs.existsSync(wav)) { await renderMedia({ composition, serveUrl, codec: "wav", outputLocation: wav, browserExecutable, chromiumOptions, concurrency: Number(conc), timeoutInMilliseconds: 300000 }); console.log("sound done"); }
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log("all done", N, "frames");
