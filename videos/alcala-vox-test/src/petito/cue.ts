// Cue finder for the Missed Signs Petito video (pt/): same as V8cue.ts, reading pt/voice.wav.words.json and sents.json.
import RAW from "../../pt/voice.wav.words.json";
import SENTS from "../../pt/voice.wav.sents.json";

type Wd = { w: string; start: number; end: number };
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const n2w = (n: number): string => {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ONES[n % 10] : "");
  if ((n >= 1100 && n < 2000) || n >= 2010) return n2w(Math.floor(n / 100)) + (n % 100 === 0 ? "hundred" : n % 100 < 10 ? "oh" + ONES[n % 100] : n2w(n % 100));
  if (n >= 2000 && n < 2010) return "twothousand" + (n > 2000 ? ONES[n - 2000] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + "hundred" + (n % 100 ? n2w(n % 100) : "");
  return String(n);
};
// similarity of two words, 0..1 (edit distance), for names the word checker spells its own way ("Barcom", "Crilly")
const sim = (x: string, y: string) => {
  const m = x.length, n = y.length;
  if (!m || !n) return 0;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
};
const N = (s: string) => s.toLowerCase().replace(/\bmr\b\.?/g, "mister").replace(/(\d+)(st|nd|rd|th)\b/g, "$1").replace(/\d+/g, (d) => n2w(parseInt(d, 10))).replace(/[^a-z*]/g, "");
const TOK = (RAW as Wd[]).map((x) => ({ n: N(x.w), s: x.start, e: x.end })).filter((x) => x.n !== "");
const cache = new Map<string, { s: number[]; e: number }>();

export const find = (phrase: string, after = 0): { s: number[]; e: number } => {
  const key = phrase + "@" + after;
  const hit = cache.get(key);
  if (hit) return hit;
  const ps = phrase.split(/\s+/).filter(Boolean).map(N).filter((x) => x !== "");
  const whole = ps.join("");
  for (let i = 0; i < TOK.length; i++) {
    if (TOK[i].s < after - 0.6) continue;
    // word by word
    let j = i, ok = true;
    const times: number[] = [];
    for (const p of ps) {
      if (j >= TOK.length) { ok = false; break; }
      const st = TOK[j].s;
      if (p === "*") { times.push(st); j++; continue; }
      let acc = "";
      const j0 = j;
      while (acc.length < p.length && j < TOK.length) { acc += TOK[j].n; j++; }
      if (acc !== p) {
        // a near miss on one word of 4+ letters (same first letter) still counts
        if (p.length >= 4 && TOK[j0].n[0] === p[0] && sim(TOK[j0].n, p) >= 0.7) { j = j0 + 1; times.push(st); continue; }
        ok = false; break;
      }
      times.push(st);
    }
    if (ok) { const r = { s: times, e: TOK[j - 1].e }; cache.set(key, r); return r; }
    // letter for letter across word breaks
    if (!whole.includes("*")) {
      let acc = "", k = i;
      while (acc.length < whole.length && k < TOK.length) { acc += TOK[k].n; k++; }
      if (acc === whole) {
        const a = TOK[i].s, e = TOK[k - 1].e;
        const r = { s: ps.map((_, m) => a + ((e - a) * m) / ps.length), e };
        cache.set(key, r); return r;
      }
    }
  }
  throw new Error(`cue not found: "${phrase}" after ${after}`);
};
export const at = (phrase: string, after = 0) => find(phrase, after).s[0];
export const endAt = (phrase: string, after = 0) => find(phrase, after).e;
export const kw = (text: string, after = 0): [string, number][] => {
  const ws = text.split(/\s+/).filter(Boolean);
  // if the word checker misheard the first word ("But" for "So"), let that one word be anything
  let r: number[];
  r = (() => {
    try { return find(ws.join(" "), after).s; } catch { /* one word misheard: let any single word be anything */ }
    for (let k = 0; k < ws.length; k++) { try { return find(ws.map((w, i) => (i === k ? "*" : w)).join(" "), after).s; } catch { /* next */ } }
    return ws.map((_, i) => after + 0.4 + i * 0.32); // never stop a render over a misheard line: space the words evenly
  })();
  return ws.map((w, i) => [w, r[i]] as [string, number]);
};
export const LAST_END = TOK[TOK.length - 1].e;

type Sent = { text: string; start: number; end: number };
export const SS = SENTS as Sent[];
const NS = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
export const S = (lead: string, after = 0) => {
  const k = NS(lead);
  const hit = SS.find((x) => x.start >= after - 0.01 && NS(x.text).startsWith(k));
  if (!hit) throw new Error(`line not found: "${lead}"`);
  return hit.start;
};
