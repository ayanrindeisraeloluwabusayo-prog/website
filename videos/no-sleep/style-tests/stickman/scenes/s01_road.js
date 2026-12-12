// Style test: the "What if you could never sleep again?" cold open in the MS Paint stick-figure look.
// Same script and voice as the Blender test. One clause = one picture. "you" and Zara are code-drawn figures
// (the hand-drawn sprites need an image service this setup does not have).
import { script } from '../engine.js';

script(`
cast you skin=brown hair=tuft hairc=#1a120c wearc=#2f5d8a
cast zara skin=brown hair=bun hairc=#1a120c wear=dress wearc=#e8a33a
title HOUR 48

> Three a.m.
set night
moon* 82,82
car C s=1.5
text "3:00 AM" 30,82 c=yellow size=60

> Your hands are on the wheel.
set night
car 55 s=1.5
you 44,40 pose=sitchair on=none e=neutral s=.7
label 30,78 text="YOU, DRIVING" c=yellow

> Your little sister is asleep
set night
zara C size=XL e=sleep
zzz* 70,72
text "ZARA, 14" 50,88 c=yellow size=40

> in the passenger seat.
set night
car C s=1.5
you 40,40 pose=sitchair on=none e=neutral s=.7
zara 57,40 pose=sitchair on=none e=sleep s=.62
zzz* 64,64

> You haven't slept in forty-eight hours.
set night
you C size=XL e=worried
@forty text "48 HOURS AWAKE" 50,80 c=red size=60

> And you feel... fine.
set night
you C size=XL e=smile
@fine check* 76,64 s=1.3

> Then the road disappears.
set night
you C size=XL e=sleep
zzz* 72,70

> One second.
set night
number 50,50 text="1" s=2.6

> Two.
set night
number 50,50 text="2" s=2.6

> Three.
set night
number 50,50 text="3" s=2.6

> You were asleep.
set night
you C size=XL e=shock
impact* 76,66 text="HONK!"
sweat* 36,72

> With your eyes open.
set night
you C size=XL e=shock look=r
text "EYES OPEN" 50,84 c=red size=56

> And you had no idea.
set night
car C s=1.5 rot=-8
motion* 30,40
question* 72,70 s=1.4

> So what if you could never sleep again?
title -
set white
text "SO WHAT IF YOU COULD\\nNEVER SLEEP AGAIN?" 50,55 c=red size=80

> Before this is over,
title HOUR 48
set night
you C pose=think e=think
hourglass* 74,58

> you'll find out you were wrong about one thing the whole time.
set night
you C size=XL e=confused
@wrong xmark* 76,64 s=1.3
@wrong text "WRONG ABOUT ONE THING" 50,86 c=red size=44

> And your sister will be the one who proves it.
set night
zara C size=XL e=smug
@proves exclaim* 74,68 s=1.3
text "ZARA" 50,88 c=yellow size=44
`);
