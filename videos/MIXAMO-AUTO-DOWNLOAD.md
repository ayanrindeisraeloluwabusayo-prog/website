# Automatic Mixamo downloads

**Working (13 Dec 2026).** The owner saved the pass as a network secret (Bearer, www.mixamo.com) and it works in
sessions on the "website" environment. Run: `python3 -I tools/mixamo/mixamo_dl.py assets-private/mixamo/anims
tools/mixamo/library-list.txt Aj` (skips files already there; add searches to the list to get more). Then copy the
files a video needs into its `public/models/anims/`.


The owner wants all movements in `videos/MIXAMO-LIBRARY-TODO.md` (Step 3, about 90, male AND female versions where
Mixamo has both) downloaded automatically, instead of by hand.

## Access
- The owner saves their Mixamo login pass (the `access_token` from mixamo.com's browser storage, read with a
  `javascript:prompt('copy this',localStorage.access_token)` bookmark) as a **Network secret** on the "website"
  environment: host `www.mixamo.com`, header `Authorization`, value `Bearer <token>`. Never ask for it in chat.
- Saving it from this (very long) session was refused, so the owner adds it in the environment's settings and a
  **new session** picks it up. The token expires after a while; if requests start failing with 401, ask the owner to
  read a fresh one the same way and update the secret.
- Adobe does not offer this as a public service; it uses the owner's own account the way the website does. The owner
  accepted that.

## How (Mixamo website API, as used by the site itself)
- Every request: header `X-Api-Key: mixamo2` (public constant) plus the Authorization header the proxy adds.
- Character to download with: Aj. `GET https://www.mixamo.com/api/v1/characters/primary` gives the selected
  character's id (the owner keeps Aj selected), or search `GET /api/v1/products?type=Character&query=Aj`.
- Find a movement: `GET https://www.mixamo.com/api/v1/products?page=1&limit=48&type=Motion,MotionPack&query=<words>`
  → results with `id`, `name`, `description` (female variants usually say "Female" in the name).
- Details (needed for the export body): `GET /api/v1/products/<id>?similar=0&character_id=<charId>` → `details.gms_hash`.
- Export: `POST /api/v1/animations/export` with JSON
  `{"character_id": "<charId>", "product_name": "<name>", "type": "Motion",
    "preferences": {"format": "fbx7", "skin": "false", "fps": "30", "reducekf": "0"},
    "gms_hash": [{...details.gms_hash, "params": "<param values joined by commas>", "inplace": true/false}]}`
  (set inplace true for walks/runs; `params` is the comma-joined second value of each `details.gms_hash.params` pair).
- Poll `GET /api/v1/characters/<charId>/monitor` until `status` is `completed`, then download `job_result` (a file URL
  on another host: add that exact host to the environment's allowed hosts when the first download is blocked).
- Save each file as `assets-private/mixamo/anims/<Name>.fbx` (female versions: `<Name>_Female.fbx`) and copy to the
  video project's `public/models/anims/`. Check each with: `grep -a -c AnimationStack` (≥1) and no `Geometry::`.
- Space requests out (one export at a time, a few seconds apart); skip any search that finds nothing and list them.

## Already downloaded by hand (13 Dec 2026)
Idle, Happy_Idle, Sad_Idle, Neutral_Idle, Talking, Talking_Phone_Pacing. Cast: see `assets-private/mixamo/CAST.md`
(19 characters). Aj's 30 s test with Mixamo movements: `videos/what-if-internet` composition `AjHost`
(clips named `mx:<Name>` play the files in `public/models/anims/` directly).
