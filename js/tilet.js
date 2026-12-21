// The tilets (woven borders) a client can put on a design. They are drawn here cell by cell, like
// threads on a loom, based on the patterns of ERLuck's own dresses. No pictures are used.
// EXAMPLE LIST: keep only the tilets ERLuck can really make or buy.
//
// Colours in a pattern: 0, 1, 2 = the three colours of the chosen set, 3 = cream, null = nothing.
const CREAM = '#fbf7ef';
const from = (i, n) => Math.floor(Math.abs(i - (n / 2 - 0.5))); // cells away from the middle: 0, 1, 2 …

// A border around the middle 16 rows, the same for most tilets.
const framed = (draw) => (i, j) => {
  const e = Math.min(j, 23 - j);
  if (e === 0) return 1;
  if (e === 1) return 0;
  if (e === 2) return i % 4 < 2 ? 2 : 1;
  if (e === 3) return 0;
  return draw(i, j - 4);
};

export const TILETS = [
  { id: 'cross', w: 20, h: 24, name: { en: 'Crosses', am: 'መስቀል' }, cell: framed((i, j) => {
    const x = from(i, 20), y = from(j, 16);
    if (x + y <= 1) return 2;
    if ((x <= 1 + Math.max(0, y - 4) && y <= 6) || (y <= 1 + Math.max(0, x - 4) && x <= 6)) return 1;
    return 9 - x + y <= 2 ? 2 : 0;
  }) },
  { id: 'diamond', w: 16, h: 24, name: { en: 'Diamonds', am: 'አልማዝ' }, cell: framed((i, j) => {
    const d = from(i, 16) + from(j, 16);
    return d <= 1 ? 2 : d <= 2 ? 0 : d <= 4 ? 1 : d === 6 ? 2 : d >= 12 ? 2 : d >= 10 ? 1 : 0;
  }) },
  { id: 'small', w: 24, h: 24, name: { en: 'Small diamonds', am: 'ትናንሽ አልማዞች' }, cell: (i, j) => {
    if (j === 0 || j === 23) return 0;
    const d = from(i % 8, 8) + from(j % 8, 8), row = Math.floor(j / 8);
    return d === 0 ? 3 : d <= 2 ? (Math.floor(i / 8) + row) % 3 : 3;
  } },
  { id: 'zigzag', w: 16, h: 24, name: { en: 'Zigzag', am: 'ዚግዛግ' }, cell: framed((i, j) => {
    const v = (j + from(i, 16)) % 8;
    return v < 3 ? 1 : v === 4 || v === 5 ? 2 : 0;
  }) },
  { id: 'flower', w: 20, h: 24, name: { en: 'Flowers', am: 'አበባ' }, cell: framed((i, j) => {
    const x = from(i, 20), y = from(j, 16), petal = (a, b) => (a / 2.4) ** 2 + ((b - 4) / 3.2) ** 2 < 1;
    if (x + y <= 1) return 2;
    if (petal(x, y) || petal(y, x)) return 1;
    if (Math.abs(x - y) <= 1 && x >= 4 && y >= 4 && x + y <= 11) return 2;
    return x >= 9 && y <= 1 ? 2 : 0;
  }) },
  { id: 'vine', w: 24, h: 24, name: { en: 'Vine', am: 'ሐረግ' }, cell: framed((i, j) => {
    if (Math.abs(j - 7.5 - 4.6 * Math.sin((i + 0.5) / 24 * 2 * Math.PI)) < 1.1) return 1;
    const a = Math.abs(i - 5.5) + Math.abs(j - 3.5), b = Math.abs(i - 17.5) + Math.abs(j - 11.5), d = Math.min(a, b);
    return d <= 1 ? 3 : d <= 3.2 ? 2 : 0;
  }) },
  { id: 'steps', w: 16, h: 24, name: { en: 'Steps', am: 'ደረጃ' }, cell: framed((i, j) => {
    const x = from(i, 16), up = 7 - 2 * Math.floor(x / 2), low = 15 - j, high = 7 - 2 * Math.floor((7 - x) / 2);
    if (low <= up) return low <= up - 3 ? 2 : 1;
    if (j <= high - 1) return j <= high - 4 ? 1 : 2;
    return 0;
  }) },
  { id: 'lattice', w: 16, h: 24, name: { en: 'Woven net', am: 'መረብ' }, cell: framed((i, j) => {
    const a = (i + j) % 8, b = (i - j + 32) % 8;
    if (a === 7 || b === 0) return 1;
    return from((a + 0) % 8, 7) <= 0 && from((b + 7) % 8, 7) <= 0 ? 2 : (i + j) % 2 && from(i % 8, 8) + from(j % 8, 8) <= 1 ? 2 : 0;
  }) },
  { id: 'lines', w: 4, h: 24, name: { en: 'Simple lines', am: 'ቀጭን መስመሮች' }, cell: (i, j) =>
    [0, 0, 1, 0, 3, 3, 2, 3, 3, 0, 1, 1][Math.min(j, 23 - j)] },
  // One single piece, for the chest or the back.
  { id: 'bigcross', one: true, w: 40, h: 40, name: { en: 'Large cross', am: 'ትልቅ መስቀል' }, cell: (i, j) => {
    const x = from(i, 40), y = from(j, 40), a = Math.min(x, y), b = Math.max(x, y), d = x + y;
    if (d <= 1) return 2;
    if (d <= 3) return 0;
    if (d <= 5) return 1;
    if (a <= 1 && b <= 13) return 0;
    if (b >= 8 && b <= 12 && a <= b - 7) return a === b - 7 ? 1 : 0; // the wide ends
    if (b >= 13 && a + (b - 13) <= 5 && b <= 18) return a + (b - 13) <= 2 ? 2 : 0; // the tips
    if (Math.abs(x - y) <= 1 && d >= 9 && d <= 15) return d >= 14 ? 1 : 0;
    return Math.abs(d - 11) <= 0 && a >= 3 ? 1 : null;
  } },
  { id: 'longcross', one: true, w: 26, h: 60, name: { en: 'Long cross', am: 'ረጅም መስቀል' }, cell: (i, j) => {
    const x = from(i, 26), y = from(j, 60), d = x + y;
    if (d <= 1) return 2;
    if (d <= 3) return 0;
    if (d === 7 || d === 8) return 0;
    if (d < 7) return x === y || x === 0 || y === 0 ? 1 : null;
    if (Math.abs(x - 10) + y <= 2 || x + Math.abs(y - 11) <= 2) return x === 10 || y === 11 ? 2 : 0;
    if (x + Math.abs(y - 26) <= 3) return x + Math.abs(y - 26) <= 1 ? 2 : 0;
    return x === 0 && y > 12 ? 0 : null;
  } },
];
export const tiletOf = (id) => TILETS.find((p) => p.id === id) || TILETS[0];

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

