# Channel study tools (copied 28 Dec 2026 from the chat that studied Simple Paint and the rising true-crime channels)

- `../breakout/scan.py`: the breakout scanner (small channels suddenly getting big views). `python3 -I tools/breakout/scan.py --days 14`
- `study.py`: one channel (and its sister channels) in depth: every upload's title, views, length, date, the most viewed,
  descriptions and top comments. Change the handle and search words at the top for a new channel.
- `scan.py`, `inside.py`: numbers and story patterns for a list of channels.
- Transcripts: `get_transcripts.py` (youtube-transcript-api) got a robot check on 28 Dec 2026. What worked instead, with the
  owner's approval: `yt-dlp --skip-download --write-auto-subs --sub-langs en --sub-format vtt -o "t.%(ext)s" <video url>`
  (captions only, no video download). Fallback: the owner sends 2-3 of the channel's videos and we transcribe them with
  Whisper (`tools/free-voice/hear.py`).
- Thumbnails download fine from i.ytimg.com. All numbers come from YouTube's official Data API with the owner's
  `YOUTUBE_API_KEY` (an environment variable; never printed or saved). Study the format only; never copy their art or titles.
