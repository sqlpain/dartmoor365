#!/usr/bin/env python3
"""Build driving directions for every square: A30/A38 -> nearest car park -> walking bearing.

Routing: public OSRM demo server (OpenStreetMap data, ODbL). The step text is composed here from
road names/numbers only, so it is original wording. Writes data/directions.json and src/lib/directions.json.
Usage: python3 scripts/build_directions.py [--only A7,B3]   (results are cached in data/.osrm-cache.json)
"""
import json, math, os, sys, time, urllib.request

OSRM = "https://router.project-osrm.org"
# Where the trunk roads meet the moor: (label, lon, lat). Verified to snap onto the A30/A38 itself.
GATEWAYS = [
    ("the A30 at Sourton Cross", -4.0436, 50.7106),
    ("the A30 at Whiddon Down", -3.8693, 50.7044),
    ("the A38 at Drumbridges (Bovey Tracey turn)", -3.6770, 50.5897),
    ("the A38 at Ashburton", -3.7415, 50.5117),
    ("the A38 at Wrangaton Cross", -3.8480, 50.4015),
    ("the A38 at Marsh Mills, Plymouth", -4.0980, 50.3955),
    ("the A30 at Okehampton", -4.0000, 50.7380),
]
CACHE_FILE = "data/.osrm-cache.json"
cache = json.load(open(CACHE_FILE)) if os.path.exists(CACHE_FILE) else {}

def get(path):
    if path in cache:
        return cache[path]
    for attempt in range(5):
        try:
            req = urllib.request.Request(OSRM + path, headers={"User-Agent": "dartmoor365-build/1.0"})
            d = json.load(urllib.request.urlopen(req, timeout=60))
            cache[path] = d
            time.sleep(1.1)
            return d
        except Exception as e:
            print("retry", attempt, e, file=sys.stderr); time.sleep(5 * (attempt + 1))
    sys.exit("OSRM unavailable")

def metres(a, b):
    r = math.radians
    h = math.sin(r(b[1]-a[1])/2)**2 + math.cos(r(a[1]))*math.cos(r(b[1]))*math.sin(r(b[0]-a[0])/2)**2
    return 2*6371000*math.asin(math.sqrt(h))

def bearing(a, b):
    r = math.radians
    y = math.sin(r(b[0]-a[0]))*math.cos(r(b[1]))
    x = math.cos(r(a[1]))*math.sin(r(b[1])) - math.sin(r(a[1]))*math.cos(r(b[1]))*math.cos(r(b[0]-a[0]))
    return (math.degrees(math.atan2(y, x)) + 360) % 360

