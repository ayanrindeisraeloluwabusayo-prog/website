// Render check stills (3D-safe, swangle GL): node scripts/stills3d.mjs <bundleDir> <comp> <outDir> <scale> <frame> [frame ...]
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [bundle, id, outDir, scale, ...frames] = process.argv.slice(2);
const chromiumOptions = { gl: "swangle" };
const browser = await openBrowser("chrome", { browserExecutable: "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell", chromiumOptions });
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const composition = await selectComposition({ serveUrl: bundle, id, puppeteerInstance: browser, chromiumOptions, inputProps });
for (const [i, f] of frames.entries()) {
  const t0 = Date.now();
  try { await renderStill({ composition, serveUrl: bundle, inputProps, frame: Number(f), output: `${outDir}/s_${String(i).padStart(3, "0")}.png`, scale: Number(scale), puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 240000 }); console.log("ok", f, Date.now() - t0, "ms"); }
  catch (e) { console.log("FAIL", f, String(e.message).split("\n").slice(0, 3).join(" | ")); }
}
await browser.close({ silent: true });