const tiles = new Map();
function tile(p, colours) {
  const key = p.id + colours.join();
  if (tiles.has(key)) return tiles.get(key);
  const S = 5, c = canvas(p.w * S, p.h * S), ctx = c.getContext('2d'), set = [...colours, CREAM];
  for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) {
    const v = p.cell(i, j);
    if (v == null) continue;
    ctx.fillStyle = set[v]; ctx.fillRect(i * S, j * S, S, S);
    // The threads: a little light on one side of every cell and a little shadow on the other.
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(i * S, j * S, S, 1);
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(i * S, j * S + S - 1, S, 1);
    if ((i + j) % 2) { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(i * S, j * S, S, S); }
  }
  tiles.set(key, c);
  return c;
}

// A piece of tilet, w x h. `curve` bends its middle down (or up), `taper` makes its top edge narrower, as on a wide skirt.
const pieces = new Map();
export function tiletPiece(id, colours, w, h, curve = 0, taper = 1) {
  const p = tiletOf(id), key = [id, colours, Math.round(w), Math.round(h), Math.round(curve), taper.toFixed(3)].join();
  if (pieces.has(key)) return pieces.get(key);
  const t = tile(p, colours);
  let c = canvas(w, h), ctx = c.getContext('2d');
  const n = p.one ? 1 : Math.max(1, Math.round(w / (h * p.w / p.h)));
  for (let k = 0; k < n; k++) ctx.drawImage(t, Math.round(k * w / n), 0, Math.ceil(w / n) + (k < n - 1 ? 1 : 0), h);
  if (taper !== 1) {
    const out = canvas(w, h), o = out.getContext('2d');
    for (let y = 0; y < c.height; y++) {
      const part = w * (taper + (1 - taper) * (y / Math.max(1, c.height - 1)));
      o.drawImage(c, 0, y, c.width, 1, (w - part) / 2, y, part, 1);
    }
    c = out;
  }
  if (Math.abs(curve) >= 1) {
    const out = canvas(w, h + Math.abs(curve)), o = out.getContext('2d');
    for (let x = 0; x < c.width; x++) {
      const u = 2 * (x + 0.5) / c.width - 1, down = curve > 0 ? curve * (1 - u * u) : -curve * u * u;
      o.drawImage(c, x, 0, 1, c.height, x, down, 1, c.height);
    }
    c = out;
  }
  if (pieces.size > 80) pieces.delete(pieces.keys().next().value);
  pieces.set(key, c);
  return c;
}
