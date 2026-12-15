"""Sound cues for the mix: a whoosh as each new fact whips in, a pop on the end card.  ->  audio/cues.json"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(HERE, 'audio', 'lines.json')))
first = {}
for ln in L: first.setdefault(ln['sec'], ln['start'])
cues = [{'t': round(first[s] - .14, 2), 'sfx': 'whoosh', 'gain': -11} for s in first if s not in (0, 99)]
cues.append({'t': round(first[99] - .05, 2), 'sfx': 'pop', 'gain': -8})
json.dump(cues, open(os.path.join(HERE, 'audio', 'cues.json'), 'w'), indent=1)
print(len(cues), 'cues')
