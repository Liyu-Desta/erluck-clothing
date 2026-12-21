import { STRINGS } from './i18n.js';
import { CONTACT, COUNTRIES, CATEGORIES, OFFERS, FABRICS, COLOURS, TRIMS, DESIGNS, LOOKS } from './data.js';
import { makePad, strokesCanvas, toPng } from './pencil.js';
import { recoloured } from './recolour.js';

const $ = (s, el = document) => el.querySelector(s);
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

let lang = localStorage.getItem('erluck-lang') || 'en';
const t = (k) => STRINGS[lang][k] ?? STRINGS.en[k] ?? k;
const L = (o) => (o && (o[lang] ?? o.en)) || '';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const photo = (src, label, lazy = false) => `<img src="${src}" alt="${esc(label)}"${lazy ? ' loading="lazy"' : ''} width="720" height="960">`;
const pic = (d, lazy = true) => photo(d.photo, L(d.name), lazy);
const MANNEQUIN = 'images/mannequin.webp';
const catText = (d) => t('cat.' + d.cat) + (d.idea ? ' · ' + t('card.idea') : '');
const SHOWN = CATEGORIES.filter((c) => c !== 'christmas'); // Christmas looks have their own section

// ---------- offers ----------
const endOf = (o) => new Date(o.ends + 'T23:59:59+03:00').getTime(); // the end of that day in Addis Ababa
const running = () => OFFERS.filter((o) => endOf(o) > Date.now());
let activeOffers = running();
const offerFor = (d) => activeOffers.find((o) => o.categories.includes(d.cat));
const timeLeft = (o) => {
  const s = Math.max(0, Math.floor((endOf(o) - Date.now()) / 1000));
  return [['days', Math.floor(s / 86400)], ['hours', Math.floor(s / 3600) % 24], ['mins', Math.floor(s / 60) % 60], ['secs', s % 60]];
};

function priceHtml(d) {
  const o = offerFor(d);
  if (d.price == null) return `<span>${t('price.request')}</span>`;
  const fmt = (n) => 'ETB ' + Math.round(n).toLocaleString('en-US');
  if (!o) return `<span>${t('price.from')} ${fmt(d.price)}</span>`;
  return `<s>${fmt(d.price)}</s> <span>${fmt(d.price * (1 - o.percent / 100))}</span>`;
}

// ---------- state ----------
// The client starts with an empty mannequin to draw on, until they choose one of the designs.
const BLANK = { id: 'blank', cat: null, photo: MANNEQUIN, fabrics: [] };
const state = { filter: 'all', bCat: 'cultural', design: BLANK.id, fabric: null, colour: null, trim: null, size: 'M', opts: null, start: '', strokes: [], blank: false };
const design = () => DESIGNS.find((d) => d.id === state.design) || BLANK;
const isBlank = () => state.blank || design() === BLANK;

// ---------- "make it yours": the options a client can change ----------
const GROUPS = {
  dress: { neck: ['round', 'v', 'square', 'off'], sleeve: ['long', 'three', 'puff', 'short', 'none'], length: ['maxi', 'midi', 'knee'], skirt: ['aline', 'straight', 'ruffle', 'mermaid'], style: ['tibeb', 'em', 'flower', 'cross'] },
  shirt: { sleeve: ['long', 'short'], style: ['tibeb', 'em', 'flower', 'cross'] },
};
const PLACES = { dress: ['hem', 'front', 'waist', 'neck', 'cuffs'], shirt: ['front', 'collar', 'pocket', 'cuffs'] };

function initOpts(d) {
  const f = d.base;
  state.opts = f?.garment ? {
    garment: f.garment, neck: f.neck, sleeve: f.sleeve || 'long', length: f.length, skirt: f.skirt || 'aline', style: f.style || 'tibeb',
    places: [...(f.places || [])], netela: !!f.netela,
  } : null;
  state.trim = null;
  state.start = structuredClone(state.opts);
}
initOpts(design());

