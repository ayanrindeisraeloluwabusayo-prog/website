"""Breakout scanner (built for the owner, 27 Dec 2026).

Finds small YouTube channels that are suddenly getting big views: the "new niche going viral" signal, found with YouTube's own
public numbers (official Data API v3), before anyone sells it as a course.

How it works:
  1. Searches the most-viewed 4-20 minute videos uploaded in the last DAYS days, for many broad topic words.
  2. Keeps channels with fewer than MAX_SUBS subscribers whose video got at least MIN_VIEWS views.
  3. Reads each one's recent uploads and scores it: biggest recent views divided by subscribers, plus a bonus for young channels
     and few uploads (a fresh channel blowing up on its first videos is the clearest sign of a new niche).
  4. Writes a report: tools/breakout/reports/<date>.md (and .json), newest breakouts first, with thumbnail links.

Usage:  python3 -I tools/breakout/scan.py [--days 14] [--max-subs 10000] [--min-views 50000] [--words extra,words]
Cost: 100 quota units per search word (YouTube gives 10,000 a day, reset at midnight US Pacific time); the 50 default words use\nabout 5,000, the checks after them a few hundred. Searches are saved as they go, so a run stopped by the quota picks up the next day.
The key is read from the YOUTUBE_API_KEY environment variable and is never printed or saved."""
import os, sys, json, re, time, argparse, datetime as dt, urllib.request, urllib.parse
KEY = os.environ.get("YOUTUBE_API_KEY") or sys.exit("YOUTUBE_API_KEY is not set")
ap = argparse.ArgumentParser()
ap.add_argument("--days", type=int, default=14); ap.add_argument("--max-subs", type=int, default=10_000)
ap.add_argument("--min-views", type=int, default=50_000); ap.add_argument("--words", default="")
ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "reports"))
A = ap.parse_args()
WORDS = ["documentary", "explained", "history", "the worst", "the most", "what happened", "the truth about", "how it works",
         "story of", "why did", "survival", "disaster", "military", "war", "space", "science", "animals", "ocean", "engineering",
         "inventions", "money", "business", "scam", "mystery", "unsolved", "ancient", "empire", "kings", "africa", "nigeria",
         "psychology", "health", "food", "cars", "aviation", "sports", "football", "music industry", "celebrity", "internet",
         "technology", "AI", "crime", "prison", "court", "police", "cults", "religion", "geography", "countries"]
WORDS += [w.strip() for w in A.words.split(",") if w.strip()]
used = 0
def api(path, cost=1, **q):
    global used
    q["key"] = KEY; url = f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q); err = ""
    for i in range(4):
        try:
            with urllib.request.urlopen(url, timeout=30) as r: used += cost; return json.load(r)
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf8", "ignore")
            if "quota" in body.lower(): sys.exit(f"YouTube daily quota used up after {used} units; run again tomorrow.")
            err = f"HTTP {e.code}"; time.sleep(2 + 3 * i)
        except Exception as e:
            err = type(e).__name__; time.sleep(2 + 3 * i)
    print(f"  ! {path} failed ({err})"); return {}
def secs(d):
    m = re.match(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or ""); return sum(int(x or 0) * k for x, k in zip(m.groups(), (86400, 3600, 60, 1))) if m else 0
now = dt.datetime.now(dt.timezone.utc)
after = (now - dt.timedelta(days=A.days)).strftime("%Y-%m-%dT%H:%M:%SZ")
def age(ts): return (now - dt.datetime.fromisoformat(ts.replace("Z", "+00:00"))).days
# 1. search (saved after every word, so a run cut short by the quota carries on where it stopped next time)
os.makedirs(A.out, exist_ok=True)
CACHE = os.path.join(A.out, f"_search-{now.strftime('%Y-%m-%d')}-{A.days}d.json")
hits = json.load(open(CACHE)) if os.path.exists(CACHE) else {}   # word -> [[videoId, channelId], ...]
class Quota(Exception): pass
def api_q(path, cost=1, **q):
    try: return api(path, cost, **q)
    except SystemExit as e:
        if "quota" in str(e): raise Quota()
        raise
try:
    for w in WORDS:
        if w in hits: continue
        r = api_q("search", cost=100, part="snippet", q=w, type="video", order="viewCount", publishedAfter=after, maxResults=50, videoDuration="medium")
        hits[w] = [[it["id"]["videoId"], it["snippet"]["channelId"]] for it in r.get("items", [])]
        json.dump(hits, open(CACHE, "w"))
        print(f"  searched '{w}'", flush=True)
except Quota:
    print(f"quota reached after {len(hits)} of {len(WORDS)} words: using what was found (run again tomorrow for the rest)")
# 2. keep only videos that already passed MIN_VIEWS (1 unit per 50 videos), then channels under MAX_SUBS (1 unit per 50 channels)
vid2w = {}
for w, lst in hits.items():
    for v, ch in lst: vid2w.setdefault(v, [ch, set()])[1].add(w)
