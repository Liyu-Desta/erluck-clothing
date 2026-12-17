// Fashion sketches drawn in SVG. They stand in for real photos until
// ERLuck's own photos are added (see images/README.md).
// Each figure is a mannequin (dress form) wearing one garment.

let uid = 0;
const PREFIX = Math.random().toString(36).slice(2, 6); // keeps ids unique even if two copies are loaded

function darken(hex, amt = 0.18) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.round(v * (1 - amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

const STROKE = 'stroke="rgba(70,40,35,.28)" stroke-width="1.1"';

function patterns(id, c) {
  const [a, b, d] = c.trim;
  return `
  <pattern id="${id}t" width="14" height="14" patternUnits="userSpaceOnUse">
    <rect width="14" height="14" fill="${a}"/>
    <path d="M7 1.5 L12.5 7 L7 12.5 L1.5 7Z" fill="${b}"/>
    <circle cx="7" cy="7" r="1.7" fill="${d}"/>
  </pattern>
  <pattern id="${id}e" width="12" height="14" patternUnits="userSpaceOnUse">
    <rect width="12" height="14" fill="${c.main}"/>
    <path d="M6 1 L9.5 7 L6 13 L2.5 7Z" fill="none" stroke="${b}" stroke-width="1.1"/>
    <circle cx="6" cy="7" r="1.3" fill="${b}"/>
  </pattern>`;
}

// One piece of cloth: fill, soft shading, outline, and trims clipped inside it.
function piece(id, key, d, fill, trims = '', extra = '') {
  const cid = `${id}${key}`;
  return `
  <clipPath id="${cid}"><path d="${d}"/></clipPath>
  <path d="${d}" fill="${fill}"/>
  <g clip-path="url(#${cid})">${trims}${extra}</g>
  <path d="${d}" fill="url(#${id}sh)" opacity=".9"/>
  <path d="${d}" fill="none" ${STROKE}/>`;
}

function form(male, standTop = 300) {
  const sw = male ? 98 : 106, se = male ? 202 : 194;
  return `
  <line x1="150" y1="${standTop}" x2="150" y2="386" stroke="#8b7667" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="150" cy="388" rx="34" ry="5" fill="#8b7667"/>
  <path d="M141 46 L159 46 L161 80 L139 80Z" fill="#e5d4c3"/>
  <ellipse cx="150" cy="44" rx="11" ry="5" fill="#c9b29d"/>
  <path d="M139 78 Q118 80 ${sw} 92 Q102 112 112 128 L188 128 Q198 112 ${se} 92 Q182 80 161 78Z" fill="#ecdccc"/>`;
}

const SLEEVE_L = 'M106 90 Q92 94 88 120 L80 232 L96 235 L109 140 Z';
const SLEEVE_R = 'M194 90 Q208 94 212 120 L220 232 L204 235 L191 140 Z';
const MSLEEVE_L = 'M96 90 Q84 96 82 120 L76 216 L92 219 L101 130Z';
const MSLEEVE_R = 'M204 90 Q216 96 218 120 L224 216 L208 219 L199 130Z';
const BLOUSE = 'M126 80 Q150 90 174 80 L196 92 Q194 130 184 170 L116 170 Q106 130 104 92 Z';

const garments = {
  // Adjustable dress. Options (all optional):
  // neck: round | v | off   sleeve: long | short | none   length: maxi | midi | knee
  // skirt: aline | straight | ruffle   places: [hem, front, waist, neck, cuffs]   netela: true
  dress(id, c) {
    const T = `url(#${id}${c.style === 'em' ? 'e' : 't'})`;
    const P = new Set(c.places || []);
    const neck = c.neck || 'round', sleeve = c.sleeve || 'long', len = c.length || 'maxi', skirt = c.skirt || 'aline';
    const hemY = { maxi: 368, midi: 304, knee: 256 }[len];
    const ruffle = skirt === 'ruffle';
    const bodyHem = ruffle ? hemY - 50 : hemY;
    const hw = skirt === 'straight' ? { maxi: 46, midi: 42, knee: 38 }[len]
      : ruffle ? { maxi: 58, midi: 50, knee: 44 }[len] : { maxi: 80, midi: 64, knee: 54 }[len];
    const cx = 178 + (hw - 28) * 0.4, cy = (160 + bodyHem) / 2;
    const off = neck === 'off';
    const neckLine = off ? 'M100 116 Q150 128 200 116' : neck === 'v' ? 'M126 80 L150 124 L174 80' : 'M126 80 Q150 92 174 80';
    const top = off ? 'M116 106 Q150 114 184 106 Q180 132 178 160'
      : `M106 90 L126 80 ${neck === 'v' ? 'L150 124 L174 80' : 'Q150 92 174 80'} L194 90 Q190 122 178 160`;
    const closeL = off ? 'Q120 132 116 106' : 'Q110 122 106 90';
    const body = `${top} Q${cx} ${cy} ${150 + hw} ${bodyHem} Q150 ${bodyHem + 14} ${150 - hw} ${bodyHem} Q${300 - cx} ${cy} 122 160 ${closeL} Z`;
    const em = c.style === 'em';
    let trims = '';
    if (P.has('front')) trims += `<rect x="${em ? 139 : 143}" y="78" width="${em ? 22 : 14}" height="${bodyHem}" fill="${T}"/>`;
    if (P.has('waist')) trims += `<rect x="60" y="148" width="180" height="22" fill="${T}"/>`;
    const band = { maxi: 44, midi: 36, knee: 28 }[len];
    if (P.has('hem') && !ruffle) trims += `<rect x="40" y="${bodyHem - band}" width="220" height="70" fill="${T}"/>
      <rect x="40" y="${bodyHem - band - 7}" width="220" height="3" fill="${c.trim[1]}"/>`;
    const folds = `<path d="M132 200 Q122 ${(200 + bodyHem) / 2} ${150 - hw + 8} ${bodyHem} M168 200 Q178 ${(200 + bodyHem) / 2} ${150 + hw - 8} ${bodyHem}" stroke="rgba(0,0,0,.07)" stroke-width="2" fill="none"/>`;
    let out = form(false, Math.min(hemY - 10, 330));
    // sleeves
    const dy = off ? 14 : 0;
    if (sleeve === 'long') {
      const cuff = P.has('cuffs') ? `<rect x="70" y="210" width="160" height="30" fill="${T}"/>` : '';
      out += `<g transform="translate(0 ${dy})">${piece(id, 'sl', SLEEVE_L, c.main, cuff)}${piece(id, 'sr', SLEEVE_R, c.main, cuff)}</g>`;
    } else if (sleeve === 'short') {
      const cuff = P.has('cuffs') ? `<rect x="80" y="114" width="140" height="18" fill="${T}"/>` : '';
      out += `<g transform="translate(0 ${dy})">${piece(id, 'sl', 'M106 90 Q94 96 92 114 L92 130 L110 132 L112 108Z', c.main, cuff)}${piece(id, 'sr', 'M194 90 Q206 96 208 114 L208 130 L190 132 L188 108Z', c.main, cuff)}</g>`;
    }
    out += piece(id, 'd', body, c.main, trims, folds);
    if (ruffle) {
      const a = 150 - hw, b = 150 + hw;
      const tier = `M${a} ${bodyHem - 4} Q150 ${bodyHem + 8} ${b} ${bodyHem - 4} Q${b + 16} ${hemY - 26} ${b + 26} ${hemY} Q150 ${hemY + 14} ${a - 26} ${hemY} Q${a - 16} ${hemY - 26} ${a} ${bodyHem - 4}Z`;
      const lines = [0.2, 0.4, 0.6, 0.8].map((f) => { const x = a + (b - a) * f; const x2 = a - 26 + (b - a + 52) * f; return `M${x} ${bodyHem + 6} L${x2} ${hemY + 2}`; }).join(' ');
      out += piece(id, 'tr', tier, c.main, P.has('hem') ? `<rect x="30" y="${hemY - 20}" width="240" height="40" fill="${T}"/>` : '',
        `<path d="${lines}" stroke="rgba(0,0,0,.09)" stroke-width="2" fill="none"/>`);
    }
    if (off) {
      out += piece(id, 'f', 'M98 92 Q150 106 202 92 L200 116 Q150 128 100 116 Z', c.main, '',
        `<path d="M115 98 L114 118 M132 101 L131 122 M150 103 L150 124 M168 101 L169 122 M185 98 L186 118" stroke="rgba(0,0,0,.08)" stroke-width="1.5"/>`);
    }
    if (P.has('neck')) out += em
      ? `<path d="${neckLine}" stroke="${c.trim[1]}" stroke-width="3" fill="none"/>`
      : `<path d="${neckLine}" stroke="${T}" stroke-width="7" fill="none"/>`;
    if (c.netela) out += `
      <path d="M96 100 Q104 152 150 170 Q196 152 204 100 Q150 132 96 100Z" fill="#fffdf8" opacity=".82"/>
      <path d="M96 100 Q104 152 150 170 Q196 152 204 100" stroke="${T}" stroke-width="6" fill="none"/>`;
    return out;
  },

  // Men's cultural shirt, worn with trousers. sleeve: long | short   places: [front, cuffs, collar]
  shirt(id, c) {
    const T = `url(#${id}${c.style === 'em' ? 'e' : 't'})`;
    const P = new Set(c.places || ['front', 'cuffs', 'collar']);
    const shirt = 'M124 76 Q150 84 176 76 L204 90 Q206 150 200 212 Q150 222 100 212 Q94 150 96 90 Z';
    const long = c.sleeve !== 'short';
    const cuff = P.has('cuffs') ? (long ? `<rect x="70" y="200" width="160" height="22" fill="${T}"/>` : `<rect x="70" y="124" width="160" height="16" fill="${T}"/>`) : '';
    const sl = long ? MSLEEVE_L : 'M96 90 Q84 96 82 112 L80 138 L98 140 L101 120Z';
    const sr = long ? MSLEEVE_R : 'M204 90 Q216 96 218 112 L220 138 L202 140 L199 120Z';
    return form(true, 360) +
      piece(id, 'p', 'M104 206 L196 206 L194 374 L158 374 L150 252 L142 374 L106 374 Z', c.pants || '#3b3a40') +
      piece(id, 'sl', sl, c.main, cuff) + piece(id, 'sr', sr, c.main, cuff) +
      piece(id, 's', shirt, c.main, P.has('front') ? `<rect x="141" y="78" width="18" height="140" fill="${T}"/>` : '',
        P.has('front') ? '' : `<path d="M150 82 L150 214" stroke="rgba(0,0,0,.15)" stroke-width="1.2"/><circle cx="150" cy="110" r="1.8" fill="rgba(0,0,0,.25)"/><circle cx="150" cy="140" r="1.8" fill="rgba(0,0,0,.25)"/><circle cx="150" cy="170" r="1.8" fill="rgba(0,0,0,.25)"/>`) +
      piece(id, 'c', 'M132 70 L168 70 L170 82 Q150 88 130 82Z', c.main, P.has('collar') ? `<rect x="120" y="66" width="60" height="30" fill="${T}"/>` : '');
  },

  // Two-piece suit with shirt and tie.
  suit(id, c) {
    const dk = darken(c.main, 0.25);
    const jacket = 'M124 76 Q150 84 176 76 L206 90 Q208 160 204 240 Q150 248 96 240 Q92 160 94 90 Z';
    return form(true, 360) +
      piece(id, 'p', 'M106 236 L194 236 L192 374 L158 374 L150 262 L142 374 L108 374 Z', c.main) +
      piece(id, 'sl', 'M94 90 Q82 96 80 120 L74 226 L90 229 L99 130Z', c.main) +
      piece(id, 'sr', 'M206 90 Q218 96 220 120 L226 226 L210 229 L201 130Z', c.main) +
      piece(id, 'j', jacket, c.main) +
      `<path d="M134 78 L150 150 L166 78 Q150 86 134 78Z" fill="#fbf8f4"/>
       <path d="M147 86 L153 86 L156 136 L150 146 L144 136Z" fill="${c.trim[1]}"/>
       <path d="M134 78 L150 150 L141 152 L123 98 Q126 84 134 78Z" fill="${dk}"/>
       <path d="M166 78 L150 150 L159 152 L177 98 Q174 84 166 78Z" fill="${dk}"/>
       <circle cx="150" cy="170" r="2.6" fill="${dk}"/><circle cx="150" cy="196" r="2.6" fill="${dk}"/>
       <path d="M168 118 L186 116 L186 122 L168 124Z" fill="${c.trim[2]}"/>
       <path d="M114 206 L134 206 M166 206 L186 206" stroke="${dk}" stroke-width="2"/>`;
  },

  // Blouse with a long skirt.
  skirt(id, c) {
    return form(false) +
      piece(id, 'sl', SLEEVE_L, c.top) + piece(id, 'sr', SLEEVE_R, c.top) +
      piece(id, 'b', BLOUSE, c.top) +
      piece(id, 'k', 'M118 164 L182 164 Q192 260 202 372 Q150 382 98 372 Q108 260 118 164Z', c.main, '',
        `<path d="M168 290 L172 376" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>`) +
      `<rect x="116" y="160" width="68" height="10" rx="2" fill="${c.trim[1]}"/>`;
  },

  // Blouse with wide-leg trousers.
  trousers(id, c) {
    return form(false, 380) +
      piece(id, 'k', 'M118 164 L182 164 L202 374 L157 374 L150 240 L143 374 L98 374 Z', c.main, '',
        `<path d="M134 176 L126 372 M166 176 L174 372" stroke="rgba(0,0,0,.08)" stroke-width="2"/>`) +
      piece(id, 'sl', SLEEVE_L, c.top) + piece(id, 'sr', SLEEVE_R, c.top) +
      piece(id, 'b', BLOUSE, c.top) +
      `<rect x="116" y="160" width="68" height="10" rx="2" fill="${c.trim[1]}"/>`;
  },

  // Child's dress with puff sleeves and a tibeb hem.
  kid(id, c) {
    const T = `url(#${id}t)`;
    const dress = 'M130 84 Q150 92 170 84 L186 94 Q180 120 174 150 Q192 220 208 268 Q150 280 92 268 Q108 220 126 150 Q120 120 114 94 Z';
    return form(false, 260) +
      piece(id, 'sl', 'M114 94 Q96 94 96 112 Q102 124 120 118Z', c.main, `<rect x="90" y="110" width="40" height="20" fill="${T}"/>`) +
      piece(id, 'sr', 'M186 94 Q204 94 204 112 Q198 124 180 118Z', c.main, `<rect x="170" y="110" width="40" height="20" fill="${T}"/>`) +
      piece(id, 'd', dress, c.main, `<rect x="80" y="236" width="140" height="60" fill="${T}"/><rect x="80" y="146" width="140" height="10" fill="${T}"/>`);
  },
};

// spec: { garment, main, trim:[a,b,c], ... } or { figures:[{...spec, x, s}] }
export function art(spec, label = '') {
  const id = 'a' + PREFIX + ++uid + '_';
  const figs = spec.figures || [{ ...spec, x: 0, s: 1 }];
  const bg = spec.bg || ['#f7f0e9', '#ead9cf'];
  let defs = '', body = '';
  figs.forEach((f, i) => {
    const fid = `${id}${i}`;
    defs += patterns(fid, f);
    defs += `<linearGradient id="${fid}sh" x1="0" x2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#2a1410" stop-opacity=".16"/></linearGradient>`;
    const s = f.s ?? 1, x = f.x ?? 0;
    body += `<g transform="translate(${x} 0) translate(150 390) scale(${s}) translate(-150 -390)">${garments[f.garment](fid, f)}</g>`;
  });
  return `<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
  <defs><linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>${defs}</defs>
  <rect width="300" height="400" fill="url(#${id}bg)"/>
  <path d="M52 400 L52 160 A98 98 0 0 1 248 160 L248 400Z" fill="#fff" opacity=".42"/>
  <ellipse cx="150" cy="390" rx="120" ry="8" fill="#000" opacity=".05"/>
  ${body}</svg>`;
}
