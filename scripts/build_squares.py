#!/usr/bin/env python3
"""Build data/squares.json + data/squares.geojson from data/site-refs.csv.

Grid model (FITTED, not official): the book's squares form a regular one-mile
grid. Letter = row (A northmost), number = column (west to east). The origin
below was found by fitting the published per-square reference points so that
the most points fall inside their own square (340 of 361 fit exactly; the rest
are likely typos or points on the boundary). Treat the origin as a guess until
checked against the book's own grid.
"""
import csv, json
from pyproj import Transformer

MILE = 1609.344
ORIGIN_E = 45550   # easting of west edge of column 0 (SX, metres, relative to SX origin)
ORIGIN_N = 95300   # northing of north edge of row A
BONUS = {"K21", "B18", "B19", "P1"}  # B19 added: source page also marks it bonus
to_ll = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
# SX 100km square origin is E 200000, N 000000 in the national grid
SX_E, SX_N = 200000, 0

def ref_to_en(ref):
    d = ref[2:]
    h = len(d) // 2
    return int(d[:h]) * 10 ** (5 - h), int(d[h:]) * 10 ** (5 - h)

rows = []
for r in csv.DictReader(open("data/site-refs.csv")):
    lab = r["label"]
    row, col = ord(lab[0]) - 65, int(lab[1:])
    w = ORIGIN_E + col * MILE
    n_top = ORIGIN_N - row * MILE
    s, e, n = n_top - MILE, w + MILE, n_top
    se, sn = ref_to_en(r["site_ref"])
    inside = w <= se <= e and s <= sn <= n
    corners = [(w, s), (e, s), (e, n), (w, n)]
    lonlat = [list(to_ll.transform(SX_E + x, SX_N + y)) for x, y in corners]
    clon, clat = to_ll.transform(SX_E + (w + e) / 2, SX_N + (s + n) / 2)
    sw = f"SX {round(w):05d} {round(s):05d}"
    rows.append(dict(
        label=lab, row=lab[0], col=col, bonus=lab in BONUS,
        sw_grid_ref=sw, sw_easting=round(w), sw_northing=round(s),
        bbox_osgb=[round(w), round(s), round(e), round(n)],
        bbox_wgs84=[round(lonlat[0][0], 6), round(lonlat[0][1], 6), round(lonlat[2][0], 6), round(lonlat[2][1], 6)],
        centre=[round(clon, 6), round(clat, 6)],
        site_ref=r["site_ref"], site_inside_square=inside,
        polygon=[[round(a, 6), round(b, 6)] for a, b in lonlat + [lonlat[0]]],
    ))

json.dump({"meta": {"grid": "regular 1 mile, fitted (see scripts/build_squares.py)",
                    "origin_sx_e": ORIGIN_E, "origin_sx_n_top": ORIGIN_N, "count": len(rows)},
           "squares": [{k: v for k, v in q.items() if k != "polygon"} for q in rows]},
          open("data/squares.json", "w"), indent=1)
json.dump({"type": "FeatureCollection", "features": [
    {"type": "Feature", "id": q["label"],
     "properties": {k: q[k] for k in ("label", "bonus", "sw_grid_ref", "centre", "site_inside_square")},
     "geometry": {"type": "Polygon", "coordinates": [q["polygon"]]}} for q in rows]},
    open("web/squares.geojson", "w"))
print(len(rows), "squares;", sum(not q["site_inside_square"] for q in rows), "ref points outside own square")