// Only what the client changed, so ERLuck sees at once what is different from the picture.
function changes() {
  const o = state.opts, was = state.start, list = [];
  if (!o) return list;
  for (const g of Object.keys(GROUPS[o.garment])) if (o[g] !== was[g]) list.push(`${t('o.' + g)}: ${t('o.' + o[g])}`);
  if ([...o.places].sort().join() !== [...was.places].sort().join()) {
    list.push(o.places.length ? `${t('o.places')}: ${o.places.map((p) => t('pl.' + p).toLowerCase()).join(lang === 'am' ? '፣ ' : ', ')}` : t('msg.noTibeb'));
  }
  if (o.netela !== was.netela) list.push(t(o.netela ? 'o.with' : 'o.without'));
  return list;
}

// ---------- render: static text ----------
function applyText() {
  document.documentElement.lang = lang === 'am' ? 'am' : 'en';
  document.body.classList.toggle('am', lang === 'am');
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  $('#lang').textContent = lang === 'en' ? 'አማ' : 'EN';
}

function renderOffers() {
  const el = $('#offers');
  el.hidden = $('.nav a[href="#offers"]').hidden = !activeOffers.length;
  if (el.hidden) return;
  el.innerHTML = `<div class="wrap">${activeOffers.map((o) => {
    const end = new Date(o.ends).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { day: 'numeric', month: 'long' });
    return `<div class="offer reveal">
      <div class="offer__pct"><b>${o.percent}%</b><span>${t('off')}</span></div>
      <div class="offer__text"><h3>${esc(L(o.title))}</h3><p>${esc(L(o.text))}</p></div>
      <div class="offer__meta"><span>${t('offer.endsIn')}</span>
        <div class="count" role="timer" data-count="${o.id}">${timeLeft(o).map(([k, v]) => `<span><b data-unit="${k}">${v}</b><small>${t('offer.' + k)}</small></span>`).join('')}</div>
        <span>${t('offer.until')} ${end}</span>
        <button class="btn btn--light btn--small" data-offer="${o.categories[0]}">${t('offer.shop')}</button></div>
    </div>`;
  }).join('')}</div>`;
}

// Runs every second. When an offer ends, its banner, prices and Christmas section go away by themselves.
function tick() {
  if (running().length !== activeOffers.length) { activeOffers = running(); showChristmas(); renderAll(); return; }
  for (const o of activeOffers) for (const [k, v] of timeLeft(o)) {
    const el = $(`[data-count="${o.id}"] [data-unit="${k}"]`), text = String(v).padStart(2, '0');
    if (el && el.textContent !== text) el.textContent = text;
  }
}
const isChristmas = () => activeOffers.some((o) => o.categories.includes('christmas'));
function showChristmas() {
  $('#christmas').hidden = !isChristmas();
  if (!isChristmas() && design().cat === 'christmas') chooseDesign(BLANK.id, false);
  if (!isChristmas() && state.bCat === 'christmas') state.bCat = 'cultural';
}

function renderChips() {
  const cats = ['all', ...SHOWN.filter((c) => DESIGNS.some((d) => d.cat === c))];
  $('#chips').innerHTML = cats.map((c) =>
    `<button class="chip ${state.filter === c ? 'is-on' : ''}" role="tab" aria-selected="${state.filter === c}" data-filter="${c}">${t('cat.' + c)}</button>`).join('');
}

function renderGrid() {
  const list = DESIGNS.filter((d) => d.cat !== 'christmas' && (state.filter === 'all' || d.cat === state.filter));
  $('#grid').innerHTML = list.map((d) => {
    const o = offerFor(d);
    return `<article class="card reveal" data-id="${d.id}">
      <button class="card__art" data-details="${d.id}" aria-label="${esc(L(d.name))}">${pic(d)}
        ${o ? `<span class="badge">−${o.percent}%</span>` : ''}</button>
      <div class="card__body">
        <p class="card__cat">${catText(d)}</p>
        <h3>${esc(L(d.name))}</h3>
        <p class="card__price">${priceHtml(d)}</p>
        <div class="card__actions">
          <button class="link" data-details="${d.id}">${t('card.details')}</button>
          <button class="btn btn--small" data-order="${d.id}">${t('card.order')}</button>
        </div>
      </div>
    </article>`;
  }).join('');
  observe();
}

