"""Reads the still() / again() calls in the scene files (project order) and the voice lines, and returns the picture
timeline: [{k (engine still number), t start, end}]. Used by make_video.py; run it alone for a summary."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
def timeline():
    proj = json.load(open(os.path.join(HERE, 'project.json')))
    lines = json.load(open(os.path.join(HERE, 'audio', 'lines.json')))
    rx = re.compile(r"""\b(still|again)\('([0-9.+]+)'\s*,\s*(?:/\*tag:(\w+)\*/|'(\w+)')?""")
    items, tags, k = [], {}, 0
    for sc in proj['scenes']:
        src = open(os.path.join(HERE, 'scenes', sc + '.js')).read()
        src = re.sub(r'//[^\n]*', '', src)
        for m in rx.finditer(src):
            kind, spec, tag, ref = m.groups()
            li, _, off = spec.partition('+')
            t = lines[int(li)]['start'] + (float(off) if off else 0) - 0.15
            if kind == 'still':
                if tag: tags[tag] = k
                items.append({'k': k, 't': t, 'spec': spec}); k += 1
            else:
                items.append({'ref': ref, 't': t, 'spec': spec})
    for it in items:
        if 'ref' in it: it['k'] = tags[it['ref']]
    items.sort(key=lambda it: it['t'])
    items[0]['t'] = 0.0
    end = lines[-1]["end"] + 1.6
    for a, b in zip(items, items[1:] + [None]): a['end'] = b['t'] if b else end
    return items, k, end
if __name__ == '__main__':
    items, n, end = timeline()
    print(n, 'drawn stills,', len(items), 'pictures, end', round(end, 1))
    d = [round(i['end'] - i['t'], 1) for i in items]
    print('shortest', min(d), 'longest', max(d), 'mean', round(sum(d) / len(d), 2))
    for i in items:
        if i['end'] - i['t'] > 9 or i['end'] - i['t'] < 0.8: print('  check', i)
