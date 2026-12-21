// Ready shapes a client can put on the empty mannequin, or on a design, to show an idea without drawing.
// The paths are in picture units (900 x 1200) and fit the mannequin, so a tapped shape lands in the right place.
// box = left, top, right, bottom. level = garments with a low level go under the others.
const ARM = 'C548 290 556 330 548 372 C540 410 536 435 540 466 Q450 478 360 466 C364 435 360 410 352 372 C344 330 352 290 322 238';
const both = (d) => d + ' ' + d.replace(/(-?\d+) (-?\d+)/g, (m, x, y) => `${900 - x} ${y}`); // the same on the other side
const line = (...p) => p; // a fold: x and y at the top, x and y at the bottom

export const SHAPES = [
  { id: 'top-round', group: 'top', level: 3, box: [318, 203, 582, 474], name: { en: 'Top, round neck', am: 'ከላይ፣ ክብ አንገት' },
    d: `M322 238 L398 204 C410 268 490 268 502 204 L578 238 ${ARM} Z` },
  { id: 'top-v', group: 'top', level: 3, box: [318, 203, 582, 474], name: { en: 'Top, V-neck', am: 'ከላይ፣ V አንገት' },
    d: `M322 238 L398 204 L450 325 L502 204 L578 238 ${ARM} Z` },
  { id: 'top-square', group: 'top', level: 3, box: [318, 203, 582, 474], name: { en: 'Top, square neck', am: 'ከላይ፣ አራት ማዕዘን አንገት' },
    d: `M322 238 L380 212 L388 288 L512 288 L520 212 L578 238 ${ARM} Z` },
  { id: 'top-off', group: 'top', level: 3, box: [296, 250, 604, 474], name: { en: 'Top, off-shoulder', am: 'ከላይ፣ ትከሻ የሚገልጥ' },
    d: 'M300 262 Q450 318 600 262 L594 320 Q572 334 550 340 C546 400 536 435 540 466 Q450 478 360 466 C364 435 354 400 350 340 Q328 334 306 320 Z' },
  { id: 'sleeve-short', group: 'sleeve', level: 2, box: [264, 232, 636, 358], name: { en: 'Short sleeves', am: 'አጭር እጅጌ' }, cuff: [303, 336, 80, 22, 10],
    d: both('M326 236 C292 244 276 290 264 336 L340 356 C350 330 354 290 352 262 Z') },
  { id: 'sleeve-long', group: 'sleeve', level: 2, box: [222, 232, 678, 650], name: { en: 'Long sleeves', am: 'ረጅም እጅጌ' }, cuff: [252, 622, 62, 44, 8],
    d: both('M326 236 C284 250 268 330 252 440 C240 520 230 580 222 638 L282 648 C296 560 330 440 350 360 C354 320 354 290 352 262 Z') },
  { id: 'sleeve-puff', group: 'sleeve', level: 2, box: [226, 226, 674, 400], name: { en: 'Puff sleeves', am: 'የተነፋ እጅጌ' }, cuff: [292, 384, 76, 24, 8],
    d: both('M330 234 C270 216 222 270 228 324 C232 358 246 374 254 386 L330 398 C344 376 352 350 354 320 C356 290 354 270 350 256 Z') },
  { id: 'sleeve-wide', group: 'sleeve', level: 2, box: [176, 232, 724, 590], name: { en: 'Wide sleeves', am: 'ሰፊ እጅጌ' }, cuff: [240, 558, 138, 44, 14],
    d: both('M326 236 C286 250 262 330 236 420 C214 490 192 520 176 550 Q236 592 312 582 C318 510 340 430 350 360 C354 320 354 290 352 262 Z') },
  { id: 'skirt-straight', group: 'skirt', level: 1, box: [326, 456, 574, 1040], name: { en: 'Straight skirt', am: 'ቀጥ ያለ ቀሚስ' }, hem: [330, 570, 12, 0.99],
    d: 'M362 458 Q450 470 538 458 C566 520 574 590 572 660 L570 1030 Q450 1048 330 1030 L328 660 C326 590 334 520 362 458 Z',
    folds: [line(400, 470, 392, 1034), line(500, 470, 508, 1034)] },
  { id: 'skirt-aline', group: 'skirt', level: 1, box: [252, 456, 648, 1096], name: { en: 'A-line skirt', am: 'ሰፊ ቀሚስ (A-line)' }, hem: [254, 646, 22, 0.94],
    d: 'M362 458 Q450 470 538 458 C566 530 590 640 646 1072 Q450 1118 254 1072 C310 640 334 530 362 458 Z',
    folds: [line(382, 466, 306, 1080), line(408, 470, 366, 1088), line(436, 472, 424, 1094), line(464, 472, 480, 1094), line(492, 470, 536, 1088), line(518, 466, 596, 1080)] },
  { id: 'skirt-full', group: 'skirt', level: 1, box: [178, 456, 722, 1106], name: { en: 'Full skirt', am: 'በጣም ሰፊ ቀሚስ' }, hem: [182, 718, 34, 0.9],
    d: 'M362 458 Q450 470 538 458 C590 520 660 700 718 1066 Q450 1140 182 1066 C240 700 310 520 362 458 Z',
    folds: [line(374, 462, 238, 1076), line(394, 468, 298, 1088), line(414, 470, 356, 1096), line(436, 472, 420, 1102), line(462, 472, 482, 1102), line(486, 470, 546, 1096), line(506, 468, 604, 1088), line(526, 462, 662, 1076)] },
  { id: 'skirt-mermaid', group: 'skirt', level: 1, box: [240, 456, 660, 1096], name: { en: 'Mermaid skirt', am: 'ሜርሜድ ቀሚስ' }, hem: [244, 656, 24, 0.86],
    d: 'M362 458 Q450 470 538 458 C566 520 574 590 562 680 C552 780 560 840 656 1072 Q450 1118 244 1072 C340 840 348 780 338 680 C326 590 334 520 362 458 Z',
    folds: [line(390, 800, 310, 1080), line(425, 800, 396, 1090), line(450, 800, 450, 1095), line(475, 800, 504, 1090), line(510, 800, 590, 1080)] },
  { id: 'trousers', group: 'skirt', level: 1, box: [320, 456, 580, 1110], name: { en: 'Trousers', am: 'ሱሪ' },
    d: 'M362 458 Q450 470 538 458 C566 520 574 590 574 660 L566 1102 L468 1106 L452 680 L448 680 L432 1106 L334 1102 L326 660 C326 590 334 520 362 458 Z',
    folds: [line(392, 480, 384, 1100), line(508, 480, 516, 1100)] },
  { id: 'belt', group: 'extra', level: 5, box: [356, 438, 544, 486], name: { en: 'Belt', am: 'ቀበቶ' },
    d: 'M360 440 Q450 452 540 440 L542 474 Q450 488 358 474 Z' },
  { id: 'netela', group: 'extra', level: 5, box: [330, 200, 640, 1000], name: { en: 'Netela', am: 'ነጠላ' },
    d: 'M520 206 L582 236 C600 330 604 420 596 470 L632 980 L548 992 L540 520 C500 560 420 620 352 640 L334 560 C420 510 500 400 520 206 Z',
    folds: [line(550, 230, 590, 984), line(566, 300, 612, 980)] },
  { id: 'rect', group: 'plain', level: 5, box: [370, 520, 530, 640], name: { en: 'Rectangle', am: 'አራት ማዕዘን' }, d: 'M370 520 H530 V640 H370 Z', flat: true },
  { id: 'circle', group: 'plain', level: 5, box: [380, 520, 520, 660], name: { en: 'Circle', am: 'ክብ' }, d: 'M380 590 A70 70 0 1 1 520 590 A70 70 0 1 1 380 590 Z', flat: true },
  { id: 'triangle', group: 'plain', level: 5, box: [375, 520, 525, 650], name: { en: 'Triangle', am: 'ሦስት ማዕዘን' }, d: 'M450 520 L525 650 H375 Z', flat: true },
  { id: 'diamond', group: 'plain', level: 5, box: [385, 510, 515, 670], name: { en: 'Diamond', am: 'አልማዝ ቅርጽ' }, d: 'M450 510 L515 590 L450 670 L385 590 Z', flat: true },
  { id: 'line', group: 'plain', level: 5, box: [340, 586, 560, 596], name: { en: 'Line', am: 'መስመር' }, d: 'M340 586 H560 V596 H340 Z', flat: true },
];
export const shapeOf = (id) => SHAPES.find((s) => s.id === id) || SHAPES[0];