function renderLooks() {
  $('#looks').innerHTML = LOOKS.map((g) => `
    <div class="look reveal">
      <h3>${esc(L(g.name))}</h3>
      <div class="look__scroll"><div class="look__pic">
        <img src="${g.photo}" alt="${esc(L(g.name))}" loading="lazy" width="1344" height="756">
        ${g.items.map((it, i) => `<button type="button" class="look__hit" style="left:${it.x}%" data-details="look-${g.id}${i + 1}" aria-label="${esc(L(it.name))}"><span>${i + 1}</span></button>`).join('')}
      </div></div>
      <ol class="look__list">${g.items.map((it, i) => `<li><button type="button" data-details="look-${g.id}${i + 1}"><b>${i + 1}</b>${esc(L(it.name))}</button></li>`).join('')}</ol>
    </div>`).join('');
}

function renderFabrics() {
  $('#fabricList').innerHTML = FABRICS.map((f) => `
    <div class="fabric reveal"><span class="fabric__swatch" style="--sw:${f.swatch}"></span>
      <div><h3>${esc(L(f.name))}</h3><p>${esc(L(f.text))}</p></div></div>`).join('');
}

const ICONS = {
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm4.6 12.6c-.2.6-1.1 1.1-1.6 1.2-.4 0-.9.1-2.8-.7a10 10 0 0 1-3.9-3.5c-.3-.4-.9-1.3-.9-2.4s.6-1.7.8-1.9.5-.3.6-.3h.5c.1 0 .3 0 .5.4l.7 1.7c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.2.3-.1.5.2.3.7 1.1 1.4 1.8.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.7-.9c.2-.2.3-.2.5-.1l1.6.8c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z"/>',
  telegram: '<path d="M21.5 4.3 18.4 19c-.2 1-.8 1.3-1.7.8l-4.7-3.5-2.3 2.2c-.2.2-.5.5-1 .5l.3-4.8 8.8-8c.4-.3-.1-.5-.6-.2L6.4 12.9l-4.6-1.5c-1-.3-1-1 .2-1.5L20.1 3c.9-.3 1.6.2 1.4 1.3Z"/>',
  phone: '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/>',
  instagram: '<path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm0 2a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7Zm5 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm0 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM17.3 6a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"/>',
  pin: '<path d="M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7Zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"/>',
  clock: '<path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm1 3v4.6l3.4 2-1 1.7L11 12.7V7h2Z"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

function renderContact() {
  const items = [
    ['whatsapp', CONTACT.whatsapp && `https://wa.me/${CONTACT.whatsapp}`, CONTACT.whatsapp && '+' + CONTACT.whatsapp],
    ['telegram', CONTACT.telegram && `https://t.me/${CONTACT.telegram}`, CONTACT.telegram && '@' + CONTACT.telegram],
    ['phone', CONTACT.phone && `tel:${CONTACT.phone.replace(/\s/g, '')}`, CONTACT.phone],
    ['instagram', CONTACT.instagram && `https://www.instagram.com/${CONTACT.instagram}/`, CONTACT.instagram && '@' + CONTACT.instagram],
  ];
  const links = items.filter(([, href]) => href).map(([k, href, label]) =>
    `<a class="contact__item reveal" href="${href}" target="_blank" rel="noopener">${icon(k)}<b>${t('c.' + k)}</b><span>${esc(label)}</span></a>`).join('');
  $('#contactGrid').innerHTML = links +
    `<div class="contact__item reveal">${icon('pin')}<b>${t('c.visit')}</b><span>${esc(L(CONTACT.location))}</span></div>` + (CONTACT.hours ? `
     <div class="contact__item reveal">${icon('clock')}<b>${t('c.hours')}</b><span>${esc(L(CONTACT.hours))}</span></div>` : '');
}

// ---------- builder ----------
function renderBuilder() {
  const cats = CATEGORIES.filter((c) => DESIGNS.some((d) => d.cat === c) && (c !== 'christmas' || isChristmas()));
  $('#bCats').innerHTML = cats.map((c) =>
    `<button type="button" class="chip ${state.bCat === c ? 'is-on' : ''}" data-bcat="${c}">${t('cat.' + c)}</button>`).join('');
  $('#bStyles').innerHTML = `
    <button type="button" class="style ${design() === BLANK ? 'is-on' : ''}" data-style="blank">
      ${photo(MANNEQUIN, t('b.mine'), true)}<span>${t('b.mine')}</span></button>` + DESIGNS.filter((d) => d.cat === state.bCat).map((d) => `
    <button type="button" class="style ${state.design === d.id ? 'is-on' : ''}" data-style="${d.id}">
      ${pic(d)}<span>${esc(L(d.name))}</span></button>`).join('');
  const d = design();
  const fabrics = [...d.fabrics.map((id) => FABRICS.find((f) => f.id === id)), ...FABRICS.filter((f) => !d.fabrics.includes(f.id))];
  if (!state.fabric) state.fabric = d.fabrics[0] || null;
  $('#bFabrics').innerHTML = fabrics.map((f) => `
    <button type="button" class="fab ${state.fabric === f.id ? 'is-on' : ''}" data-fabric="${f.id}">
      <i style="--sw:${f.swatch}"></i>${esc(L(f.name))}${d.fabrics.includes(f.id) ? ' <small>★</small>' : ''}</button>`).join('');
  $('#bColours').innerHTML = [...(d === BLANK ? [] : [{ id: null, hex: d.base ? d.base.main : 'linear-gradient(135deg,#b3202c 50%,#f7f1e6 50%)', name: { en: 'As shown', am: 'እንደሚታየው' } }]), ...COLOURS].map((c) => `
    <button type="button" class="swatch ${state.colour === c.id ? 'is-on' : ''}" data-colour="${c.id ?? ''}" title="${esc(L(c.name))}">
      <i style="--sw:${c.hex}"></i><span>${esc(L(c.name))}</span></button>`).join('');
  $('#bSizes').innerHTML = [...SIZES, 'own'].map((s) => `
    <button type="button" class="size ${state.size === s ? 'is-on' : ''}" data-size="${s}">${s === 'own' ? t('b.own') : s}</button>`).join('');
  $('#bMeasures').hidden = state.size !== 'own';
  renderOpts();
  $('#bTrims').hidden = $('#bTrimsLabel').hidden = !state.opts;
  if (state.opts) $('#bTrims').innerHTML = [{ id: null, colours: d.base.trim, name: { en: t('b.asShown'), am: t('b.asShown') } }, ...TRIMS].map((tr) => `
    <button type="button" class="trim ${state.trim === tr.id ? 'is-on' : ''}" data-trim="${tr.id ?? ''}">
      <i>${tr.colours.map((c) => `<b style="background:${c}"></b>`).join('')}</i>${esc(L(tr.name))}</button>`).join('');
  renderPreview();
}

function renderOpts() {
  const o = state.opts;
  if (!o) { $('#bOpts').innerHTML = `<p class="hint">${t(design() === BLANK ? 'b.blankHint' : 'b.noCustom')}</p>`; return; }
  const row = (label, buttons) => `<div class="opt"><span class="opt__label">${label}</span><div class="opt__row">${buttons}</div></div>`;
  const btn = (on, attrs, text) => `<button type="button" class="size ${on ? 'is-on' : ''}" ${attrs}>${text}</button>`;
  let html = `<p class="hint">${t('b.customText')}</p>`;
  for (const [g, values] of Object.entries(GROUPS[o.garment])) {
    html += row(t('o.' + g), values.map((v) => btn(o[g] === v, `data-opt="${g}" data-val="${v}"`, t('o.' + v))).join(''));
  }
  let places = PLACES[o.garment].map((p) => btn(o.places.includes(p), `data-place="${p}"`, t('pl.' + p))).join('');
  if (o.garment === 'dress') places += btn(o.netela, 'data-netela="1"', t('o.with'));
  html += row(t('o.places'), places);
  $('#bOpts').innerHTML = html;
}

// What the client is looking at: the design's picture or an empty mannequin.
function baseSrc() {
  if (isBlank()) return MANNEQUIN;
  const c = COLOURS.find((x) => x.id === state.colour);
  return (c && recoloured(design().photo, c.hex, () => { renderPreview(); if (!$('#pad').hidden) $('#padBase').innerHTML = baseHtml(); })) || design().photo;
}
const baseHtml = () => photo(baseSrc(), isBlank() ? t('d.blank') : L(design().name));

function formData() {
  const f = new FormData($('#orderForm'));
  return Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v).trim()]));
}

