"""Look up the AWM Sandbox channel and its videos with YouTube's official Data API (owner's request, 27 Dec 2026).
The key is read from the environment and never written anywhere."""
import os, json, urllib.request, urllib.parse
KEY = os.environ["YOUTUBE_API_KEY"]
def api(path, **q):
    q["key"] = KEY
    with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q), timeout=30) as r: return json.load(r)
c = api("channels", part="snippet,statistics,contentDetails", forHandle="AWMSandbox")["items"][0]
up = c["contentDetails"]["relatedPlaylists"]["uploads"]
ids = [x["contentDetails"]["videoId"] for x in api("playlistItems", part="contentDetails", playlistId=up, maxResults=50)["items"]]
v = api("videos", part="snippet,statistics,contentDetails", id=",".join(ids))["items"]
out = dict(channel=dict(title=c["snippet"]["title"], created=c["snippet"]["publishedAt"], desc=c["snippet"]["description"], stats=c["statistics"]),
           videos=[dict(id=x["id"], title=x["snippet"]["title"], date=x["snippet"]["publishedAt"], dur=x["contentDetails"]["duration"],
                        stats=x["statistics"], desc=x["snippet"]["description"], tags=x["snippet"].get("tags", [])) for x in v])
json.dump(out, open("data.json", "w"), indent=1)
print(json.dumps(out, indent=1)[:4000])
