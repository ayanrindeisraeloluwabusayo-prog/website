"""Quick check (owner's idea, 26 Dec 2026): are there animated/drawn 'worst X ever' list videos about music and musicians, and how do they do?
Uses YouTube's official Data API search; the key is read from the environment and never written anywhere."""
import os, json, urllib.request, urllib.parse
KEY = os.environ["YOUTUBE_API_KEY"]
def api(path, **q):
    q["key"] = KEY
    with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q), timeout=30) as r: return json.load(r)
out = {}
for q in ["worst concert disasters ever animated", "musicians who died on stage explained", "worst things artists did for fame animated",
          "music industry dark stories animated", "afrobeats artists dark stories", "rappers who lost everything animated"]:
    ids = [x["id"]["videoId"] for x in api("search", part="snippet", q=q, type="video", maxResults=15, order="relevance", publishedAfter="2025-06-01T00:00:00Z")["items"]]
    v = api("videos", part="snippet,statistics", id=",".join(ids))["items"]
    out[q] = sorted([(int(x["statistics"].get("viewCount", 0)), x["snippet"]["channelTitle"], x["snippet"]["title"]) for x in v], reverse=True)
    print("==", q)
    for r in out[q][:6]: print(f"  {r[0]:>10,} | {r[1][:28]} | {r[2][:80]}")
json.dump(out, open("music_check.json", "w"), indent=1)