// ---------- phone number ----------
const country = () => COUNTRIES.find((c) => c[0] === $('#country').value) || COUNTRIES[0];

function renderCountries() {
  const now = $('#country').value || COUNTRIES[0][0];
  let names;
  try { names = new Intl.DisplayNames([lang, 'en'], { type: 'region' }); } catch { /* old browser: the short country name is shown */ }
  $('#country').innerHTML = COUNTRIES.map(([id, code]) =>
    `<option value="${id}">${esc(id === 'other' ? t('f.other') : `+${code} ${names ? names.of(id) : id}`)}</option>`).join('');
  $('#country').value = now;
  phoneHint();
}

function phoneHint() {
  const [id] = country();
  $('#phone').placeholder = id === 'ET' ? '0912345678' : id === 'other' ? t('f.withCode') : '';
}

// Keeps only the digits, and not more than the country allows. A pasted "+1 202…" also chooses the country.
function cleanPhone() {
  const el = $('#phone'), intl = el.value.trim().match(/^(?:\+|00)([\d\s().-]*)$/);
  let digits = el.value.replace(/\D/g, '');
  if (intl) {
    digits = intl[1].replace(/\D/g, '');
    if (digits.length >= 7) {
      const found = digits.startsWith(country()[1]) && country()[1] ? country() : COUNTRIES.find((c) => c[1] && digits.startsWith(c[1]));
      $('#country').value = found ? found[0] : 'other';
      if (found) digits = digits.slice(found[1].length);
      phoneHint();
    } else { el.value = el.value.trim().slice(0, 2) === '00' ? '00' + digits : '+' + digits; return; } // still writing the code
  }
  if (country()[0] === 'ET' && digits.length > 9 && digits.startsWith('251')) digits = digits.slice(3); // the code without a +
  digits = digits.slice(0, maxDigits(digits));
  if (el.value !== digits) el.value = digits;
}

