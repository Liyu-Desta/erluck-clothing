// Packs a design into a short text for a link, and reads it back. So the order in Telegram can carry the whole
// design: ERLuck opens the link and sees it. Nothing is uploaded; everything is inside the link itself.
//
//   1/<design>.<colour>.<blank>/<item>/<item>/…/z      (z = the end, to see if a part of the link is missing)
//   items:  p.<colour>.<size>.<points>   e.<size>.<points>   c.<points>
//           s.<shape>.<colour>.x.y.w.h.angle.pair   t.<tilet>.<threads>.x.y.w.h.angle.pair.curve.taper.place
import { SHAPES } from './shapes.js';
import { TILETS } from './tilet.js';
import { DESIGNS, COLOURS, TRIMS } from './data.js';

const W = 900, H = 1200, STEP = 3; // points are kept to the nearest 3 picture units
const LONGEST = 4000;
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const PLACES = ['neck', 'chest', 'waist', 'cuffs', 'hem'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Leaves out the points that make no visible difference (at most `far` away from the line).
function simpler(p, far) {
  if (p.length < 3) return p;
  const keep = new Set([0, p.length - 1]), todo = [[0, p.length - 1]];
  while (todo.length) {
    const [a, b] = todo.pop(), [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, long = dx * dx + dy * dy;
    let worst = far, at = -1;
    for (let i = a + 1; i < b; i++) {
      const k = long ? clamp(((p[i][0] - x) * dx + (p[i][1] - y) * dy) / long, 0, 1) : 0;
      const d = Math.hypot(p[i][0] - x - k * dx, p[i][1] - y - k * dy);
      if (d > worst) { worst = d; at = i; }
    }
    if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); }
  }
  return p.filter((_, i) => keep.has(i));
}

// The first point is written in full, the others as steps from the one before: one letter across, one letter down.
function packPoints(points, far) {
  const grid = simpler(points, far).map(([x, y]) => [Math.round(clamp(x, 0, W) / STEP), Math.round(clamp(y, 0, H) / STEP)]);
  let [x, y] = grid[0], out = ABC[x >> 6] + ABC[x & 63] + ABC[y >> 6] + ABC[y & 63];
  for (const [nx, ny] of grid.slice(1)) {
    const parts = Math.ceil(Math.max(Math.abs(nx - x), Math.abs(ny - y)) / 31), sx = x, sy = y;
    for (let i = 1; i <= parts; i++) {
      const tx = Math.round(sx + (nx - sx) * i / parts), ty = Math.round(sy + (ny - sy) * i / parts);
      out += ABC[tx - x + 32] + ABC[ty - y + 32]; x = tx; y = ty;
    }
  }
  return out;
}
function readPoints(text) {
  const n = [...text].map((c) => ABC.indexOf(c));
  if (n.length < 4 || n.length % 2 || n.includes(-1)) throw new Error('points');
  let x = n[0] * 64 + n[1], y = n[2] * 64 + n[3];
  const out = [[x * STEP, y * STEP]];
  for (let i = 4; i < n.length; i += 2) {
    const nx = x + n[i] - 32, ny = y + n[i + 1] - 32, parts = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) * STEP / 12));
    // Points in between, so the round pencil line follows the same way as before.
    for (let k = 1; k <= parts; k++) out.push([(x + (nx - x) * k / parts) * STEP, (y + (ny - y) * k / parts) * STEP]);
    x = nx; y = ny;
  }
  return out;
}

const int = Math.round;
const place = (s) => [int(s.x), int(s.y), int(s.w), int(s.h), int(s.angle * 100), s.pair ? 1 : 0];
function packItem(s, far) {
  if (s.stamp === 'shape') return ['s', s.id, s.colour.slice(1), ...place(s)].join('.');
  if (s.stamp === 'tilet') return ['t', s.id, s.trim, ...place(s), int(s.curve || 0), int((s.taper ?? 1) * 1000), s.place || '0'].join('.');
  if (s.cut) return 'c.' + packPoints(s.points, far);
  if (s.erase) return `e.${int(s.size)}.${packPoints(s.points, far)}`;
  return `p.${s.colour.slice(1)}.${int(s.size)}.${packPoints(s.points, far)}`;
}

// `fits` says if a text is short enough. Gives '' when a drawing has too many lines. Then the client sends the picture.
export function packDesign({ design, colour, blank, strokes }, fits) {
  for (const far of [2, 4, 7]) {
    const text = ['1', `${design}.${colour || '0'}.${blank ? 1 : 0}`, ...strokes.map((s) => packItem(s, far)), 'z'].join('/');
    if (text.length <= LONGEST && fits(text)) return text;
  }
  return '';
}

// Reads a link. It can come from anyone, so only known names, colours and sizes are taken. Gives null when it is not right.
export function readDesign(text) {
  try {
    const parts = text.split('/'), [design, colour, blank] = parts[1].split('.');
    if (parts[0] !== '1' || parts.at(-1) !== 'z' || text.length > LONGEST) return null;
    if (design !== 'blank' && !DESIGNS.some((d) => d.id === design)) return null;
    const num = (v, a, b) => { if (!/^-?\d{1,5}$/.test(v)) throw new Error('number'); return clamp(+v, a, b); };
    const hex = (v) => { if (!/^[0-9a-f]{6}$/i.test(v)) throw new Error('colour'); return '#' + v; };
    const known = (list, id) => { const o = list.find((x) => x.id === id); if (!o) throw new Error('name'); return o; };
    const spot = ([x, y, w, h, a, pair]) => ({ x: num(x, 0, W), y: num(y, 0, H), w: num(w, 8, 1100), h: num(h, 8, 1300), angle: num(a, -999, 999) / 100, pair: pair === '1' });
    const strokes = parts.slice(2, -1).map((item) => {
      const [kind, ...f] = item.split('.');
      if (kind === 's') return { stamp: 'shape', id: f[0], level: known(SHAPES, f[0]).level, colour: hex(f[1]), ...spot(f.slice(2)) };
      if (kind === 't') {
        const at = spot(f.slice(2));
        return { stamp: 'tilet', level: 5, id: known(TILETS, f[0]).id, trim: f[1], colours: known(TRIMS, f[1]).colours, ...at,
          curve: num(f[8], -600, 600), taper: num(f[9], 300, 1000) / 1000, place: PLACES.includes(f[10]) ? f[10] : null, auto: false, x0: at.x, y0: at.y };
      }
      if (kind === 'c') return { cut: true, points: readPoints(f[0]) };
      if (kind === 'e') return { erase: true, colour: '#000000', size: num(f[0], 1, 80), points: readPoints(f[1]) };
      if (kind === 'p') return { erase: false, colour: hex(f[0]), size: num(f[1], 1, 80), points: readPoints(f[2]) };
      throw new Error('kind');
    });
    return { design, colour: COLOURS.some((c) => c.id === colour) ? colour : null, blank: blank === '1', strokes };
  } catch { return null; }
}
