// Generates PLACEHOLDER squares (NOT the book's real squares). Replace with real data later.
// A 1-mile grid roughly covering Dartmoor; the 365 cells nearest the centre are kept.
const COLS = 23, ROWS = 21;
const cx = (COLS - 1) / 2, cy = (ROWS - 1) / 2;
const cells = [];
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++) {
    const d = Math.hypot((c - cx) / (COLS / 2), (r - cy) / (ROWS / 2));
    cells.push({ c, r, d });
  }
cells.sort((a, b) => a.d - b.d);
const kept = cells.slice(0, 365).sort((a, b) => a.r - b.r || a.c - b.c);
const lat0 = 50.57, lon0 = -3.95, dLat = 0.01449, dLon = dLat / Math.cos((lat0 * Math.PI) / 180);
const rows = kept.map((k, i) => {
  const lat = (lat0 + (cy - k.r) * dLat).toFixed(5);
  const lon = (lon0 + (k.c - cx) * dLon).toFixed(5);
  return `(${i + 1}, 'Square ${i + 1}', ${k.c}, ${k.r}, ${lat}, ${lon}, '')`;
});
console.log(`-- PLACEHOLDER seed: grid cells, not the book's actual squares.
insert into public.squares (number, name, col, row, lat, lng, summary) values
${rows.join(',\n')}
on conflict (number) do nothing;`);
