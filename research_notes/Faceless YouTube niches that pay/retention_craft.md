# Retention craft for faceless long-form YouTube (8-30 min), and where AI fits (as of 22 Dec 2026)

Research note: web search worked, but full-page fetching was blocked for most sites in this session (techrepublic.com and searchenginejournal.com could not be reached). Findings below come from search-result summaries of the cited pages; where a page could not be opened to check wording, that is said. Vendor blogs (vidIQ, 1of10, AIR, OutlierKit, OverseerOS, Focus Digital) sell creator tools, so their numbers are flagged as such.

## 1. What view duration / retention and CTR do long-form videos need to be pushed?

### Takeaway
YouTube publishes no pass mark. It says it ranks on clicks, watch time and, more and more, viewer *satisfaction* (surveys, likes/dislikes, returning). Rough benchmarks from tool vendors: impressions CTR of about 2-10% is normal (4-6% average organic; new tiny channels often see 8-20%), and about 30% average percentage viewed is a realistic bar for long videos, with 35-50% strong for 10+ minutes. The best benchmark is your own channel's average and YouTube Studio's "videos of similar length" comparison.

### Cited Findings
- Todd Beaupré (YouTube's head of growth & discovery) frames recommendations around satisfaction: YouTube wants to understand "how do they feel about the time they're spending", and names "likes, dislikes, these survey responses" as signals; CTR and watch time still matter, but satisfaction from surveys and other feedback is also counted — [Search Engine Journal, "How YouTube's recommendation system works in 2025"](https://www.searchenginejournal.com/how-youtubes-recommendation-system-works-in-2025/538379/) (via search summary; page could not be opened here)
- Secondary claim that YouTube weights watch time by satisfaction signals (surveys, returns, session continuation) "not just raw minutes" — [SocialPilot](https://www.socialpilot.co/de/youtube-marketing/youtube-algorithm) / [Hootsuite](https://blog.hootsuite.com/youtube-algorithm/) (secondhand; not confirmed in a YouTube source). Claims like "negative survey answers cut promotion 15-25%" — [Hashmeta](https://hashmeta.com/insights/youtube-algorithm-changes-2025) — have no primary source; do not rely on them.
- Since 17 March 2026 YouTube has been testing a mobile pop-up asking viewers to rate on a five-point scale whether a video "feels like AI slop"; YouTube has not said how the answers are used — [Digital Trends](https://www.digitaltrends.com/movies/youtube-is-now-asking-viewers-if-videos-feel-like-ai-slop/); [Dexerto](https://www.dexerto.com/youtube/youtube-is-asking-users-if-videos-feel-like-ai-slop-to-flag-low-quality-content-3337295/); [gHacks, 23 Mar 2026](https://www.ghacks.net/2026/03/23/youtube-is-testing-pop-up-surveys-asking-users-to-rate-videos-as-ai-slop/)
- CTR: "half of channels have a CTR in the 2-10% range" (attributed to YouTube Help) — [Databox](https://databox.com/improve-youtube-ctr); [Satura](https://saturaai.com/blog/what-is-a-good-click-through-rate-on-youtube)
- Average organic CTR 4-6%; channels under 1,000 subscribers routinely see 8-20%, channels over 1M see 1.5-4% (CTR falls as impressions widen to colder audiences) — [Focus Digital 2026 benchmarks](https://focus-digital.co/average-youtube-ctr-organic-paid-benchmarks-2026/) (vendor)
- "Good" CTR 4-6%, above 6% excellent — [Stripo niche benchmarks](https://research.stripo.email/youtube-benchmarks). Paid ad CTR (~0.5-1.5%) is a different metric and not comparable — [WebFX](https://www.webfx.com/blog/marketing/youtube-ad-benchmarks/)
- Retention: vidIQ says ~30% average percentage viewed is a realistic target, that "50%" figures are inflated, third-party studies put the platform average in the low-to-mid 20s, and its own long-form channel averages 30.3% viewed over 16.5M views — [vidIQ, audience retention](https://vidiq.com/blog/post/increase-audience-retention-youtube/) (vendor)
- 35-50% retention called strong for 10+ minute videos — [Uppbeat](https://uppbeat.io/blog/youtube-growth/youtube-analytics/youtube-audience-retention)
- 39% of viewers finish a 10-20 minute video (completion, not average % viewed) — [MarketingProfs](https://www.marketingprofs.com/chirp/2023/49989/how-to-create-content-that-goes-viral) (2023)
- YouTube Studio's retention report includes "key moments" (intro, top moments, spikes, dips) and compares a video to others of similar length — [YouTube Help: Measure key moments for audience retention](https://support.google.com/youtube/answer/9314415)
- MrBeast's leaked guide (Sept 2024, possibly written 2022): 60M clicks then losing 21M viewers in the first minute was described as a reasonably *good* result — the first minute is the biggest drop everywhere — [Tubefilter](https://www.tubefilter.com/2024/09/17/mrbeast-internal-production-guide-leaked-key-points/); [original PDF](https://gwern.net/doc/economics/advertising/2024-mrbeast-howtosucceedinmrbeastproduction.pdf)

### Inferences
- For an 8-30 minute faceless story video, aim for: 30-second retention above ~70% (losing a third of viewers in minute one is normal even at the top), ~35%+ average viewed, and CTR in the 4-8% band once impressions grow. A higher % on a shorter video can still lose to a lower % on a longer one in total watch time.
- Because satisfaction surveys (and now an "AI slop" survey) feed the system, a video that holds people by tricks but leaves them feeling cheated or that it was cheap AI can be held back even with decent watch time. "Would they say it was worth their time?" is the real target.

### Gaps
- No official YouTube number for "good" AVD or CTR exists; YouTube's Creator Insider statements could not be fetched.
- How much weight the "feels like AI slop" survey carries is unknown (YouTube has not said).

## 2. How do top storytelling channels hook and keep viewers (first 30-60 s, open loops, re-hooks, chapters, stakes)?

### Takeaway
The consistent advice: cold-open straight into the story (no logo/intro), prove the title's promise inside the first ~10-30 seconds, state the stakes and what's coming, then keep 2-3 unanswered questions open and pay them off in turn, re-raising the stakes every minute or two. MrBeast's guide adds: the first minute must match the thumbnail exactly. Paddy Galloway warns that retention comes from story, not fast cuts.

### Cited Findings
- MrBeast guide: the first minute should show that "the thumbnail meets the expectations"; the main content starts at the one-minute mark; minutes 1-3, 3-6 and 6-end each have separate jobs — [Tubefilter summary](https://www.tubefilter.com/2024/09/17/mrbeast-internal-production-guide-leaked-key-points/); [PDF](https://gwern.net/doc/economics/advertising/2024-mrbeast-howtosucceedinmrbeastproduction.pdf); [Simon Willison notes](https://simonwillison.net/2024/Sep/15/how-to-succeed-in-mrbeast-production/) (2024; aimed at challenge videos, not documentaries)
- Three-part 30-second hook: first 10 s prove the title is true with one real example; next 10 s why it matters to the viewer; last 10 s one line on what the video covers — [1of10, hooking viewers in the first 30 seconds](https://1of10.com/blog/how-to-hook-viewers-in-the-first-30-seconds-of-a-youtube-video) (vendor)
- Put a 15-30 s cold open before any intro music, channel branding or preamble — [vidIQ, YouTube intros](https://vidiq.com/blog/post/youtube-intros/)
- Plant 2-3 open loops (unanswered questions) per video, closing each before opening the next or stacking them on purpose — [OutlierKit, hooks and retention](https://outlierkit.com/resources/youtube-hooks-and-retention/) / [1of10 storytelling techniques](https://1of10.com/blog/storytelling-techniques-top-youtubers-use-to-keep-viewers-hooked) (vendors)
- Re-hooks / pattern interrupts every 60-90 s is a common rule of thumb, but the timing "isn't a law"; long-form documentary audiences tolerate atmosphere and side stories ("someone watching a 40-minute documentary might enjoy scenic descriptions or side stories") — [OverseerOS, addictive storytelling](https://www.overseeros.com/blog/addictive-storytelling-youtube) (vendor)
- Save a strong payoff for the end rather than front-loading everything — [Toptal creator guide](https://www.toptal.com/creator/post/how-to-write-a-youtube-script)
- Paddy Galloway (consultant to MrBeast, Ryan Trahan etc.): retention metrics matter but shouldn't overshadow narrative quality; don't overreact to small dips; expects more depth rather than strictly fast pacing; "retention is not just about fast cuts and flashy edits, but about telling a compelling story" — [Recapio summary of Jon Youshaei interview](https://recapio.com/digest/meet-mrbeast-s-secret-youtube-consultant-paddy-galloway-interview-by-jon-youshaei); [Creator Science podcast](https://podcast.creatorscience.com/paddy-galloway-2/); [Taylor Gunn, "Retention editing isn't what you think"](https://thetaylorgunn.substack.com/p/retention-editing-isnt-what-you-think) (secondhand summaries)
- Script pacing is called the most common cause of poor retention on faceless channels; for long documentaries the drivers are pacing, visual variety and information density — [FluxNote, faceless retention 2026](https://fluxnote.io/guides/faceless-channel-retention-strategies-2026); [FluxNote, documentary style 2026](https://fluxnote.io/guides/faceless-documentary-style-videos-2026) (low-confidence vendor guides)

### Inferences
- A practical story template for 10-20 minutes: (0-20 s) drop into the most dramatic real moment + the question the video answers; (20-60 s) stakes, why the viewer should care, a promise of a twist later; then chapters of ~2-4 minutes, each ending on a fresh question or reveal ("but that wasn't the strangest part"); final reveal/payoff in the last minute, then end quickly (long outros bleed retention).
- The owner's complaint ("videos I wouldn't watch for 8-60 minutes") is mostly a script problem: no early proof of the title, no open question carrying viewers forward, and padding. Fixing the script beats adding more cuts.

### Gaps
- No primary retention data from named true crime/history/mystery channels (e.g. per-channel retention graphs) was found; advice is creator rules of thumb.
- Galloway quotes are from AI/podcast summaries, not transcripts.

## 3. Title and thumbnail patterns (2025-2026) and packaging-first/outlier research

### Takeaway
"Packaging" (idea + title + thumbnail) is treated as the biggest lever: Galloway says packaging is the difference between 1M and 28M views. The 2026 vidIQ study of 500 breakout long-form thumbnails found faces in 69% (80% of the top 50), short text (three words or fewer), and that exaggerated shock faces are rare (~5%). Outlier research (finding videos that did far better than their channel's normal) via 1of10, vidIQ, ViewStats or OutlierKit is the standard way faceless creators pick topics and packaging.

### Cited Findings
- Galloway: "the difference between a million views and 28 million views is how you package it" — [Colin and Samir, "The new rules of YouTube"](https://www.colinandsamir.com/resources/the-new-rules-of-youtube-from-paddy-galloway); [edited transcript](https://thetranscriptdesk.substack.com/p/the-new-rules-of-youtube-2025-edited) (2025)
- vidIQ study (500 breakout thumbnails, 30 niches, long-form 2+ min, channels 10K+ subs, 50K+ views, published month ending 30 June 2026, hand-coded): human face in 69% of all, 75% of top 100, 80% of top 50; overlay text 72%; high contrast 56% and flat across tiers (baseline, not a differentiator); exaggerated expression only ~5% (6% of top 50); most use three words or fewer (140 had no text, 120 had 1-3 words). Observational; topic, title, channel and timing also drive results — [vidIQ Research, July 2026](https://vidiq.com/research/youtube-thumbnail-study/)
- Counterpoint: Eden's analysis of 507,478 videos found faces in 84.2% of breakout thumbnails *and* 82.2% of underperformers — faces are common regardless of performance — [Eden](https://eden.so/blog/what-makes-a-good-youtube-thumbnail/)
- vidIQ also published a title-formulas study (July 2026) — [vidIQ Research](https://vidiq.com/research/youtube-title-formulas-study/) (contents not retrieved)
- 1of10 argues faceless channels have a structural disadvantage on thumbnails vs face-on-camera channels — [1of10 thumbnail trends 2026](https://1of10.com/blog/youtube-thumbnail-trends-2026/) (vendor)
- 1of10 = outlier discovery + AI title/thumbnail generation + niche exploration; free tier, Basic $19/mo or $180/yr; reviewer rates it 3.9/5, strong for faceless/automation niche research, weak for keyword/SEO — [1of10 about](https://1of10.com/about); [OutlierKit review](https://outlierkit.com/resources/1of10-review/)

### Inferences
- Faceless channels can still put a *face* in the thumbnail: the subject of the story (an archival photo, an illustrated or animated character's face, a suspect's mugshot-style portrait). The owner's own animated characters with readable faces/expressions are an asset here.
- Outlier method in plain steps: in 1of10/vidIQ, filter a niche for videos with 3-10x the channel's average views from small channels in the last 6-12 months; note the *idea* and packaging pattern; make your own better-researched version with your own title wording.

### Gaps
- No specific 2025-2026 title-pattern data for true crime/history niches was retrieved (vidIQ title study contents not accessible). ViewStats-specific material not found.

## 4. Broad appeal vs narrow audience: which story niches pull mixed or female audiences?

### Takeaway
True crime skews clearly female (roughly 60-70% women across YouTube and podcast data). Sports and much "man" content skews heavily male. Mixed-audience topics found in the data are comedy, entertainment, music and mainstream stories. A channel that only appeals to men is choosing half the market; adding human, emotional, relationship and justice angles widens appeal.

### Cited Findings
- YouTube's own trends article: over 60% of true crime community views come from female viewers (data: global YouTube views Jan-Jul 2020) — [YouTube Culture & Trends](https://www.youtube.com/trends/articles/true-crime-female-viewers/) (2020 data)
- Pew (2023): among US podcast listeners, 44% of women vs 23% of men regularly listen to true crime — [Pew Research](https://www.pewresearch.org/short-reads/2023/06/20/true-crime-podcasts-are-popular-in-the-us-particularly-among-women-and-those-with-less-formal-education/)
- Edison Podcast Metrics: almost two in three Crime Junkie listeners are women; in Q3 2025 only 3 of the top 25 shows for young men were true crime vs 7 for young women — [Rephonic, podcast audience gender skew](https://rephonic.com/blog/podcast-audience-gender-skew/amp/)
- YouGov GB: 65% of people who most often listen to/watch true crime podcasts are women — [YouGov](https://yougov.com/en-gb/articles/55022-who-are-great-britains-true-crime-podcast-listeners)
- YouGov US: true crime is liked by 35% of women vs 27% of men; men are 5x more likely to most often consume sports podcasts (30% vs 6%) — [YouGov US genres by gender](https://yougov.com/en-us/articles/54981-which-podcast-genres-are-most-popular-among-men-and-women-in-the-united-states)
- Youngest audiences' top genres: comedy and music, then entertainment, true crime, sports — [Tools for Podcasting summary of Edison data](https://pressbooks.pub/toolsforpodcasting/chapter/chapter-1-2/)
- Little Dot (Feb 2026) advises creators to "program for superfans, casual fans, and future fans simultaneously" — [Tubefilter](https://tubefilter.com/2026/02/12/little-dot-youtube-video-length-whitepaper-viewer-habits-2026)

### Inferences
- For a Nigerian/African creator: true crime/scam/"real story" content, celebrity and music-industry stories, and "what if"/entertainment stories about artists are all likely more gender-balanced than hustle/money/"man talk" topics. Telling stories through the people involved (victims, families, relationships, betrayal, justice) is what pulls women in; framing everything as tips for men pushes them out.
- Test by checking YouTube Studio's Audience tab (gender/age) per video, and favour topics where the split moves toward 50/50.

### Gaps
- No 2025-2026 YouTube-specific gender split by niche (history, mystery, documentary, animated stories) was found; podcast data is the closest proxy.

## 5. Visual approaches for faceless channels and how audiences react to obvious AI visuals; how successful channels use AI without "slop"

### Takeaway
AI is allowed and widely used (script help, voice, images, image-to-video), but YouTube's July 2025 and July 2026 rules remove monetization from channels that are mass-produced, template-based or off-putting, and from AI personas discussing health/finance/legal topics. Viewers are souring on obvious AI: enthusiasm for AI creator content fell from 60% (2023) to 26% (2025), and YouTube now asks viewers whether a video "feels like AI slop". Real footage, archival material, maps, motion graphics and distinctive animation with a human-written, fact-checked script are the safer, better-retaining mix; AI should be one tool inside a clear creative direction.

### Cited Findings
- 15 July 2025: YouTube renamed "repetitious content" to "inauthentic content", targeting mass-produced/repetitive videos (examples: narrated stories with only superficial differences; slideshows with the same narration). Using AI does not by itself block monetization; YouTube said it's not a crackdown on faceless channels — [Gulf News](https://gulfnews.com/technology/youtube-updates-monetisation-policies-ai-and-repetitive-content-ban-begins-july-15-1.500192660); [Social Media Today](https://www.socialmediatoday.com/news/youtube-clarifies-monetization-update-inauthentic-repeated-content/752892/); [Digiday](https://digiday.com/media/youtubes-ai-slop-crackdown-has-creators-concerned-marketers-cheering)
- 20 July 2026: YouTube split inauthentic content into three non-monetizable categories: (1) generic, repetitive or template-based; (2) unsatisfying, off-putting or distressing; (3) AI personas used to discuss sensitive topics (finance, legal, health/medical). Channels with "too much" of any type lose YPP, whether or not AI was used; AI is not banned outright — [TechCrunch, 20 Jul 2026](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/); [Moneywise](https://moneywise.com/news/top-stories/youtube-ai-slop-inauthentic-content-monetization-rules). Several blogs give 16 July 2026 as the effective date; not confirmed on YouTube's own page.
- Human faceless creators report being caught up in the slop purge (June 2026) — [The Next Web](https://thenextweb.com/news/youtube-ai-slop-crackdown-faceless-creators-collateral-damage)
- Consumer enthusiasm for AI-generated creator content fell from 60% in 2023 to 26% in 2025 — [eMarketer](https://www.emarketer.com/content/exclusive--ai-slop-threat-creator-economy)
- Animoto (Sept 2025): 82.6% of consumers say they've watched videos they think were AI-generated; over a third of those say it lowers their trust in the brand — [Wccftech summary](https://wccftech.com/consumers-sour-on-ai-generated-slop-just-as-marketers-go-all-in-on-ai-content/)
- Kapwing: 21% of the first 500 videos recommended to a new account were AI slop, a further 33% "brainrot"; YouTube CEO Neal Mohan named fighting this a 2026 priority — [Digital Trends](https://www.digitaltrends.com/movies/youtube-is-now-asking-viewers-if-videos-feel-like-ai-slop/); [dig.watch](https://dig.watch/updates/youtube-enlists-users-to-rate-videos-as-ai-slop-in-content-quality-push)
- Story Radius survey (512 US adults): broad rejection of AI-generated acting, writing and emotional storytelling, but openness to AI for production planning and effects — [Digiday graphic](https://digiday.com/marketing/in-graphic-detail-the-growing-rift-between-ai-efficiency-and-audience-trust) (date of survey not shown)
- Typical 2026 faceless AI stack reported: Claude for script and prompts, ElevenLabs for voice, Nano Banana (Gemini) for images, Kling for image-to-video, CapCut for edit — [Blueprint AI Substack](https://theblueprintai.substack.com/p/start-a-faceless-youtube-channel) (tutorial seller; unverified)
- Costs reported: one court-case video cost $250 and earned $20,000+ from 5M views; "Chloe VS History" says £300-£800 per video, mostly from regenerating AI clips until they look right — [same Substack](https://theblueprintai.substack.com/p/start-a-faceless-youtube-channel); a critical review of "$10k/month" claims notes the tool stack costs tens to low hundreds of dollars/month before any income — [Income Reality Check](https://income-reality-check.pages.dev/a/how-to-build-a-faceless-channel-youtube-wont-demonetize-clau/) (anecdotes)
- Fern (faceless documentary channel) has 5M+ subscribers; vidIQ estimates ~$33,000/month ad revenue (estimate) — [OverseerOS, AI tools for documentary channels](https://www.overseeros.com/blog/best-ai-tools-documentary-youtube-channels)
- An experimenter's honest account of trying a faceless AI channel — [Why Try AI](https://www.whytryai.com/p/faceless-ai-youtube-channel)

### Inferences
- "Not slop" in practice = an original, fact-checked script with a point of view; a consistent, recognisable visual identity (the owner's own characters, maps, motion graphics, real photos/footage) rather than random AI stills; varied pacing; and no copy-paste template across videos. AI is best used for research help, drafting/tightening, voice, cleanup, and filling specific shots, not for generating whole videos unattended.
- Time cost, roughly ordered: stock/archival + motion graphics (fastest), AI images + image-to-video (fast but needs many regenerations, can read as slop), maps/collage motion graphics (medium), 2D/3D character animation (slowest, but most distinctive and hardest to copy). The owner already has code-built animation, map and explainer pipelines; these are differentiators.

### Gaps
- No controlled study comparing retention of stock vs AI-image vs animated faceless videos was found.
- Precise time-per-minute costs for each visual approach were not found from reliable sources.

## 6. AI voice vs human voice: retention evidence and making AI narration sound good

### Takeaway
No study measures YouTube retention for AI vs human narration. In blind tests (2026), many listeners can't tell good AI voices from humans and rate them similarly; trust drops once they know it's AI, and TikTok ad data showed lower engagement with AI voices. Practical consensus: use a high-quality, consistent voice, voice line by line with natural pacing, and keep a recognisable "narrator personality".

### Cited Findings
- Edison Research at SSRS (May 2026, 1,005 fiction audiobook fans, commissioned by AI audio firm Spoken): 61% thought an AI narrator was human — [Digital Trends](https://www.digitaltrends.com/computing/can-ai-audiobooks-narrate-better-than-humans-this-study-says-many-listeners-think-so/) (sponsor interest)
- Blind study of 1,326 weekly radio listeners: human and synthetic voices scored nearly the same on trust, energy and likability; reactions changed once listeners learned the source, with negative comments about trust, not sound — [Radio Ink, 7 Jul 2026](https://radioink.com/2026/07/07/radio-listeners-cant-detect-ai-voice-but-dont-trust-it-either/)
- Azerion/Differentology (3,000 UK respondents): AI-voiced ads matched human voiceovers on effectiveness and brand uplift — [Stratcom Academy, Mar 2026](https://stratcom.academy/2026/03/06/consumers-notice-ai-generated-voices-but-still-trust-humans-more/)
- Journal of Business Research (TikTok ad data): ads with AI voices consistently got lower engagement than human voices — [Stratcom Academy](https://stratcom.academy/2026/03/06/consumers-notice-ai-generated-voices-but-still-trust-humans-more/) (methodology not seen)
- Audacy survey (2024): 55% trust a human voice vs 23% AI — repeated by vendor blogs — [The Voice Finder](https://thevoicefinder.com/human-vs-ai-voice-over-real-talent/) (vendor of human voice talent)
- One creator's ElevenLabs settings: stability ~70%, clarity ~80%, and keeping one voice for brand consistency — [Blueprint AI Substack](https://theblueprintai.substack.com/p/start-a-faceless-youtube-channel) (anecdote)
- YouTube's July 2026 rules specifically target AI personas on sensitive topics (finance, legal, health) — [TechCrunch](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/)

### Inferences
- An AI narrator is acceptable for storytelling/entertainment, but the voice must sound like a performer: expressive, varied pace, pauses before reveals. The owner's "Voice E" (sentence-by-sentence, short even gaps) fits this; adding deliberate pauses and emphasis at reveals is the next step. Avoid AI narration presenting itself as a human expert on money/health/legal topics.
- Since trust drops once viewers learn a voice is AI, the content (research, story, visuals) has to carry the value; don't lean on the voice to create authority.

### Gaps
- No YouTube-specific A/B retention data for AI vs human narration found.

## 7. Upload frequency and video length for new faceless long-form channels

### Takeaway
More uploads correlate with faster growth in vidIQ's 10M-channel data, but recommendation is per video by satisfaction, so quality per video comes first; a sustainable rhythm (e.g. one strong long video a week or every two weeks) beats rushed volume. Length should be what the story earns. Little Dot found the length of top videos fell from ~35 to ~28 minutes after a January 2025 algorithm update, while very long (2h+) videos earn disproportionately; YouTube on TV (lean-back viewing) keeps growing, which favours long, bingeable stories.

### Cited Findings
- vidIQ (July 2026, 10M+ channels): median monthly subscriber growth rises from 0.00% (fewer than 1 upload/month) to 0.63% (8-11 uploads/month); correlation, not cause — [vidIQ upload frequency study](https://vidiq.com/research/youtube-upload-frequency-study/) (vendor)
- vidIQ first-10-videos study warns its best figures describe channels that kept going, not a benchmark every new channel should expect — [vidIQ first 10 videos](https://vidiq.com/research/youtube-first-10-videos-study/)
- AIR case: a channel halved uploads, kept total watch time and grew views per video 77% and revenue — [AIR Media-Tech](https://air.io/en/creators-spotlight/half-the-uploads-77-more-views-per-video-entertainment-channel-case); AIR's 18,000-channel study: optimal length varies by niche, sometimes by several minutes; recommendations distribute by satisfaction signals (watch time, CTR, engagement) — [AIR study](https://air.io/en/audience-growth/does-posting-more-on-youtube-help-we-studied-18000-channels-to-find-out) (vendor)
- "There's no perfect video length, only the length your content earns" — [Metricool](https://metricool.com/how-to-grow-on-youtube/)
- Little Dot Studios whitepaper (Feb 2026; 800+ managed channels, 930M subscribers, 11.2B monthly views): average length of most popular videos fell 21% (~35 to ~28 min) from Dec 2024 to May 2025, tied to a "significant update" to the algorithm in Jan 2025; videos over 120 minutes often earned more views and higher RPM, a 120-min video averaging 100x the revenue of a 20-min video; long-form channels got more watch time/revenue from Premium subscribers — [Tubefilter](https://tubefilter.com/2026/02/12/little-dot-youtube-video-length-whitepaper-viewer-habits-2026); [Quasa summary](https://quasa.io/media/insights-from-little-dot-studios-2026-youtube-viewing-whitepaper-evolving-trends-in-content-and-consumption) (Quasa gives "1.2B views" as the dataset; figures conflict)
- Nielsen: YouTube's share of all US TV viewing rose to 11.6% (Feb 2025), 12.4% (Apr 2025), 13.4% (Jul 2025), leading all media companies; TV-screen YouTube viewing up 53% vs Feb 2023 — [Nielsen Feb 2025](https://www.nielsen.com/news-center/2025/youtube-achieves-best-monthly-performance-to-date-and-pulls-ahead-in-nielsens-february-media-distributor-gauge/); [Nielsen Apr 2025](https://www.nielsen.com/news-center/2025/youtube-maintains-largest-share-of-tv-viewing-among-media-companies-for-third-consecutive-month/); [TechCrunch](https://techcrunch.com/2025/05/27/youtube-tops-disney-and-netflix-in-tv-viewing-nielsen-finds)
- YouTube's CEO said users watch on TVs more than any other device, including phones (company claim) — [eMarketer](https://www.emarketer.com/content/youtube-reigns-supreme-crowded-streaming-wars)

### Inferences
- For a new faceless story channel: start with 10-20 minute videos (long enough for a full story arc and decent watch time, short enough to keep pacing tight), one per week if quality holds, and let outlier topics that clearly deserve more run 25-40 minutes. Batch scripts ahead.
- TV viewing means 16:9, readable text, strong audio, and chapters; vertical-first habits (tiny captions, phone framing) should be adapted.

### Gaps
- No YouTube Creator Insider statement on upload frequency or length was retrieved (pages could not be fetched).
- No niche-specific (true crime/history/animated story) length data for new channels found.
