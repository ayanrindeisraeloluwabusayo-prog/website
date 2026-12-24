"""Find and download free sound effects from Freesound (owner's API key is a network secret for freesound.org; the
proxy adds it). Only CC0 sounds (free for any use, no credit) by default.
usage: python3 -I fs_get.py <out_dir> "<search words>" [how many=3] [max seconds=60] [--cc-by to also allow CC-BY]
Saves <out_dir>/<id>_<name>.mp3 (high-quality preview) and appends licence info to <out_dir>/_sounds.txt"""
import json, os, re, ssl, sys, urllib.parse, urllib.request
out, q = sys.argv[1], sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 3
mx = float(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4].replace(".", "").isdigit() else 60
lic = '(license:"Creative Commons 0" OR license:"Attribution")' if "--cc-by" in sys.argv else 'license:"Creative Commons 0"'
ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else None
os.makedirs(out, exist_ok=True)
url = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": f"{lic} duration:[0.2 TO {mx}]",
      "sort": "rating_desc", "fields": "id,name,duration,license,username,avg_rating,num_downloads,previews", "page_size": n})
UA = {"User-Agent": "Mozilla/5.0 (video project)"}  # the default Python agent gets refused
res = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), context=ctx, timeout=60))["results"]
for r in res:
    fn = f'{r["id"]}_{re.sub(r"[^A-Za-z0-9]+", "_", r["name"])[:40]}.mp3'
    data = urllib.request.urlopen(urllib.request.Request(r["previews"]["preview-hq-mp3"], headers=UA), context=ctx, timeout=120).read()
    open(os.path.join(out, fn), "wb").write(data)
    line = f'{fn} | "{r["name"]}" by {r["username"]} | {r["license"]} | {r["duration"]:.1f}s | rating {r.get("avg_rating", 0):.1f}'
    open(os.path.join(out, "_sounds.txt"), "a").write(line + "\n"); print(line)