seen, vids = {}, list(vid2w)
try:
    for i in range(0, len(vids), 50):
        for it in api_q("videos", part="statistics", id=",".join(vids[i:i + 50])).get("items", []):
            if int(it["statistics"].get("viewCount", 0)) >= A.min_views:
                ch, ws = vid2w[it["id"]]; seen.setdefault(ch, set()).update(ws)
    chans = {}
    ids = list(seen)
    for i in range(0, len(ids), 50):
        for it in api_q("channels", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50])).get("items", []):
            s = it["statistics"]
            if s.get("hiddenSubscriberCount"): continue
            subs = int(s.get("subscriberCount", 0))
            if subs >= A.max_subs: continue
            chans[it["id"]] = dict(id=it["id"], title=it["snippet"]["title"], handle=it["snippet"].get("customUrl", ""), created=it["snippet"]["publishedAt"][:10],
                                   country=it["snippet"].get("country", ""), subs=subs, views=int(s.get("viewCount", 0)), videos=int(s.get("videoCount", 0)),
                                   desc=it["snippet"].get("description", "")[:300].replace("\n", " "), uploads=it["contentDetails"]["relatedPlaylists"]["uploads"],
                                   words=sorted(seen[it["id"]]))
except Quota:
    sys.exit("quota reached while checking channels; run again tomorrow (searches are saved).")
print(f"{len(vid2w)} videos found, {len(seen)} channels with a {A.min_views:,}+ view video, {len(chans)} of them under {A.max_subs:,} subs")
# 3. recent uploads and score
out = []
for c in chans.values():
    vids = [x["contentDetails"]["videoId"] for x in api("playlistItems", part="contentDetails", playlistId=c["uploads"], maxResults=20).get("items", [])]
    if not vids: continue
    rows = []
    for it in api("videos", part="snippet,statistics,contentDetails", id=",".join(vids)).get("items", []):
        st, sn = it["statistics"], it["snippet"]
        rows.append(dict(id=it["id"], title=sn["title"], date=sn["publishedAt"][:10], secs=secs(it.get("contentDetails", {}).get("duration")),
                         views=int(st.get("viewCount", 0)), likes=int(st.get("likeCount", 0)), comments=int(st.get("commentCount", 0)),
                         thumb=f"https://i.ytimg.com/vi/{it['id']}/hqdefault.jpg"))
    recent = [x for x in rows if x["secs"] >= 240 and age(x["date"] + "T00:00:00Z") <= A.days]
    if not recent: continue
    top = max(recent, key=lambda x: x["views"])
    if top["views"] < A.min_views: continue
    ratio = top["views"] / max(c["subs"], 100)
    young = age(c["created"] + "T00:00:00Z")
    fresh = 2.0 if young <= 60 else 1.5 if young <= 180 else 1.0          # a brand-new channel blowing up counts most
    few = 1.5 if c["videos"] <= 10 else 1.2 if c["videos"] <= 30 else 1.0  # breaking out on its first videos
    c.update(top=top, recent=sorted(recent, key=lambda x: -x["views"])[:5], ratio=round(ratio, 1), age_days=young,
             score=round(top["views"] / 1000 * fresh * few * min(ratio, 50) ** 0.5, 1))
    c.pop("uploads"); out.append(c)
out.sort(key=lambda c: -c["score"])
day = now.strftime("%Y-%m-%d")
json.dump(dict(date=day, settings=vars(A), quota_used=used, channels=out), open(os.path.join(A.out, f"{day}.json"), "w"), indent=1)
L = [f"# Breakout channels, {day}", "",
     f"Channels under {A.max_subs:,} subscribers with a 4-minute-plus video that passed {A.min_views:,} views in the last {A.days} days.",
     f"Found from {len(WORDS)} topic searches ({used:,} of YouTube's 10,000 daily quota units). Newest, fastest breakouts first.", ""]
for k, c in enumerate(out, 1):
    t = c["top"]
    L += [f"## {k}. {c['title']} ({c['handle']})",
          f"- **{c['subs']:,} subscribers**, {c['videos']} videos, started {c['created']} ({c['age_days']} days ago){', ' + c['country'] if c['country'] else ''}",
          f"- **Top video:** [{t['title']}](https://youtu.be/{t['id']}): **{t['views']:,} views** in {age(t['date'] + 'T00:00:00Z')} days, "
          f"{t['secs'] // 60} min, {t['views'] / max(c['subs'], 1):.0f}x its subscribers. [thumbnail]({t['thumb']})",
          f"- Other recent: " + "; ".join(f"{x['title'][:60]} ({x['views']:,})" for x in c["recent"][1:4]) if len(c["recent"]) > 1 else "- Other recent: none yet",
          f"- About: {c['desc'][:200]}", f"- Found by: {', '.join(c['words'])}", ""]
open(os.path.join(A.out, f"{day}.md"), "w").write("\n".join(L))
print(f"{len(out)} breakout channels; report: {os.path.join(A.out, day + '.md')}; quota used {used:,}")