// Draws a shape around 0,0 with the size w x h.
export function drawShape(ctx, id, colour, w, h) {
  const s = shapeOf(id), [l, t, r, b] = s.box, path = new Path2D(s.d);
  ctx.save();
  ctx.scale(w / (r - l), h / (b - t));
  ctx.translate(-(l + r) / 2, -(t + b) / 2);
  ctx.fillStyle = colour;
  ctx.fill(path);
  if (!s.flat) {
    ctx.save();
    ctx.clip(path);
    // Every piece gets darker at its sides, so it looks round and not like cut paper.
    const parts = s.group === 'sleeve' ? [[l, l + 0.3 * (r - l)], [r - 0.3 * (r - l), r]] : [[l, r]];
    for (const [x0, x1] of parts) {
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(40,25,15,.26)'); g.addColorStop(0.28, 'rgba(40,25,15,.03)'); g.addColorStop(0.45, 'rgba(255,255,255,.12)');
      g.addColorStop(0.7, 'rgba(40,25,15,.03)'); g.addColorStop(1, 'rgba(40,25,15,.22)');
      ctx.fillStyle = g; ctx.fillRect(x0, t, x1 - x0, b - t);
    }
    for (const [x0, y0, x1, y1] of s.folds || []) {
      const wide = 5 + Math.abs(y1 - y0) / 45;
      for (const [move, tint] of [[0, 'rgba(40,25,15,.11)'], [wide, 'rgba(255,255,255,.1)']]) {
        ctx.fillStyle = tint;
        ctx.beginPath(); ctx.moveTo(x0 + move / 4, y0); ctx.lineTo(x1 + move, y1 + 20); ctx.lineTo(x1 + move + wide, y1 + 20); ctx.lineTo(x0 + move / 4 + 1.5, y0); ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(50,30,20,.42)';
  ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.stroke(path);
  ctx.restore();
}
