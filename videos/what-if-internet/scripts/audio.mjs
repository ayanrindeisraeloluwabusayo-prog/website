// usage: node scripts/audio.mjs <out.wav> <stem: all|music|nomusic> [musicGain]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, stem = "all", gain = "1"] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const inputProps = { stem, musicGain: Number(gain) };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Film", browserExecutable, inputProps });
await renderMedia({ composition, serveUrl, codec: "wav", outputLocation: out, browserExecutable, inputProps, concurrency: 1, timeoutInMilliseconds: 300000 });
console.log("done", out);
