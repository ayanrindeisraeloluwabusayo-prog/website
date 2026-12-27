// Shots and captions are written against the first voice take (voice/ep1.wav, "old" seconds, where the word times were measured).
// The directed take (voice/ep1d.wav) has different pacing, so every time is mapped sentence by sentence: each sentence's start
// and end in the old take land on the same sentence's start and end in the new one, straight lines in between.
import OLD from "../../voice/ep1.wav.sents.json";
import NEW from "../../voice/ep1d.wav.sents.json";

const ko: number[] = [0], kn: number[] = [0];
(OLD as { start: number; end: number }[]).forEach((s, i) => { const n = (NEW as { start: number; end: number }[])[i]; ko.push(s.start, s.end); kn.push(n.start, n.end); });
const map = (x: number, a: number[], b: number[]) => {
  if (x <= a[0]) return b[0] + (x - a[0]);
  for (let i = 1; i < a.length; i++) if (x <= a[i]) { const k = (x - a[i - 1]) / Math.max(1e-6, a[i] - a[i - 1]); return b[i - 1] + k * (b[i] - b[i - 1]); }
  return b[b.length - 1] + (x - a[a.length - 1]);
};
export const toNew = (tOld: number) => map(tOld, ko, kn);
export const toOld = (tNew: number) => map(tNew, kn, ko);
export const VOICE = "ep1d.wav";
