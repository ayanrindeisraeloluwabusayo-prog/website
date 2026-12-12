"""Post for the Blender test: frames -> 1080p video with the fade to black, the black count with big numbers,
the white flash on the horn, captions, the "3:00 AM" / "48 HOURS AWAKE" labels and the title, then the sound.
python3 make_post.py  (needs out/frames/0001..0856.png and out/mix_norm.wav)"""
import json, subprocess, os

FPS = 30
W = json.load(open('words.json'))
BLACK, WAKE, TITLE, TITLE_END, END = 10.5, 13.7, 17.65, 19.7, 28.5


def ts(s):
    s = max(0.0, s); h = int(s // 3600); m = int(s % 3600 // 60); return f'{h}:{m:02d}:{s % 60:05.2f}'


head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter ExtraBold,66,&H00FFFFFF,&H00FFFFFF,&H00141414,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,60,60,96,1
Style: Label,Inter ExtraBold,44,&H00F2E7C4,&H00FFFFFF,&H00141414,&H64000000,0,0,0,0,100,100,3,0,1,4,0,7,90,90,80,1
Style: Digit,Inter ExtraBold,420,&H00D8E4E9,&H00FFFFFF,&H00303030,&H00000000,0,0,0,0,100,100,0,0,1,6,0,5,0,0,0,1
Style: Title,Inter ExtraBold,96,&H00FFFFFF,&H00FFFFFF,&H00141414,&H96000000,0,0,0,0,100,100,2,0,1,6,3,5,120,120,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
# captions: groups of up to 3 words, a new group at each sentence end; none in the black count or under the title
groups, cur = [], []
for w in W:
    cur.append(w)
    if len(cur) == 3 or w['w'].endswith(('.', '?', ',')):
        groups.append(cur); cur = []
if cur: groups.append(cur)
for i, g in enumerate(groups):
    a, b = g[0]['s'], g[-1]['e'] + 0.12
    if i + 1 < len(groups): b = min(b + 0.25, groups[i + 1][0]['s'])
    if BLACK - 0.1 <= a < WAKE or TITLE - 0.1 <= a < TITLE_END: continue
    txt = ' '.join(x['w'] for x in g)
    ev.append(f'Dialogue: 1,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fad(60,60)}}{txt}')
# labels
ev.append(f'Dialogue: 2,{ts(0.25)},{ts(1.35)},Label,,0,0,0,,{{\\fad(150,100)}}3:00 AM')
ev.append(f'Dialogue: 2,{ts(6.35)},{ts(7.30)},Label,,0,0,0,,{{\\fad(120,120)}}48 HOURS AWAKE')
# the count
one = next(x for x in W if x['w'].lower().startswith('one'))['s']
two = next(x for x in W if x['w'].lower().startswith('two'))['s']
three = next(x for x in W if x['w'].lower().startswith('three') and x['s'] > 5)['s']
for d, a, b in (('1', one, two - 0.05), ('2', two, three - 0.05), ('3', three, WAKE - 0.02)):
    ev.append(f'Dialogue: 3,{ts(a)},{ts(b)},Digit,,0,0,0,,{{\\fad(80,0)\\t(0,250,\\fscx104\\fscy104)\\blur1}}{d}')
# title
ev.append(f'Dialogue: 3,{ts(TITLE + 0.05)},{ts(TITLE_END)},Title,,0,0,0,,{{\\fad(250,250)\\t(0,1900,\\fscx106\\fscy106)}}SO WHAT IF YOU COULD\\NNEVER SLEEP AGAIN?')
open('out/overlay.ass', 'w').write(head + '\n'.join(ev) + '\n')

fb, fw = int(BLACK * FPS) + 1, int(WAKE * FPS) + 1          # first black frame (317), first wake frame (412)
nblack = fw - fb
fade_st = 9.6
cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
       '-framerate', '30', '-start_number', '1', '-i', 'out/frames/%04d.png',
       '-framerate', '30', '-start_number', str(fw), '-i', 'out/frames/%04d.png',
       '-f', 'lavfi', '-i', f'color=black:s=960x540:r=30:d={nblack / FPS:.4f}',
       '-i', 'out/mix_norm.wav',
       '-filter_complex',
       f'[0:v]trim=start_frame=0:end_frame={fb - 1},setpts=PTS-STARTPTS,setsar=1,fade=t=out:st={fade_st}:d={BLACK - fade_st - 0.05:.2f}[a];'
       f'[1:v]trim=start_frame=0:end_frame={857 - fw},setpts=PTS-STARTPTS,setsar=1,fade=t=in:st=0:d=0.45:color=white[c];'
       f'[2:v]setsar=1[b];[a][b][c]concat=n=3:v=1:a=0,format=yuv420p,'
       f'scale=1920:1080:flags=lanczos,unsharp=5:5:0.6,ass=out/overlay.ass,fade=t=out:st={END - 0.6}:d=0.6[v]',
       '-map', '[v]', '-map', '3:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'out/final.mp4']
print(' '.join(cmd[-30:-20]))
subprocess.run(cmd, check=True)
print('wrote out/final.mp4')
