"""Download Mixamo movements automatically with the owner's own Mixamo login (saved as a network secret for
www.mixamo.com; the proxy adds it, this script never sees it). Files are animation-only FBX (no skin, 30 fps) for Aj,
and work on every character in the cast (same skeleton).

usage: python3 -I mixamo_dl.py <out_dir> <list.txt> [character name, default Aj]
list.txt: one search per line ("texting", "sitting idle" ...). For each search it saves the best match plus the first
Female and Male variant Mixamo has (from the description), named after Mixamo's own name (+ _Female when female).
Re-running skips files that already exist. A log goes to <out_dir>/_download_log.txt
"""
import json, os, re, ssl, sys, time, urllib.parse, urllib.request

OUT, LST = sys.argv[1], sys.argv[2]
CHAR = sys.argv[3] if len(sys.argv) > 3 else "Aj"
API = "https://www.mixamo.com/api/v1"
CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else None
H = {"X-Api-Key": "mixamo2", "Accept": "application/json", "Content-Type": "application/json"}
os.makedirs(OUT, exist_ok=True)
log = open(os.path.join(OUT, "_download_log.txt"), "a")
def say(*a):
    s = " ".join(str(x) for x in a); print(s, flush=True); log.write(s + "\n"); log.flush()

def req(method, url, body=None, raw=False):
    for attempt in range(5):
        try:
            r = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, headers=H if not raw else {}, method=method)
            with urllib.request.urlopen(r, context=CTX, timeout=120) as resp:
                data = resp.read()
                return data if raw else json.loads(data or b"{}")
        except urllib.error.HTTPError as e:
            if e.code in (401, 403): raise SystemExit(f"Mixamo refused the login pass ({e.code}): it may have expired.")
            if e.code == 429 or e.code >= 500: time.sleep(5 * (attempt + 1)); continue
            raise
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5 * (attempt + 1))
    raise RuntimeError("network failed: " + url)

def char_id(name):
    for r in req("GET", f"{API}/products?page=1&limit=20&type=Character&query={urllib.parse.quote(name)}")["results"]:
        if r["name"].lower() == name.lower(): return r["id"]
    raise SystemExit("character not found: " + name)

def clean(s): return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")

def pick(query):
    res = req("GET", f"{API}/products?page=1&limit=24&type=Motion%2CMotionPack&query={urllib.parse.quote(query)}")["results"]
    res = [r for r in res if r.get("type") == "Motion"]
    if not res: return []
    q = query.lower(); out = []
    best = next((r for r in res if r["name"].lower() == q), None) or next((r for r in res if q in r["name"].lower()), None) or res[0]
    out.append(best)
    for tag in ("female", "male"):
        v = next((r for r in res if re.search(rf"\b{tag}\b", (r.get("description") or "").lower()) and r not in out
                  and (q.split()[0] in (r["name"] + " " + (r.get("description") or "")).lower())), None)
        if v: out.append(v)
    return out

def export(cid, prod):
    d = req("GET", f"{API}/products/{prod['id']}?similar=0&character_id={cid}")["details"]
    g = dict(d["gms_hash"]); g["params"] = ",".join(str(p[1]) for p in g.get("params", []))
    if d.get("supports_inplace"): g["inplace"] = True
    body = {"character_id": cid, "product_name": prod["name"], "type": "Motion",
            "preferences": {"format": "fbx7", "skin": "false", "fps": "30", "reducekf": "0"}, "gms_hash": [g]}
    req("POST", f"{API}/animations/export", body)
    for _ in range(90):
        time.sleep(3); m = req("GET", f"{API}/characters/{cid}/monitor")
        if m.get("status") == "completed": return m["job_result"]
        if m.get("status") == "failed": raise RuntimeError("export failed: " + json.dumps(m)[:200])
    raise RuntimeError("export timed out")

cid = char_id(CHAR); say("character", CHAR, cid)
done = set(os.listdir(OUT)); missing = []
for q in [l.strip() for l in open(LST) if l.strip() and not l.startswith("#")]:
    try: prods = pick(q)
    except Exception as e: say("SEARCH FAIL", q, e); missing.append(q); continue
    if not prods: say("NOT FOUND", q); missing.append(q); continue
    for p in prods:
        desc = (p.get("description") or "")
        name = clean(p["name"]) + ("_Female" if re.search(r"\bfemale\b", desc.lower()) else "")
        fn = name + ".fbx"
        if fn in done: continue
        try:
            url = export(cid, p); data = req("GET", url, raw=True)
            if b"AnimationStack" not in data: raise RuntimeError("no animation inside")
            open(os.path.join(OUT, fn), "wb").write(data); done.add(fn)
            say("OK", q, "->", fn, f"({len(data)//1024} KB)", "|", desc)
        except SystemExit: raise
        except Exception as e: say("FAIL", q, p["name"], e)
        time.sleep(2)
say("missing searches:", ", ".join(missing) or "none")