def compass(deg):
    return ["north","north-east","east","south-east","south","south-west","west","north-west"][int((deg + 22.5) // 45) % 8]

def miles(m): return f"{m/1609.34:.1f}"

def road_key(step):
    ref = (step.get("ref") or "").split(";")[0].strip()
    return ref or (step.get("name") or "").strip() or None

def road_label(step):
    ref = (step.get("ref") or "").split(";")[0].strip()
    name = (step.get("name") or "").strip()
    if ref and name: return f"the {ref} ({name})"
    if ref: return f"the {ref}"
    return name or None

def compose(gateway, steps, park):
    """Collapse OSRM steps into a few plain sentences: merge the same road, drop short connecting bits."""
    legs = []  # [key, label, metres]
    for s in steps:
        if s["maneuver"]["type"] == "arrive" or s["distance"] < 1:
            continue
        k = road_key(s)
        if legs and legs[-1][0] == k:
            legs[-1][2] += s["distance"]
        else:
            legs.append([k, road_label(s), s["distance"]])
    # short legs (junction links, estate roads) are folded into the previous leg
    kept = []
    for i, leg in enumerate(legs):
        if kept and kept[-1][1] is None and leg[1] is not None and kept[-1][2] < 250:
            leg[2] += kept[-1][2]; kept[-1] = leg
        elif kept and leg[2] < 250 and i != len(legs) - 1:
            kept[-1][2] += leg[2]
        elif kept and kept[-1][0] == leg[0]:
            kept[-1][2] += leg[2]
        else:
            kept.append(leg)
    out = [f"Start from {gateway}."]
    for i, (k, lab, d) in enumerate(kept):
        last = i == len(kept) - 1
        dist = f"{miles(d)} miles" if d >= 160 else "a short way"
        if lab is None:
            out.append(f"Then take the unnamed lane for {dist}." if last else f"Continue along unnamed minor roads for {dist}.")
        else:
            out.append(f"{'Take' if i == 0 else 'Turn onto'} {lab} for {dist}.")
    pname = park.get("name")
    out.append(f"You will find {pname} here." if pname else "You will find the car park here (it has no name on the map).")
    return out

def main():
    only = None
    if "--only" in sys.argv:
        only = set(sys.argv[sys.argv.index("--only") + 1].split(","))
    geo = json.load(open("src/lib/squares-geo.json"))["features"]
    parks = [f for f in json.load(open("data/facilities.json")) if f["kind"] == "car_park"]
    res = {}
    for ft in geo:
        lab = ft["properties"]["label"]
        if only and lab not in only: continue
        c = ft["properties"]["centre"]
        ring = ft["geometry"]["coordinates"][0]
        xs, ys = [p[0] for p in ring], [p[1] for p in ring]
        inside = [p for p in parks if min(xs) <= p["lng"] <= max(xs) and min(ys) <= p["lat"] <= max(ys)]
        pool = inside or parks
        park = min(pool, key=lambda p: metres(c, (p["lng"], p["lat"])))
        pc = (park["lng"], park["lat"])
        # nearest gateway by driving time (table call: all gateways -> this car park)
        coords = ";".join([f"{g[1]},{g[2]}" for g in GATEWAYS] + [f"{pc[0]},{pc[1]}"])
        t = get(f"/table/v1/driving/{coords}?sources={';'.join(map(str, range(len(GATEWAYS))))}&destinations={len(GATEWAYS)}")
        times = [row[0] if row[0] is not None else 1e9 for row in t["durations"]]
        gi = min(range(len(GATEWAYS)), key=times.__getitem__)
        g = GATEWAYS[gi]
        r = get(f"/route/v1/driving/{g[1]},{g[2]};{pc[0]},{pc[1]}?steps=true&overview=false")
        route = r["routes"][0]
        steps = [s for l in route["legs"] for s in l["steps"]]
        snap = r["waypoints"][1]["distance"]
        walk_m = metres(c, pc)
        sentences = compose(g[0], steps, park)
        flags = []
        if snap > 150: flags.append(f"car park is {round(snap)} m from a mapped road")
        if sum(1 for s in steps if not s.get("name") and not s.get("ref")) > len(steps) * 0.6: flags.append("route mostly on unnamed roads")
        if not inside and walk_m > 3500: flags.append(f"nearest car park is {miles(walk_m)} miles away")
        res[lab] = {
            "in_square": bool(inside),
            "park": {"osm_id": park["osm_id"], "name": park.get("name"), "lat": park["lat"], "lng": park["lng"]},
            "from": g[0],
            "drive_miles": round(route["distance"] / 1609.34, 1),
            "drive_minutes": round(route["duration"] / 60),
            "steps": sentences,
            "walk": None if inside else {
                "bearing": round(bearing(pc, c)), "compass": compass(bearing(pc, c)), "straight_miles": round(walk_m / 1609.34, 1)},
            "flags": flags,
        }
        print(lab, res[lab]["from"], res[lab]["drive_miles"], flags, file=sys.stderr)
    os.makedirs("data", exist_ok=True)
    json.dump(cache, open(CACHE_FILE, "w"))
    if not only:
        json.dump(res, open("data/directions.json", "w"), indent=1)
        json.dump(res, open("src/lib/directions.json", "w"))
        print("thin:", sum(1 for v in res.values() if v["flags"]), "of", len(res))
    else:
        print(json.dumps(res, indent=1))

main()
