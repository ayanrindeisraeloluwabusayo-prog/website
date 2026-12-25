# For each top channel's 3 best videos: full description (chapters = story structure) and the top 25 comments
# (what viewers reacted to), from the official YouTube Data API. Output: inside.json
import os, json, urllib.request, urllib.parse, time
KEY = os.environ["YOUTUBE_API_KEY"]
def api(path, **q):
    q["key"] = KEY
    try:
        with urllib.request.urlopen(f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q), timeout=30) as r: return json.load(r)
    except Exception as e: return {"error": str(e).replace(KEY, "***")[:120]}
S = json.load(open("top_summary.json")); out = []
for s in S:
    for v in s["top3"]:
        d = api("videos", part="snippet", id=v["id"]).get("items", [{}])[0].get("snippet", {})
        c = api("commentThreads", part="snippet", videoId=v["id"], order="relevance", maxResults=25, textFormat="plainText")
        com = [dict(likes=i["snippet"]["topLevelComment"]["snippet"]["likeCount"], text=i["snippet"]["topLevelComment"]["snippet"]["textDisplay"][:400]) for i in c.get("items", [])]
        out.append(dict(channel=s["name"], id=v["id"], title=v["title"], views=v["views"], desc=d.get("description", ""), comments=com, err=c.get("error")))
json.dump(out, open("inside.json", "w"), indent=1)
print(len(out), "videos;", sum(len(x["comments"]) for x in out), "comments")
