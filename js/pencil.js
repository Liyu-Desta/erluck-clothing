// The design pad: a client draws, adds shapes and tilets, or cuts a part away, over a design or an empty mannequin.
// Everything is kept as a list of items in picture units (900 x 1200), so it looks the same on every screen:
//   a pencil line:  { colour, size, erase, points }
//   a cut:          { cut: true, points }
//   a stamp:        { stamp: 'shape' | 'tilet', id, x, y, w, h, angle, pair, … }  (x, y = its middle)
// Items are never changed. A moved stamp is a new item, so "Undo" only has to go back to the older list.
import { drawShape, shapeOf } from './shapes.js';
import { tiletPiece } from './tilet.js';

export const W = 900, H = 1200;

const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const mirror = (s) => ({ ...s, x: W - s.x, angle: -s.angle });

function outline(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

function drawStroke(ctx, s) {
  const p = s.points;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  if (s.erase) ctx.globalCompositeOperation = 'destination-out';
  ctx.strokeStyle = ctx.fillStyle = s.colour;
  ctx.lineWidth = s.size;
  ctx.beginPath();
  if (p.length === 1) { ctx.arc(p[0][0], p[0][1], s.size / 2, 0, 7); ctx.fill(); } else {
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    ctx.lineTo(...p[p.length - 1]);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStamp(ctx, s) {
  for (const m of s.pair ? [false, true] : [false]) {
    ctx.save();
    if (m) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.translate(s.x, s.y); ctx.rotate(s.angle);
    if (s.stamp === 'shape') drawShape(ctx, s.id, s.colour, s.w, s.h);
    else {
      const c = tiletPiece(s.id, s.colours, s.w, s.h, s.curve, s.taper);
      ctx.drawImage(c, -s.w / 2, -(s.h + Math.abs(s.curve || 0)) / 2);
    }
    ctx.restore();
  }
}

function drawInk(ctx, s) {
  if (s.stamp) drawStamp(ctx, s);
  else if (s.cut) { // a cut also goes through what was put there before it
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; outline(ctx, s.points); ctx.fill(); ctx.restore();
  } else drawStroke(ctx, s);
}

// Where the photo is cut, the wall behind the dress is shown, with a thin dashed line around it.
// The empty mannequin has no wall here: there, scissors only cut what the client has put on it.
function drawCuts(ctx, items, wall) {
  const cuts = items.filter((s) => s.cut);
  if (!wall || !cuts.length) return;
  for (const s of cuts) {
    ctx.save(); outline(ctx, s.points); ctx.clip(); ctx.drawImage(wall, 0, 0, W, H); ctx.restore();
  }
  ctx.save();
  ctx.setLineDash([12, 9]); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(107,30,46,.6)';
  for (const s of cuts) { outline(ctx, s.points); ctx.stroke(); }
  ctx.restore();
}

// All the items as one see-through picture.
export function itemsCanvas(items, wall) {
  const c = sheet(), ink = sheet(), ctx = c.getContext('2d'), i = ink.getContext('2d');
  drawCuts(ctx, items, wall);
  items.forEach((s) => drawInk(i, s));
  ctx.drawImage(ink, 0, 0);
  return c;
}

function load(src) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
}

// The empty wall of a photo, as if no dress was there. It is found on a small copy: starting from the left, right and
// top edges, every place with almost the same colour as its neighbour is wall. The rest is filled in smoothly from around it.
function makeWall(img) {
  const w = 90, h = 120, n = w * h, small = document.createElement('canvas');
  small.width = w; small.height = h;
  const s = small.getContext('2d', { willReadFrequently: true });
  s.imageSmoothingQuality = 'high';
  s.drawImage(img, 0, 0, w, h);
  const data = s.getImageData(0, 0, w, h), p = data.data, wall = new Uint8Array(n), todo = [];
  const start = (i) => { if (!wall[i]) { wall[i] = 1; todo.push(i); } };
  for (let y = 0; y < h; y++) { start(y * w); start(y * w + w - 1); }
  for (let x = 0; x < w; x++) start(x);
  const near = (i) => { const x = i % w; return [x > 0 && i - 1, x < w - 1 && i + 1, i >= w && i - w, i < n - w && i + w].filter((k) => k !== false); };
  while (todo.length) {
    const i = todo.pop();
    for (const k of near(i)) {
      if (!wall[k] && Math.abs(p[i * 4] - p[k * 4]) + Math.abs(p[i * 4 + 1] - p[k * 4 + 1]) + Math.abs(p[i * 4 + 2] - p[k * 4 + 2]) < 8) start(k);
    }
  }
  // Stay two steps away from the dress, because its edge and shadow are not wall.
  for (let turn = 0; turn < 2; turn++) { const was = wall.slice(); for (let i = 0; i < n; i++) if (was[i] && near(i).some((k) => !was[k])) wall[i] = 0; }
  const c = [0, 1, 2].map((q) => Float32Array.from({ length: n }, (_, i) => p[i * 4 + q]));
  for (const v of c) {
    // A first guess from the nearest wall on the left and right, then smoothing.
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (wall[i]) continue;
        let a = x, b = x;
        while (a >= 0 && !wall[y * w + a]) a--;
        while (b < w && !wall[y * w + b]) b++;
        if (a < 0 && b >= w) v[i] = v[Math.max(0, i - w)];
        else if (a < 0) v[i] = v[y * w + b];
        else if (b >= w) v[i] = v[y * w + a];
        else v[i] = v[y * w + a] + (v[y * w + b] - v[y * w + a]) * (x - a) / (b - a);
      }
    }
    for (let turn = 0; turn < 120; turn++) {
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!wall[i]) v[i] = (v[i - 1] + v[i + 1] + v[i - w] + v[i + w]) / 4; }
    }
  }
  for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) p[i * 4 + q] = c[q][i];
  s.putImageData(data, 0, 0);
  const out = sheet(), ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(small, 0, 0, W, H);
  return out;
}

