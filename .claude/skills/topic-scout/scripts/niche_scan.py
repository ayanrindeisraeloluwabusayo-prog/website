"""Compare long-form YouTube niches with real numbers. usage: python3 niche_scan.py niches.json out.json [days]
niches.json = {"Niche name": ["search phrase A", "search phrase B"], ...}
Per niche: the most-viewed videos of the last `days` (default 180) for phrase A (4-20 min and 20+ min) and phrase B (4-20 min),
kept only if at least 8 minutes long. Reports demand (median views), small-channel breakouts (channels under 100k subscribers
whose video passed 100k views), views per subscriber, likes per view and how many different channels share the top.
~300 search units + a few list units per niche (free quota 10,000/day)."""
import os, json, sys, time, re, statistics, datetime, urllib.request, urllib.parse, html

KEY = os.environ["YOUTUBE_API_KEY"]
DAYS = int(sys.argv[3]) if len(sys.argv) > 3 else 180
SINCE = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=DAYS)).strftime("%Y-%m-%dT00:00:00Z")


def get(path, **p):
    p["key"] = KEY
    for k in range(5):
        time.sleep(0.6)
        try:
            return json.load(urllib.request.urlopen("https://youtube.googleapis.com/youtube/v3/" + path + "?" + urllib.parse.urlencode(p), timeout=30))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503): time.sleep(15 * (k + 1)); continue
            raise
    raise RuntimeError("gave up")


def secs(d):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    if not m: return 0
    dd, h, mi, s = (int(x or 0) for x in m.groups()); return dd * 86400 + h * 3600 + mi * 60 + s


def chunks(xs, n=50):
    for i in range(0, len(xs), n): yield xs[i:i + n]


niches = json.load(open(sys.argv[1]))
out = json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
for name, (qa, qb) in niches.items():
    if name in out: continue
    ids = []
    try:
        for q, dur in ((qa, "medium"), (qa, "long"), (qb, "medium")):
            r = get("search", part="id", q=q, type="video", maxResults=50, order="viewCount", publishedAfter=SINCE,
                    relevanceLanguage="en", videoDuration=dur)
            ids += [i["id"]["videoId"] for i in r.get("items", [])]
    except Exception as e:
        print("## search failed", name, e); break
    ids = list(dict.fromkeys(ids)); vids = []
    for c in chunks(ids):
        for v in get("videos", part="statistics,snippet,contentDetails", id=",".join(c)).get("items", []):
            if secs(v["contentDetails"]["duration"]) < 480: continue
            st = v["statistics"]
            vids.append(dict(id=v["id"], ch=v["snippet"]["channelId"], cht=v["snippet"]["channelTitle"], t=html.unescape(v["snippet"]["title"]),
                             views=int(st.get("viewCount", 0)), likes=int(st.get("likeCount", 0)), mins=round(secs(v["contentDetails"]["duration"]) / 60)))
    subs = {}
    for c in chunks(list({v["ch"] for v in vids})):
        for ch in get("channels", part="statistics", id=",".join(c)).get("items", []):
            subs[ch["id"]] = int(ch["statistics"].get("subscriberCount", 0) or 0)
    for v in vids: v["subs"] = subs.get(v["ch"], 0)
    vids.sort(key=lambda v: -v["views"]); top = vids[:60]
    if not top: out[name] = {"n": 0}; continue
    views = [v["views"] for v in top]
    small = [v for v in top if v["subs"] < 100_000]
    breakouts = [v for v in small if v["views"] >= 100_000]
    vps = [v["views"] / max(v["subs"], 1000) for v in top]
    lpv = [v["likes"] / v["views"] for v in top if v["views"] and v["likes"]]
    out[name] = dict(n=len(top), median_views=int(statistics.median(views)), top10_median=int(statistics.median(views[:10])),
                     channels=len({v["ch"] for v in top}), small_share=round(len(small) / len(top), 2), breakouts=len(breakouts),
                     views_per_sub=round(statistics.median(vps), 2), likes_per_1k=round(1000 * statistics.median(lpv), 1) if lpv else 0,
                     median_mins=int(statistics.median(v["mins"] for v in top)),
                     examples=[(v["views"], v["subs"], v["mins"], v["cht"], v["t"]) for v in (breakouts[:4] or top[:3])])
    o = out[name]
    print(f"{name:32s} n{o['n']:3d} median {o['median_views']/1e3:7.0f}k  top10 {o['top10_median']/1e6:5.2f}M  chans {o['channels']:2d}  "
          f"small {o['small_share']:.2f}  breakouts {o['breakouts']:2d}  v/sub {o['views_per_sub']:5.2f}  likes/1k {o['likes_per_1k']:4.1f}  {o['median_mins']}min", flush=True)
    json.dump(out, open(sys.argv[2], "w"), indent=1)