// An Ethiopian number has 10 digits with the first 0, or 9 without it.
const maxDigits = (digits) => (country()[0] === 'ET' && digits && digits[0] !== '0' ? 9 : country()[3]);

function phoneOk() {
  const n = $('#phone').value;
  if (!/^\d+$/.test(n)) return false;
  return country()[0] === 'ET' ? /^(0[1-9]\d{8}|[1-9]\d{8})$/.test(n) : n.length >= country()[2] && n.length <= country()[3];
}

// The full number for the order, such as +251912345678. Italy keeps its first 0.
function fullPhone() {
  const [id, code] = country(), n = $('#phone').value;
  return !n ? '' : `+${code}${id === 'IT' || id === 'other' ? n : n.replace(/^0/, '')}`;
}

function orderLines() {
  const d = design(), f = formData(), o = offerFor(d);
  const colour = COLOURS.find((x) => x.id === state.colour);
  const fabric = FABRICS.find((x) => x.id === state.fabric);
  let size = state.size;
  if (size === 'own') {
    size = ['bust', 'waist', 'hips', 'length', 'height'].filter((k) => f[k]).map((k) => `${t('m.' + k)} ${f[k]} cm`).join(', ') || t('b.own');
  }
  return [
    [t('msg.style'), d === BLANK ? t('b.mine') : `${L(d.name)} (${t('cat.' + d.cat)})`],
    fabric && [t('msg.fabric'), L(fabric.name)],
    (colour || !isBlank()) && [t('msg.colour'), colour ? L(colour.name) : t('b.asShown')],
    state.opts && !isBlank() && [t(d.cat === 'family' && changes().length ? 'msg.changesDress' : 'msg.design'), changes().join(' · ') || t('b.asShown')],
    state.trim && [t('msg.trims'), L(TRIMS.find((x) => x.id === state.trim).name)],
    [t('msg.size'), size],
    state.strokes.length && [t('msg.drawing'), t(isBlank() ? 'msg.drawingBlank' : 'msg.drawingYes')],
    o && [t('msg.offer'), L(o.title)],
    f.qty && f.qty !== '1' && [t('msg.qty'), f.qty],
    f.date && [t('msg.date'), f.date],
    f.name && [t('msg.name'), f.name],
    f.phone && [t('msg.phone'), fullPhone()],
    f.notes && [t('msg.notes'), f.notes],
  ].filter(Boolean);
}

