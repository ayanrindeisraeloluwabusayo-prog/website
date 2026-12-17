"""Download a Mixamo character with its skin, in T-pose (FBX), with the owner's Mixamo pass (network secret for
www.mixamo.com; the proxy adds it). usage: python3 -I get_character.py <out.fbx> [character name, default Aj]"""
import json, os, ssl, sys, time, urllib.parse, urllib.request
OUT = sys.argv[1]; NAME = sys.argv[2] if len(sys.argv) > 2 else "Aj"; API = "https://www.mixamo.com/api/v1"
CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else None
H = {"X-Api-Key": "mixamo2", "Accept": "application/json", "Content-Type": "application/json"}
def req(m, u, b=None, raw=False):
    r = urllib.request.Request(u, data=json.dumps(b).encode() if b is not None else None, headers=H if not raw else {}, method=m)
    d = urllib.request.urlopen(r, context=CTX, timeout=120).read(); return d if raw else json.loads(d or b"{}")
cid = next(r["id"] for r in req("GET", f"{API}/products?page=1&limit=20&type=Character&query={urllib.parse.quote(NAME)}")["results"] if r["name"].lower() == NAME.lower())
req("POST", f"{API}/animations/export", {"character_id": cid, "product_name": NAME, "type": "Character", "preferences": {"format": "fbx7", "mesh": "t-pose"}, "gms_hash": None})
for _ in range(60):
    time.sleep(3); m = req("GET", f"{API}/characters/{cid}/monitor")
    if m.get("status") == "completed": open(OUT, "wb").write(req("GET", m["job_result"], raw=True)); print("saved", OUT); break
    if m.get("status") == "failed": raise SystemExit("export failed")
