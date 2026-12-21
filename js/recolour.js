// Shows a design in another colour: only the main fabric changes, its folds and shine stay.
// Every picture has a matching mask in images/masks (white = fabric), made by private/make_masks.py.
const ready = new Map();

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function pixels(img, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  return { c, ctx, data: ctx.getImageData(0, 0, w, h) };
}

async function make(src, hex) {
  const [img, maskImg] = await Promise.all([load(src), load(src.replace(/(collection|christmas)\//, 'masks/'))]);
  const w = img.naturalWidth, h = img.naturalHeight;
  const { c, ctx, data } = pixels(img, w, h), p = data.data, m = pixels(maskImg, w, h).data.data;
  const light = new Float32Array(w * h), counts = new Uint32Array(260);
  let total = 0;
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    light[j] = p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114 + 3;
    if (m[i] > 150) { counts[light[j] | 0]++; total++; }
  }
  const at = (part) => { let n = 0; for (let v = 0; v < 260; v++) { n += counts[v]; if (n >= part * total) return Math.max(v, 1); } return 259; };
  const colour = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  const bright = (colour[0] * 0.299 + colour[1] * 0.587 + colour[2] * 0.114) / 255;
  const middle = at(0.5), range = Math.log(at(0.92) / at(0.08)) || 1;
  const soft = Math.min(1, 0.85 / range) * (1 - 0.45 * bright), top = 1.6 - 0.55 * bright, shine = 0.35 * (1 - bright);
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    const k = m[i] / 255;
    if (k < 0.02) continue;
    const s = (light[j] / middle) ** soft, glow = Math.min(shine, Math.max(0, (s - 1) * 0.2));
    for (let q = 0; q < 3; q++) {
      let v = Math.min(255, colour[q] * Math.min(s, top));
      v += (255 - v) * glow;
      p[i + q] = p[i + q] * (1 - k) + v * k;
    }
  }
  ctx.putImageData(data, 0, 0);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92));
  return URL.createObjectURL(blob);
}

// The coloured picture if it is ready. If not, it is made now and `done` is called afterwards.
export function recoloured(src, hex, done) {
  const key = src + hex;
  if (!ready.has(key)) {
    ready.set(key, null);
    make(src, hex).then((url) => { ready.set(key, url); done(); }, () => ready.delete(key));
  }
  return ready.get(key);
}
