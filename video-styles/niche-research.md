# Long-form YouTube niche research (11 Dec 2026)

Method: `.claude/skills/topic-scout/scripts/niche_scan.py` (YouTube Data API). For 26 niches, two search phrases each
(`scripts/niches_dec2026.json`), the most-viewed videos of the last 180 days that are at least 8 minutes long (top 60 per
niche). Measured: median views, how many of those top videos come from channels under 100k subscribers that still passed
100k views ("breakouts", the best sign a new channel can win), median views per subscriber, likes per 1,000 views.
Caveats: one snapshot; search ranking is not the whole of YouTube; some Hindi-language channels leak into English searches
(mostly in horror, mythology and world history); "what-if" results include kids' animation and AI story channels.

| Niche | Median views | Top-10 median | Small-channel breakouts (of 60) | Views per subscriber | Likes per 1k |
|---|---|---|---|---|---|
| Animated what-if stories | 1.67M | 5.2M | 52 | 50.5 | 6.1 |
| Science explainers | 1.77M | 6.2M | 31 | 18.6 | 7.8 |
| Disasters / survival | 2.39M | 8.1M | 24 | 14.6 | 5.7 |
| Ancient civilisations | 2.01M | 8.3M | 24 | 14.2 | 5.8 |
| Mythology | 0.77M | 1.9M | 37 | 12.5 | 10.0 |
| World history stories | 3.82M | 10.1M | 16 | 6.2 | 5.8 |
| Psychology / human behaviour | 1.77M | 6.3M | 16 | 5.4 | 12.8 |
| Horror stories animated | 2.95M | 7.9M | 25 | 5.2 | 5.9 |
| African history | 0.88M | 3.2M | 19 | 4.5 | 7.7 |
| Biographies / rich people | 1.52M | 5.5M | 22 | 4.4 | 10.7 |
| Military history / war | 2.57M | 9.6M | 15 | 3.7 | 8.3 |
| Football stories | 0.94M | 2.4M | 13 | 3.6 | 8.8 |
| Human body / health | 0.95M | 4.1M | 24 | 3.4 | 9.8 |
| Music industry stories | 0.64M | 2.5M | 23 | 3.1 | 11.1 |
| Space | 1.63M | 5.1M | 18 | 2.1 | 7.7 |
| Nigeria / Africa explained | 0.48M | 2.0M | 18 | 1.8 | 9.3 |
| True crime | 3.42M | 11.1M | 6 | 1.6 | 9.5 |
| Tech / AI explainers | 2.56M | 9.4M | 7 | 1.3 | 9.2 |
| Personal finance / money | 1.55M | 3.3M | 15 | 1.1 | 11.1 |
| Business case studies | 2.40M | 6.6M | 11 | 1.1 | 6.2 |
| Scams and fraud stories | 1.63M | 5.2M | 10 | 0.8 | 8.6 |
| Mysteries / unsolved | 1.35M | 5.5M | 9 | 0.8 | 13.1 |
| Maps / geography | 0.78M | 3.1M | 17 | 0.8 | 9.7 |
| Economics explainers | 1.69M | 5.3M | 4 | 0.7 | 11.4 |
| Geopolitics explainers | 0.89M | 3.7M | 4 | 0.4 | 12.5 |
| Afrobeats / African music | 0.03M | 0.1M | 4 | 0.3 | 15.2 |

Reading it: Vox-style geopolitics and economics have strong viewers (high likes) but the top is owned by big channels (only
4 small-channel breakouts each), the same for true crime and tech. The niches where new channels break out right now are
simple-animation curiosity explainers (science what-ifs, "how long would you last in every era", "every level of ..."),
deep history and ancient civilisations, mythology and psychology. Afrobeats on its own is a small search pool: use it as an
angle inside bigger niches (music industry stories, history), not as the whole channel.

Small-channel examples (views / subscribers): "How Long You'd Last in Every Prehistoric Era" (Fossil, 14.0M / 64k);
"What If You Wore 1,000-Pound Weights for 10 Years?" (Miko, 7.1M / 52k); "Why Did Humans Start Wearing Clothes?"
(Relic Explains, 6.2M / 22k); "EVERY LEVEL OF DREAMING" (Decoded Minds, 4.7M / 59k); "What K-pop Is Really Selling"
(Papiens, 2.5M / 45k); "The Odyssey Explained in 13 minutes" (Unknown Frequencies, 1.9M / 99k).

Money: YouTube publishes no RPM by niche. The one study with a named sample (AIR Media-Tech, 300 channels, via outlierkit)
puts education and science at a median of about $10 per 1,000 views; guides put history/documentary at roughly $5-14.
Earnings depend most on where viewers live: aim the videos at a worldwide English audience.

Rule to respect: YouTube's "inauthentic content" policy (renamed 15 Jul 2025) removes money from channels whose videos are
mass-produced or template-like with little variation. AI tools and voices are allowed, but every video needs real research,
its own visuals and its own structure.
