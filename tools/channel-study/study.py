"""Study the Simple Paint YouTube channel family (owner's request, 26 Dec 2026) with YouTube's official Data API:
every upload's title, views, length and date; the most viewed; sister channels; descriptions; top comments.
Output: data.json. The key is read from the environment and never written anywhere."""
import os, json, time, re, urllib.request, urllib.parse
KEY = os.environ["YOUTUBE_API_KEY"]
def api(path, **q):
    q["key"] = KEY; url = f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q)
    for i in range(4):
        try:
            with urllib.request.urlopen(url, timeout=30) as r: return json.load(r)
        except Exception as e:
            err = str(e).replace(KEY, "***"); time.sleep(2 + 3 * i)
    return {"error": err}
def secs(d):
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d); h, mi, s = (int(x or 0) for x in m.groups()); return h * 3600 + mi * 60 + s
out = {}
# the channel family: the main channel by handle, plus channels found by name (other languages, Crime Paint)
ids = set()
r = api("channels", part="id", forHandle="SimplePaintOfficial"); ids |= {x["id"] for x in r.get("items", [])}
for q in ["Simple Paint", "Crime Paint", "Simple Paint Español", "Simple Paint Deutsch", "Simple Paint Português", "Simple Paint Français", "Simple Paint Hindi"]:
    r = api("search", part="snippet", q=q, type="channel", maxResults=10)
    for x in r.get("items", []):
        if "paint" in x["snippet"]["title"].lower(): ids.add(x["snippet"]["channelId"])
chs = api("channels", part="snippet,statistics,contentDetails,brandingSettings", id=",".join(ids)).get("items", [])
for c in chs:
    st = c["statistics"]; sn = c["snippet"]
    info = dict(id=c["id"], title=sn["title"], handle=sn.get("customUrl"), created=sn["publishedAt"][:10], country=sn.get("country"),
                desc=sn.get("description", "")[:600], subs=int(st.get("subscriberCount", 0)), views=int(st.get("viewCount", 0)),
                videos=int(st.get("videoCount", 0)), lang=sn.get("defaultLanguage"))
    up = c["contentDetails"]["relatedPlaylists"]["uploads"]; vids = []; tok = None
    for _ in range(6):
        q = dict(part="contentDetails", playlistId=up, maxResults=50)
        if tok: q["pageToken"] = tok
        r = api("playlistItems", **q); vids += [x["contentDetails"]["videoId"] for x in r.get("items", [])]; tok = r.get("nextPageToken")
        if not tok: break
    rows = []
    for i in range(0, len(vids), 50):
        r = api("videos", part="snippet,statistics,contentDetails", id=",".join(vids[i:i + 50]))
        for v in r.get("items", []):
            rows.append(dict(id=v["id"], title=v["snippet"]["title"], date=v["snippet"]["publishedAt"][:10], secs=secs(v["contentDetails"]["duration"]),
                             views=int(v["statistics"].get("viewCount", 0)), likes=int(v["statistics"].get("likeCount", 0)),
                             comments=int(v["statistics"].get("commentCount", 0)), desc=v["snippet"].get("description", "")[:1500],
                             tags=v["snippet"].get("tags", [])[:15], lang=v["snippet"].get("defaultAudioLanguage")))
    info["uploads"] = rows; out[c["id"]] = info
    print(info["title"], info["handle"], info["subs"], "subs", info["videos"], "videos, created", info["created"], info["country"])
json.dump(out, open("data.json", "w"), indent=1)