function renderPreview() {
  $('#tgHelp').hidden = true; // its link holds the order as it was when it was sent
  $('#bArt').innerHTML = baseHtml();
  if (state.strokes.length) { const c = strokesCanvas(state.strokes); c.className = 'ink'; $('#bArt').append(c); }
  const colour = COLOURS.find((x) => x.id === state.colour), trim = TRIMS.find((x) => x.id === state.trim);
  const tags = isBlank() ? [] : [...changes().map(esc),
    ...(colour ? [`<i style="--sw:${colour.hex}"></i>${esc(L(colour.name))}`] : []),
    ...(trim ? [`<i style="--sw:linear-gradient(90deg,${trim.colours.map((c, i) => `${c} ${i * 33.4}% ${(i + 1) * 33.4}%`).join(',')})"></i>${esc(L(trim.name))}`] : [])];
  $('#bNote').innerHTML = tags.length ? `<b>${t('b.changes')}</b><span class="tags">${tags.map((x) => `<span>${x}</span>`).join('')}</span>${t(changes().length || trim ? 'b.noteSame' : 'b.noteColour')}` : isBlank() && !state.strokes.length ? t('b.blankNote') : '';
  $('#drawOpen').textContent = t(state.strokes.length ? 'd.edit' : 'd.open');
  $('#drawSend').hidden = !state.strokes.length;
  $('#bSummary').innerHTML = orderLines().map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('#sendWa').hidden = !CONTACT.whatsapp;
  $('#sendTg').hidden = !CONTACT.telegram;
}

function message() {
  return `${t('msg.hello')}\n\n` + orderLines().map(([k, v]) => `• ${k}: ${v}`).join('\n');
}

function valid() {
  const f = formData();
  const ok = f.name && f.phone && phoneOk();
  const empty = ok && design() === BLANK && !state.strokes.length && !f.notes;
  $('#bError').textContent = t(empty ? 'b.needIdea' : f.name && f.phone ? (country()[0] === 'ET' ? 'b.badPhoneEt' : 'b.badPhone') : 'b.need');
  $('#bError').hidden = !!ok && !empty;
  if (empty) { $('#drawOpen').focus(); return false; }
  if (!ok) $('#orderForm [name=' + (f.name ? 'phone' : 'name') + ']').focus();
  return ok;
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-on'), 3500);
}

function chooseDesign(id, scroll = true) {
  const d = DESIGNS.find((x) => x.id === id) || BLANK;
  if (id !== state.design) Object.assign(state, { strokes: [], blank: false });
  Object.assign(state, { design: d.id, bCat: d.cat || state.bCat, fabric: d.fabrics[0] || null, colour: null });
  initOpts(d);
  renderBuilder();
  if (scroll) $('#design').scrollIntoView({ behavior: 'smooth' });
}

// ---------- modal ----------
function openModal(id) {
  const d = DESIGNS.find((x) => x.id === id);
  $('#modalArt').innerHTML = pic(d, false);
  $('#modalCat').textContent = catText(d);
  $('#modalTitle').textContent = L(d.name);
  $('#modalPrice').innerHTML = priceHtml(d) + (offerFor(d) ? ` <span class="badge badge--inline">−${offerFor(d).percent}%</span>` : '');
  $('#modalText').textContent = L(d.text);
  $('#modalFabrics').innerHTML = d.fabrics.map((f) => `<li>${esc(L(FABRICS.find((x) => x.id === f).name))}</li>`).join('');
  $('#modalOrder').dataset.order = id;
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
  $('.modal__close').focus();
}
function closeModal() { $('#modal').hidden = true; document.body.style.overflow = ''; }

