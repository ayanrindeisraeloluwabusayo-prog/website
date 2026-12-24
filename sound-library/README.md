# Sound library

Music the owner sends to use under their videos. The owner chooses which sound goes with which video.

| File | What it is | Used in |
|---|---|---|
| `spooky-sounds.mp3` | Eerie looping melody, ~86 bpm, 89.8 s. Two loud beeps at ~56.5-58 s (skip them), a big low hit at 85.8 s (good for an end card). | Lyrics-memory Version B (`videos/lyrics-memory/public/music_spooky.wav`); the full Rodney Alcala YouTube video (`videos/alcala-vox-test/v8/music.py`: looped on the beat for 7:41, beeps skipped, silent on five punch lines, 13 LU under the voice) |

## How a track gets fitted to a video
1. Find the beat (librosa) and the loud moments (spectrogram).
2. Cut on beats only: keep the start, jump to a later beat where the melody matches best, 40 ms crossfade, so the ending hit lands on the end card.
3. One "drop" (music stops for a beat) on the video's twist line, back in on the next beat.
4. Gentle EQ dip at 2.5 kHz so the voice cuts through; the edit ducks the music whenever the narrator talks.
5. Music sits about 14 dB under the voice; sound effects stay at their normal (quiet) level.
| `slow-spooky.mp3` | Slow, dark, bass-heavy bed, 86.4 s. A deep thump at 50.9 s, a big end hit at 82.5 s. | Doorway-forgetting (`videos/doorway-forgetting/public/music_slow_spooky.wav`): kept 0-46.9 s, jump on the beat to 65.2 s, end hit lands on the last word ("reason"); one-beat silence under "That's the door." |
| `twinkle-spooky.mp3` | Sparse, twinkling music-box style spooky bed, ~123 bpm, 76.7 s. A quiet break at ~60-62 s, a big end hit at 72.7 s. | Call of the void (`videos/call-of-the-void/public/music_twinkle_spooky.wav`): kept 0-23.3 s, jump on the beat to 39.2 s, quiet break lands under "why did I just step back?", end hit lands on the last word ("live"); one-beat silence under "jump". |
| `pon-pon-beat.mp3` | "New Pon Pon Beat" (sent by the owner, 26 Nov 2026). A steady, bass-heavy groove, ~103 bpm, 88.5 s; even energy throughout (dips slightly at ~24-32 s and ~60-84 s), strong hits at 12.1 s and 33.5 s, and a big swell/end hit at ~84.6-85 s (good for an end card). More upbeat and rhythmic than the spooky tracks: suits lighter, everyday or confident topics. | Not used yet |

Also used: `slow-spooky.mp3` in Bystander effect (`videos/bystander-effect/public/music_slow_spooky.wav`): kept 0-24.4 s, jump on the beat to 36.9 s, the track's thump lands on "31 percent did", end hit right after "point at one person"; silence under "And nobody stops".


## Choosing a track (owner's rule)
Pick the track for each video by its feel: match the topic's mood, the message and the pace of the edit to the
track's rhythm and beat. Slow Spooky is not a default; rotate between tracks and only use what truly fits. The owner
names a track only when they want a specific one.
