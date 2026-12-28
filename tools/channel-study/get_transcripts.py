# Read the auto captions (transcripts) of each top channel's 2 most-viewed videos, for studying how they tell stories.
import json, sys
from youtube_transcript_api import YouTubeTranscriptApi
api = YouTubeTranscriptApi()
S = json.load(open("top_summary.json"))
for s in S:
    for v in s["top3"][:2]:
        out = f"transcripts/{s['name'].replace(' ', '_')}_{v['id']}.json"
        try:
            t = api.fetch(v["id"], languages=["en", "en-US", "en-GB"])
            rows = [dict(t=round(x.start, 1), d=round(x.duration, 1), text=x.text) for x in t]
            json.dump(dict(channel=s["name"], title=v["title"], views=v["views"], rows=rows), open(out, "w"), indent=0)
            print("ok", s["name"], v["id"], len(rows), "lines")
        except Exception as e:
            print("fail", s["name"], v["id"], type(e).__name__, str(e)[:150].replace("\n", " "))