// ---------- the pencil ----------
const INKS = ['#1f1a1a', '#b3202c', '#c9962e', '#146b70', '#2746a0', '#2f6b4f', '#d46a92', '#6a3d8f', '#ffffff'];
const INK_SIZES = [5, 11, 24];
const tool = { colour: INKS[0], size: INK_SIZES[1], erase: false };
const pad = makePad($('#padInk'), tool, syncPad);
let before = null; // how the drawing was when the pencil opened, for "Cancel"

function syncPad() {
  $('#padUndo').disabled = $('#padClear').disabled = !pad.strokes.length;
  $('#padRedo').disabled = !pad.canRedo;
}
function renderPad() {
  $('#padBase').innerHTML = baseHtml();
  $('#padInks').innerHTML = INKS.map((c) => `<button type="button" class="ink-dot ${!tool.erase && tool.colour === c ? 'is-on' : ''}" data-ink="${c}" style="--sw:${c}" aria-label="${t('d.colour')} ${c}"></button>`).join('') +
    `<label class="ink-dot ink-dot--own ${!tool.erase && !INKS.includes(tool.colour) ? 'is-on' : ''}" title="${t('d.own')}"><input type="color" id="padOwn" value="${tool.colour}" aria-label="${t('d.own')}"></label>`;
  $('#padSizes').innerHTML = INK_SIZES.map((s, i) => `<button type="button" class="ink-size ${tool.size === s ? 'is-on' : ''}" data-inksize="${s}" aria-label="${t('d.size')} ${i + 1}"><i style="width:${5 + i * 6}px;height:${5 + i * 6}px"></i></button>`).join('') +
    `<button type="button" class="size ${tool.erase ? 'is-on' : ''}" data-erase="1">${t('d.erase')}</button>`;
  $('#padBases').hidden = design() === BLANK;
  $('#padBases').innerHTML = [[false, 'd.onDesign'], [true, 'd.blank']].map(([v, k]) => `<button type="button" class="size ${state.blank === v ? 'is-on' : ''}" data-base="${v ? 1 : 0}">${t(k)}</button>`).join('');
}
function openPad() {
  before = { strokes: [...state.strokes], blank: state.blank };
  $('#pad').hidden = false; document.body.style.overflow = 'hidden';
  renderPad(); pad.set(state.strokes); $('#padDone').focus();
}
function closePad(keep) {
  if (keep) { state.strokes = [...pad.strokes]; if (!state.strokes.length) state.blank = false; }
  else Object.assign(state, before);
  $('#pad').hidden = true; document.body.style.overflow = '';
  renderPreview(); $('#drawOpen').focus();
}
// Shares the drawing from a phone, or saves it on a computer.
async function sendDrawing() {
  let blob;
  try { blob = await toPng(baseSrc(), state.strokes); } catch { toast(t('d.fail')); return; }
  const file = new File([blob], 'my-erluck-design.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast(t('d.saved'));
}

// ---------- reveal on scroll ----------
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12 })
  : null;
function observe() {
  document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => (io ? io.observe(el) : el.classList.add('is-in')));
}

