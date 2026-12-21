// The pencil: lets a client draw their own ideas over a design or an empty mannequin.
// Strokes are stored in picture units (900 x 1200), so they look the same on every screen.
export const W = 900, H = 1200;

export function drawStrokes(ctx, strokes) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of strokes) {
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = s.colour;
    ctx.lineWidth = s.size;
    const p = s.points;
    ctx.beginPath();
    if (p.length === 1) { ctx.arc(p[0][0], p[0][1], s.size / 2, 0, 7); ctx.fill(); continue; }
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    }
    ctx.lineTo(...p[p.length - 1]);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function strokesCanvas(strokes) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  drawStrokes(c.getContext('2d'), strokes);
  return c;
}

function load(src) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
}

// Joins the picture and the drawing into one PNG file.
export async function toPng(base, strokes) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.drawImage(await load(base), 0, 0, W, H);
  ctx.drawImage(strokesCanvas(strokes), 0, 0);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
}

// Makes a canvas drawable with a finger, a pen or a mouse.
export function makePad(canvas, tool, onChange) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  let strokes = [], undone = [], now = null, pointer = null;
  const paint = () => { ctx.clearRect(0, 0, W, H); drawStrokes(ctx, now ? [...strokes, now] : strokes); };
  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)];
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (pointer !== null || e.button > 0) return;
    e.preventDefault();
    pointer = e.pointerId;
    try { canvas.setPointerCapture(pointer); } catch { /* the pointer has already gone */ }
    now = { colour: tool.colour, size: tool.erase ? tool.size * 2.5 : tool.size, erase: tool.erase, points: [at(e)] };
    paint();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer || !now) return;
    const all = e.getCoalescedEvents?.() || [];
    for (const m of all.length ? all : [e]) now.points.push(at(m));
    paint();
  });
  const end = (e) => {
    if (e.pointerId !== pointer) return;
    if (now) { strokes.push(now); undone = []; }
    now = null; pointer = null; paint(); onChange();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  return {
    get strokes() { return strokes; },
    get canRedo() { return undone.length > 0; },
    set(list) { strokes = [...list]; undone = []; now = null; pointer = null; paint(); onChange(); },
    undo() { if (strokes.length) undone.push(strokes.pop()); paint(); onChange(); },
    redo() { if (undone.length) strokes.push(undone.pop()); paint(); onChange(); },
    clear() { strokes = []; undone = []; paint(); onChange(); },
  };
}
