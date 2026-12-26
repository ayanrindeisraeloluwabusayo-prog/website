"""Download free stock videos or photos from Pixabay (Pixabay Content License: free for commercial use, no credit needed;
not allowed: selling them unaltered, or showing identifiable people in a bad light).
Key: the PIXABAY_API_KEY environment variable (never printed).
Usage: python3 -I tools/pixabay_get.py <out_dir> video|photo "<search words>" [count 3] [min_width 1280]
Writes <out_dir>/<id>_<words>.mp4|jpg and logs each file in <out_dir>/_pixabay.txt.
"""
import json, os, re, sys, urllib.parse, urllib.request

out, kind, q = sys.argv[1], sys.argv[2], sys.argv[3]
n = int(sys.argv[4]) if len(sys.argv) > 4 else 3
minw = int(sys.argv[5]) if len(sys.argv) > 5 else 1280
key = os.environ["PIXABAY_API_KEY"]
os.makedirs(out, exist_ok=True)
base = "https://pixabay.com/api/videos/" if kind == "video" else "https://pixabay.com/api/"
url = base + "?" + urllib.parse.urlencode({"key": key, "q": q, "per_page": 50, "safesearch": "true", "order": "popular"})
data = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30))
slug = re.sub(r"[^a-z0-9]+", "_", q.lower())[:30]
got = 0
for h in data.get("hits", []):
    if got >= n: break
    if kind == "video":
        v = h["videos"]
        pick = next((v[s] for s in ("large", "medium") if v.get(s, {}).get("url") and v[s]["width"] >= minw), None)
        if not pick: continue
        link, ext, info = pick["url"], "mp4", f'{pick["width"]}x{pick["height"]} {h["duration"]}s'
    else:
        if h.get("imageWidth", 0) < minw: continue
        link, ext, info = h.get("largeImageURL"), "jpg", f'{h["imageWidth"]}x{h["imageHeight"]}'
    fn = f'{out}/{h["id"]}_{slug}.{ext}'
    # the file CDN refuses Python's own downloader (HTTP 429) but serves curl
    import subprocess
    if subprocess.run(["curl", "-sfL", "--max-time", "180", "-o", fn, link]).returncode != 0: continue
    line = f'{os.path.basename(fn)} | {h.get("tags", "")} | by {h.get("user", "")} | {h.get("pageURL", "")} | {info} | Pixabay Content License'
    open(f"{out}/_pixabay.txt", "a").write(line + "\n"); print(line); got += 1
print(f"{got} file(s) for {q!r}")