const walls = new Map();
export function wallOf(src, done) {
  if (!walls.has(src)) {
    walls.set(src, null);
    load(src).then((img) => { walls.set(src, makeWall(img)); done(); }, () => walls.delete(src));
  }
  return walls.get(src);
}

// Joins the picture and the drawing into one PNG file.
export async function toPng(base, items, wall) {
  const c = sheet(), ctx = c.getContext('2d');
  ctx.drawImage(await load(base), 0, 0, W, H);
  ctx.drawImage(itemsCanvas(items, wall), 0, 0);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
}

// Is a point on this stamp? `room` makes thin tilets easier to touch.
function inside(s, x, y, room = 0) {
  const dx = x - s.x, dy = y - s.y, c = Math.cos(-s.angle), n = Math.sin(-s.angle);
  return Math.abs(dx * c - dy * n) <= s.w / 2 + room / 2 && Math.abs(dx * n + dy * c) <= Math.max((s.h + Math.abs(s.curve || 0)) / 2, room);
}
const probe = document.createElement('canvas').getContext('2d');
function touches(s, x, y, room) {
  if (!inside(s, x, y, room)) return false;
  if (s.stamp !== 'shape' || shapeOf(s.id).flat) return true;
  const o = shapeOf(s.id), [l, t, r, b] = o.box, dx = x - s.x, dy = y - s.y, c = Math.cos(-s.angle), n = Math.sin(-s.angle);
  return probe.isPointInPath(new Path2D(o.d), (dx * c - dy * n) * (r - l) / s.w + (l + r) / 2, (dx * n + dy * c) * (b - t) / s.h + (t + b) / 2);
}

