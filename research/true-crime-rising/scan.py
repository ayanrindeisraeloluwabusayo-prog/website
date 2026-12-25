"""Find small-but-fast-growing true crime channels on YouTube, using YouTube's own public numbers (Data API v3).
Step 1: search recent true crime videos (last 120 days) for many search words, collect their channels.
Step 2: get each channel's size and age; keep "rising" channels (not established giants).
Step 3: for the best candidates, pull their last 30 uploads (views, length, titles, thumbnails, upload dates).
Output: channels.json, candidates.json. The key is read from the environment and never written anywhere."""
import os, json, time, datetime as dt, urllib.request, urllib.parse, re
KEY = os.environ["YOUTUBE_API_KEY"]
def api(path, **q):
    q["key"] = KEY
    url = f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q)
    for i in range(4):
        try:
            with urllib.request.urlopen(url, timeout=30) as r: return json.load(r)
        except Exception as e:
            err = str(e).replace(KEY, "***"); time.sleep(2 + 3 * i)
    raise SystemExit(f"API failed: {path} {err}")
now = dt.datetime.now(dt.timezone.utc)
after = (now - dt.timedelta(days=120)).strftime("%Y-%m-%dT%H:%M:%SZ")
WORDS = ["true crime", "true crime documentary", "true crime story", "serial killer documentary", "cold case solved",
         "missing person case", "unsolved mystery case", "murder case documentary", "crime story explained",
         "case that shocked", "killer caught", "dark story true", "true crime case breakdown", "disappearance case"]
chan = {}
REUSE = os.path.exists("channels.json") and os.environ.get("RESCAN") != "1"
for w in ([] if REUSE else WORDS):
    tok = None
    for page in range(2):
        q = dict(part="snippet", q=w, type="video", order="viewCount", publishedAfter=after, maxResults=50,
                 relevanceLanguage="en", videoDuration="medium" if page == 0 else "long")
        if tok: q["pageToken"] = tok
        r = api("search", **q)
        for it in r.get("items", []):
            c = it["snippet"]["channelId"]; chan.setdefault(c, {"title": it["snippet"]["channelTitle"], "hits": 0, "words": set()})
            chan[c]["hits"] += 1; chan[c]["words"].add(w)
        tok = r.get("nextPageToken")
        if not tok: break
print("channels seen:", len(chan))
ids = list(chan); info = json.load(open("channels.json")) if REUSE else {}
for i in range(0, len(ids), 50):
    r = api("channels", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))
    for it in r.get("items", []):
        s = it["statistics"]; sn = it["snippet"]
        info[it["id"]] = dict(id=it["id"], title=sn["title"], handle=sn.get("customUrl", ""), country=sn.get("country", ""),
            created=sn["publishedAt"], subs=int(s.get("subscriberCount", 0)), views=int(s.get("viewCount", 0)),
            videos=int(s.get("videoCount", 0)), uploads=it["contentDetails"]["relatedPlaylists"]["uploads"],
            hits=chan[it["id"]]["hits"], words=sorted(chan[it["id"]]["words"]), desc=sn.get("description", "")[:400])
if not REUSE: json.dump(info, open("channels.json", "w"), indent=1)
def dur(s):
    m = re.match(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", s or "")
    if not m: return 0
    d, h, mi, se = [int(x or 0) for x in m.groups()]
    return d * 86400 + h * 3600 + mi * 60 + se
# rising = not a giant (under 600k subs), at least 5k, enough uploads to judge
pool = [c for c in info.values() if 5_000 <= c["subs"] <= 600_000 and c["videos"] >= 5]
print("rising pool:", len(pool))
out = []
for c in pool:
    r = api("playlistItems", part="contentDetails", playlistId=c["uploads"], maxResults=30)
    vids = [it["contentDetails"]["videoId"] for it in r.get("items", [])]
    if not vids: continue
    v = api("videos", part="snippet,statistics,contentDetails", id=",".join(vids))
    rows = []
    for it in v.get("items", []):
        st = it["statistics"]; sn = it["snippet"]
        rows.append(dict(id=it["id"], title=sn["title"], published=sn["publishedAt"], secs=dur(it["contentDetails"].get("duration")),
            views=int(st.get("viewCount", 0)), likes=int(st.get("likeCount", 0)), comments=int(st.get("commentCount", 0)),
            thumb=(sn["thumbnails"].get("maxres") or sn["thumbnails"].get("high") or {}).get("url", "")))
    first = min((x["published"] for x in rows), default=c["created"])
    recent = [x for x in rows if (now - dt.datetime.fromisoformat(x["published"].replace("Z", "+00:00"))).days <= 120 and x["secs"] > 180]
    c["recent_count"] = len(recent)
    c["recent_views"] = sum(x["views"] for x in recent)
    c["recent_median"] = sorted(x["views"] for x in recent)[len(recent) // 2] if recent else 0
    c["views_per_sub_recent"] = round(c["recent_median"] / max(c["subs"], 1), 2)
    c["age_days"] = (now - dt.datetime.fromisoformat(c["created"].replace("Z", "+00:00"))).days
    c["oldest_of_last30"] = first
    c["uploads_list"] = rows
    out.append(c)
json.dump(out, open("candidates.json", "w"), indent=1)
print("candidates saved:", len(out))