// ---------- events ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button, a');
  if (!b) return;
  const ds = b.dataset;
  if (ds.filter) { state.filter = ds.filter; renderChips(); renderGrid(); }
  else if (ds.offer === 'christmas') $('#christmas').scrollIntoView({ behavior: 'smooth' });
  else if (ds.offer) { state.filter = ds.offer; renderChips(); renderGrid(); $('#collection').scrollIntoView({ behavior: 'smooth' }); }
  else if (ds.details) openModal(ds.details);
  else if (ds.order) { closeModal(); chooseDesign(ds.order); }
  else if (ds.bcat) { state.bCat = ds.bcat; renderBuilder(); }
  else if (ds.style) chooseDesign(ds.style, false);
  else if (ds.opt) {
    state.opts[ds.opt] = ds.val;
    // An off-shoulder neckline has no shoulder seam for short sleeves, so pick a matching sleeve.
    if (ds.opt === 'neck' && ds.val === 'off' && state.opts.sleeve === 'short') state.opts.sleeve = 'none';
    renderBuilder();
  }
  else if (ds.place) {
    const p = state.opts.places;
    state.opts.places = p.includes(ds.place) ? p.filter((x) => x !== ds.place) : [...p, ds.place];
    renderBuilder();
  }
  else if (ds.netela) { state.opts.netela = !state.opts.netela; renderBuilder(); }
  else if ('trim' in ds) { state.trim = ds.trim || null; renderBuilder(); }
  else if (ds.fabric) { state.fabric = ds.fabric; renderBuilder(); }
  else if ('colour' in ds) { state.colour = ds.colour || null; renderBuilder(); }
  else if (ds.size) { state.size = ds.size; renderBuilder(); }
  else if (b.id === 'drawOpen') openPad();
  else if (b.id === 'drawSend') sendDrawing();
  else if (ds.ink) { Object.assign(tool, { colour: ds.ink, erase: false }); renderPad(); }
  else if (ds.inksize) { tool.size = +ds.inksize; renderPad(); }
  else if (ds.erase) { tool.erase = !tool.erase; renderPad(); }
  else if (ds.base) { state.blank = ds.base === '1'; renderPad(); }
  else if (b.id === 'padUndo') pad.undo();
  else if (b.id === 'padRedo') pad.redo();
  else if (b.id === 'padClear') pad.clear();
  else if (b.id === 'padDone') closePad(true);
  else if (b.id === 'padCancel') closePad(false);
  else if ('close' in ds) closeModal();
  else if (b.id === 'sendWa') { if (valid()) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message())}`, '_blank', 'noopener'); }
  else if (b.id === 'sendTg') {
    if (!valid()) return;
    copy(message()); toast(t(state.strokes.length ? 'toast.attach' : 'toast.copied'));
    const chat = `${CONTACT.telegram}&text=${encodeURIComponent(message())}`;
    // For clients without the Telegram app: the same chat in Telegram's website.
    $('#tgWeb').href = `https://web.telegram.org/a/#?tgaddr=${encodeURIComponent('tg://resolve?domain=' + chat)}`;
    $('#tgHelp').hidden = false;
    window.open(`https://t.me/${chat.replace('&', '?')}`, '_blank', 'noopener');
  }
  else if (b.id === 'sendCopy') {
    if (!valid()) return;
    const ok = await copy(message());
    toast(ok ? (CONTACT.whatsapp || CONTACT.telegram ? t('toast.copied') : t('toast.copiedNoContact')) : message());
  }
  else if (b.id === 'lang') {
    lang = lang === 'en' ? 'am' : 'en'; localStorage.setItem('erluck-lang', lang); renderAll();
  }
  else if (b.id === 'burger') {
    const open = document.body.classList.toggle('menu-open'); b.setAttribute('aria-expanded', open);
  }
  if (b.closest('#nav')) { document.body.classList.remove('menu-open'); $('#burger').setAttribute('aria-expanded', false); }
});

$('#orderForm').addEventListener('input', (e) => {
  if (e.target.id === 'phone') cleanPhone();
  if (e.target.id === 'country') { phoneHint(); cleanPhone(); }
  renderPreview();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#pad').hidden) closePad(false); else if (!$('#modal').hidden) closeModal();
});
$('#padInks').addEventListener('input', (e) => { if (e.target.id === 'padOwn') Object.assign(tool, { colour: e.target.value, erase: false }); });
$('#padInks').addEventListener('change', (e) => { if (e.target.id === 'padOwn') renderPad(); });
window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 10), { passive: true });

function renderAll() {
  applyText(); renderCountries(); renderOffers(); renderChips(); renderGrid(); renderLooks(); renderFabrics(); renderContact(); renderBuilder();
  observe();
}

// Hero and about pictures
$('#heroArt').innerHTML = photo('images/collection/teal-wedding.webp', 'Teal Bridal Kemis');
$('#heroArt2').innerHTML = photo('images/collection/geometric.webp', 'Colours of Joy');
$('#aboutArt').innerHTML = photo('images/collection/black-gold-couple.webp', 'Black & Gold Couple');
$('#year').textContent = new Date().getFullYear();
showChristmas();
renderAll();
setInterval(tick, 1000);