// The list with one more stamp. A skirt goes under a top, but never under a cut or an eraser line made before it.
export function withStamp(items, s) {
  let i = items.length;
  if (s.level < 5) while (i > 0 && !items[i - 1].cut && !items[i - 1].erase && (items[i - 1].stamp ? items[i - 1].level > s.level : true)) i--;
  return [...items.slice(0, i), s, ...items.slice(i)];
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Makes a canvas work with a finger, a pen or a mouse.
// tool.mode: 'pencil' draws, 'shape' and 'tilet' move and change stamps, 'cut' cuts.
export function makePad(canvas, tool, onChange) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d'), still = sheet(), live = sheet(), stillCtx = still.getContext('2d'), liveCtx = live.getContext('2d');
  let items = [], past = [], future = [], wall = null;
  let now = null, pointer = null, picked = -1, grab = null, frame = 0;

  const unit = () => W / (canvas.getBoundingClientRect().width || W); // picture units in one screen pixel
  const redoStill = () => { stillCtx.clearRect(0, 0, W, H); items.forEach((s) => drawInk(stillCtx, s)); };
  const stampMode = () => tool.mode === 'shape' || tool.mode === 'tilet';

  function handles(s) {
    const u = unit(), gap = 22 * u, c = Math.cos(s.angle), n = Math.sin(s.angle), hh = (s.h + Math.abs(s.curve || 0)) / 2;
    const put = (x, y) => [clamp(s.x + x * c - y * n, 14 * u, W - 14 * u), clamp(s.y + x * n + y * c, 14 * u, H - 14 * u)];
    return { wide: put(s.w / 2 + gap, 0), high: put(0, hh + gap), both: put(s.w / 2 + gap, hh + gap), turn: put(0, -hh - gap) };
  }
  function drawPicked(s) {
    const u = unit(), hs = handles(s), hh = (s.h + Math.abs(s.curve || 0)) / 2;
    ctx.save();
    ctx.translate(s.x, s.y); ctx.rotate(s.angle);
    ctx.lineWidth = 1.5 * u; ctx.setLineDash([6 * u, 4 * u]); ctx.strokeStyle = '#6b1e2e';
    ctx.strokeRect(-s.w / 2 - 4 * u, -hh - 4 * u, s.w + 8 * u, 2 * hh + 8 * u);
    ctx.restore();
    const sign = { wide: '↔', high: '↕', both: '⤡', turn: '↻' };
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${13 * u}px "Segoe UI Symbol", system-ui, sans-serif`;
    for (const [k, [x, y]] of Object.entries(hs)) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 4 * u;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 11 * u, 0, 7); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#6b1e2e';
      ctx.save(); ctx.translate(x, y); if (k !== 'turn') ctx.rotate(s.angle); ctx.fillText(sign[k], 0, u); ctx.restore();
    }
  }
  function paint() {
    frame = 0;
    ctx.clearRect(0, 0, W, H);
    drawCuts(ctx, items, wall);
    if (now && !now.cut) {
      liveCtx.clearRect(0, 0, W, H); liveCtx.drawImage(still, 0, 0); drawInk(liveCtx, now);
      ctx.drawImage(live, 0, 0);
    } else ctx.drawImage(still, 0, 0);
    if (now?.cut) {
      ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 2 * unit(); ctx.lineJoin = 'round';
      outline(ctx, now.points); ctx.fillStyle = 'rgba(107,30,46,.14)'; ctx.fill(); ctx.strokeStyle = '#6b1e2e'; ctx.stroke(); ctx.restore();
    }
    if (stampMode() && items[picked]) drawPicked(items[picked]);
  }
  const later = () => { frame ||= requestAnimationFrame(paint); };

  // Saves the list as it was, for "Undo". A drag saves it once.
  const keep = () => { past.push(items); if (past.length > 100) past.shift(); future = []; };
  const show = () => { if (picked >= items.length || !items[picked]?.stamp) picked = -1; redoStill(); paint(); onChange(); };
  const swap = (s) => { items = items.map((o, i) => (i === picked ? s : o)); };

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)];
  };

  function startStamp(x, y) {
    const u = unit(), cur = items[picked];
    if (cur) {
      let best = null, near = 20 * u;
      for (const [k, p] of Object.entries(handles(cur))) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < near) { near = d; best = k; } }
      if (best) { grab = { how: best, x, y, s: cur, saved: false }; return; }
    }
    // The picked stamp first, then the one on top.
    const order = [picked, ...items.map((_, i) => i).reverse()].filter((i) => items[i]?.stamp === tool.mode);
    for (const i of order) {
      const s = items[i], here = touches(s, x, y, 10 * u), there = !here && s.pair && touches(mirror(s), x, y, 10 * u);
      if (!here && !there) continue;
      picked = i;
      grab = { how: 'move', x, y, s: there ? mirror(s) : s, saved: false };
      if (there) swap(grab.s);
      return;
    }
    picked = -1;
  }
  function moveStamp(x, y) {
    const { how, s } = grab;
    if (!grab.saved) {
      if (Math.hypot(x - grab.x, y - grab.y) < 4 * unit()) return; // a tap, not a drag
      keep(); grab.saved = true;
    }
    const n = { ...s, auto: false };
    if (how === 'move') {
      n.x = clamp(s.x + x - grab.x, 0, W); n.y = clamp(s.y + y - grab.y, 0, H);
      if (s.place && Math.hypot(n.x - s.x0, n.y - s.y0) > 190) n.place = null; // it is somewhere else now
    } else if (how === 'turn') {
      n.angle = Math.atan2(y - s.y, x - s.x) + Math.PI / 2;
      const quarter = Math.round(n.angle / (Math.PI / 2)) * (Math.PI / 2);
      if (Math.abs(n.angle - quarter) < 0.07) n.angle = quarter; // easy to make it straight
    } else {
      const c = Math.cos(-s.angle), q = Math.sin(-s.angle), local = (a, b) => [(a - s.x) * c - (b - s.y) * q, (a - s.x) * q + (b - s.y) * c];
      const [ax, ay] = local(grab.x, grab.y), [bx, by] = local(x, y);
      if (how === 'wide') n.w = clamp(s.w + 2 * (bx - ax), 20, 1100);
      if (how === 'high') n.h = clamp(s.h + 2 * (by - ay), 8, 1300);
      if (how === 'both') {
        const k = clamp(Math.hypot(bx, by) / Math.max(1, Math.hypot(ax, ay)), 0.15, 6);
        n.w = clamp(s.w * k, 20, 1100); n.h = clamp(s.h * k, 8, 1300); if (s.curve) n.curve = s.curve * k;
      }
    }
    swap(n); redoStill(); later();
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (pointer !== null || e.button > 0) return;
    e.preventDefault();
    pointer = e.pointerId;
    try { canvas.setPointerCapture(pointer); } catch { /* the pointer has already gone */ }
    const p = at(e);
    if (stampMode()) { startStamp(...p); redoStill(); paint(); onChange(); return; }
    now = tool.mode === 'cut' ? { cut: true, points: [p] }
      : { colour: tool.colour, size: tool.erase ? tool.size * 2.5 : tool.size, erase: tool.erase, points: [p] };
    paint();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer) return;
    if (grab) { moveStamp(...at(e)); return; }
    if (!now) return;
    const all = e.getCoalescedEvents?.() || [];
    for (const m of all.length ? all : [e]) now.points.push(at(m));
    later();
  });
  const end = (e) => {
    if (e.pointerId !== pointer) return;
    pointer = null; grab = null;
    if (now) {
      const p = now.points;
      // A cut needs a real area. A small tap by mistake does nothing.
      const area = Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
      if (!now.cut || area > 500) { keep(); items = [...items, now]; }
      now = null;
    }
    show();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  return {
    get strokes() { return items; },
    get canUndo() { return past.length > 0 || items.length > 0; },
    get canRedo() { return future.length > 0; },
    get picked() { return stampMode() ? items[picked] || null : null; },
    set wall(w) { wall = w; paint(); },
    set(list) { items = [...list]; past = []; future = []; now = null; pointer = null; grab = null; picked = -1; show(); },
    // Changes the picked stamp. `again` = part of the same slider move, so it is one step for "Undo".
    change(props, again = false) { if (!items[picked]) return; if (!again) keep(); swap({ ...items[picked], ...props }); show(); },
    remove(s = items[picked]) { if (!s) return; keep(); items = items.filter((o) => o !== s); picked = -1; show(); },
    pick(s) { picked = items.indexOf(s); show(); },
    // Puts a whole new list in place as one step for "Undo", and picks one of its stamps.
    commit(list, s) { keep(); items = list; picked = items.indexOf(s); show(); },
    unpick() { picked = -1; paint(); onChange(); },
    undo() { future.push(items); items = past.length ? past.pop() : items.slice(0, -1); show(); },
    redo() { if (!future.length) return; past.push(items); items = future.pop(); show(); },
    clear() { keep(); items = []; show(); },
    repaint: paint,
  };
}
