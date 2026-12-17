# Dartmoor 365 companion

- `data/site-refs.csv` – per-square reference point (public list), input to the grid fit
- `scripts/build_squares.py` – builds `data/squares.json` and `web/squares.geojson` (needs `pyproj`)
- `data/squares.json` – label, SW corner grid ref, bounding boxes (OSGB + WGS84), bonus flag
- `web/index.html` – Leaflet/OSM map prototype; serve with `python3 -m http.server -d web`

The one-mile grid origin is fitted from the reference points, not taken from the book: verify it.
