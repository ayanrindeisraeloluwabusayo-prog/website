# Credits: the liking gap (60 s, 23 Dec 2026)

Made with the `recut` skill in the owner's own "Why a song gives you chills" style. Voice E (Kokoro). No music.

## Study
Boothby, Cooney, Sandstrom & Clark (2018), "The Liking Gap in Conversations: Do People Like Us More Than We Think?", Psychological Science 29(11). https://pubmed.ncbi.nlm.nih.gov/30183512/
Press: https://news.yale.edu/2018/09/04/first-meeting-people-you-more-you-think · The chart is an illustration, not to scale (said on screen).

## Clips (Pixabay licence; not in git, download again into `clips/<id>.mp4`)
- 41820: aghyadnajjar, https://pixabay.com/videos/id-41820/
- 286879: seyhmuskino, https://pixabay.com/videos/id-286879/
- 19706: Hans, https://pixabay.com/videos/id-19706/
- 46284: huchideng0769, https://pixabay.com/videos/id-46284/
- 11285: GreenCardShow, https://pixabay.com/videos/id-11285/
- 122389: u_n92ynpt32e, https://pixabay.com/videos/id-122389/
- 209855: conte_public, https://pixabay.com/videos/id-209855/
- 6409: Life-Of-Vids, https://pixabay.com/videos/id-6409/
- 159024: eloguers, https://pixabay.com/videos/id-159024/
- 45283: Engin_Akyurt, https://pixabay.com/videos/id-45283/
- 159029: eloguers, https://pixabay.com/videos/id-159029/
- 43459: Nicolas_Garay, https://pixabay.com/videos/id-43459/
- 73711: Engin_Akyurt, https://pixabay.com/videos/id-73711/
- 43631: GreenCardShow, https://pixabay.com/videos/id-43631/
- 80615: My_movie, https://pixabay.com/videos/id-80615/
- 171044: magicmore, https://pixabay.com/videos/id-171044/
- 160975: Matthias_Groeneveld, https://pixabay.com/videos/id-160975/
- 202743: Matthias_Groeneveld, https://pixabay.com/videos/id-202743/
- 3681: Skylent, https://pixabay.com/videos/id-3681/
- 174008: Amorn_mimi, https://pixabay.com/videos/id-174008/
- 45132: 8682001, https://pixabay.com/videos/id-45132/

## Sounds
Freesound, all CC0: see `sounds/_sounds.txt`.

## Rebuild
`work/make.py` writes `edit.json` and `motion/data.js`; render `motion/scene.html?o=0|15|30|45` with recut `render_motion.py --alpha --duration 15` to `work/ov0-3.mov`; `work/mix.py` mixes sound; then recut `build.py edit.json` and put the thumbnail on the first 2 frames.
