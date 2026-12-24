// Cue finder for the 8-minute video: every picture is timed by finding its words in the voice's word timings
// (full8/voice.wav.words.json, from tools/free-voice/hear.py). If the voice is ever re-recorded, the pictures follow.
import RAW from "../full8/voice.wav.words.json";
import SENTS from "../full8/voice.wav.sents.json";

type Wd = { w: string; start: number; end: number };
const N = (s: string) => s.toLowerCase().replace(/[^a-z0-9*]/g, "");
const TOK = (RAW as Wd[]).map((x) => ({ n: N(x.w), s: x.start, e: x.end })).filter((x) => x.n !== "");
const cache = new Map<string, { s: number[]; e: number }>();

// phrase: words separated by spaces ("*" = any one word; hyphens and dots are ignored, "eight-year-old" matches "eight -year -old")
export const find = (phrase: string, after = 0): { s: number[]; e: number } => {
  const key = phrase + "@" + after;
  const hit = cache.get(key);
  if (hit) return hit;
  const ps = phrase.split(/\s+/).filter(Boolean).map(N).filter((x) => x !== "");
  for (let i = 0; i < TOK.length; i++) {
    if (TOK[i].s < after - 0.6) continue; // whisper can place a word up to ~0.5 s before the line's start
    let j = i, ok = true;
    const times: number[] = [];
    for (const p of ps) {
      if (j >= TOK.length) { ok = false; break; }
      const st = TOK[j].s;
      if (p === "*") { times.push(st); j++; continue; }
      let acc = "";
      while (acc.length < p.length && j < TOK.length) { acc += TOK[j].n; j++; }
      if (acc !== p) { ok = false; break; }
      times.push(st);
    }
    if (ok) { const r = { s: times, e: TOK[j - 1].e }; cache.set(key, r); return r; }
  }
  throw new Error(`cue not found: "${phrase}" after ${after}`);
};
export const at = (phrase: string, after = 0) => find(phrase, after).s[0];
export const endAt = (phrase: string, after = 0) => find(phrase, after).e;
// display words with their spoken times: kw("He's handsome.", 20) -> [["He's", 20.1], ["handsome.", 20.4]]
export const kw = (text: string, after = 0): [string, number][] => {
  const ws = text.split(/\s+/).filter(Boolean);
  const r = find(ws.join(" "), after).s;
  return ws.map((w, i) => [w, r[i]] as [string, number]);
};
export const LAST_END = TOK[TOK.length - 1].e;

// start of the first spoken line that begins with these words (from the voice's own line list, so it works even where
// the word checker missed a word, like the single word "Gone.")
type Sent = { text: string; start: number; end: number };
export const SS = SENTS as Sent[];
const NS = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
export const S = (lead: string, after = 0) => {
  const k = NS(lead);
  const hit = SS.find((x) => x.start >= after - 0.01 && NS(x.text).startsWith(k));
  if (!hit) throw new Error(`line not found: "${lead}"`);
  return hit.start;
};
