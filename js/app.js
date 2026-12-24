import { STRINGS } from './i18n.js';
import { SHOP_URL, CONTACT, COUNTRIES, CATEGORIES, OFFERS, FABRICS, COLOURS, TRIMS, DESIGNS, LOOKS } from './data.js';
import { makePad, itemsCanvas, withStamp, wallOf, toPng } from './pencil.js';
import { SHAPES, shapeOf, drawShape } from './shapes.js';
import { TILETS, tiletOf, tiletPiece } from './tilet.js';
import { recoloured } from './recolour.js';
import { packDesign, readDesign } from './link.js';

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
// To see another day on this computer, open the local site with ?date=2027-01-10 at the end.
const testDay = location.hostname === 'localhost' && new URLSearchParams(location.search).get('date');
const shift = (testDay && new Date(testDay.length > 10 ? testDay : testDay + 'T12:00:00+03:00') - Date.now()) || 0;
const now = () => Date.now() + shift;
const startOf = (day) => new Date(day + 'T00:00:00+03:00').getTime(); // days begin and end in Addis Ababa
const endOf = (day) => startOf(day) + 864e5;
const running = () => OFFERS.filter((o) => (!o.starts || startOf(o.starts) <= now()) && endOf(o.ends) > now());
const isLate = (o) => !!o.orderBy && endOf(o.orderBy) <= now();
const offersKey = () => running().map((o) => o.id + isLate(o)).join(); // changes when an offer starts, ends or gets late
const offerTitle = (o) => L(o.title).replace('{percent}', o.percent);
const dayText = (day) => new Date(day).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
let activeOffers = running(), shownOffers = offersKey();
const offerFor = (d) => activeOffers.find((o) => o.categories.includes(d.cat));
const timeLeft = (o) => {
  const s = Math.max(0, Math.floor((endOf(o.ends) - now()) / 1000));
  return [['days', Math.floor(s / 86400)], ['hours', Math.floor(s / 3600) % 24], ['mins', Math.floor(s / 60) % 60], ['secs', s % 60]];
};

function priceHtml(d) {
  const o = offerFor(d);
  if (d.price == null) return `<span>${t('price.request')}</span>`;
  const fmt = (n) => 'ETB ' + Math.round(n).toLocaleString('en-US');
  if (!o) return `<span>${t('price.from')} ${fmt(d.price)}</span>`;
  return `<s>${fmt(d.price)}</s> <span>${fmt(d.price * (1 - o.percent / 100))}</span>`;
}

// ---------- the portfolio demo on GitHub ----------
// To see it on this computer, open the local site with ?demo at the end.
const local = location.hostname === 'localhost' && location.search.includes('demo');
const DEMO = (!!SHOP_URL && location.hostname.endsWith('.github.io')) || local;
if (DEMO) {
  document.querySelectorAll('[data-shop]').forEach((a) => { a.href = SHOP_URL || '#'; a.hidden = false; });
  $('#demo').hidden = false;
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
  document.querySelectorAll('[data-i18n-label]').forEach((el) => { el.title = t(el.dataset.i18nLabel); el.setAttribute('aria-label', el.title); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  $('#lang').textContent = lang === 'en' ? 'አማ' : 'EN';
}

function renderOffers() {
  const el = $('#offers');
  el.hidden = $('.nav a[href="#offers"]').hidden = !activeOffers.length;
  if (el.hidden) return;
  el.innerHTML = `<div class="wrap">${activeOffers.map((o) => {
    const by = o.orderBy ? `<p class="offer__by">${esc(t(isLate(o) ? 'offer.late' : 'offer.by').replace('{day}', dayText(o.orderBy)))}</p>` : '';
    return `<div class="offer reveal">
      <div class="offer__pct"><b>${o.percent}%</b><span>${t('off')}</span></div>
      <div class="offer__text"><h3>${esc(offerTitle(o))}</h3><p>${esc(L(o.text))}</p>${by}</div>
      <div class="offer__meta"><span>${t('offer.endsIn')}</span>
        <div class="count" role="timer" data-count="${o.id}">${timeLeft(o).map(([k, v]) => `<span><b data-unit="${k}">${v}</b><small>${t('offer.' + k)}</small></span>`).join('')}</div>
        <span>${t('offer.until')} ${dayText(o.ends)}</span>
        <button class="btn btn--light btn--small" data-offer="${o.categories.includes('christmas') ? 'christmas' : 'offer'}">${t('offer.shop')}</button></div>
    </div>`;
  }).join('')}</div>`;
}

// Runs every second. When an offer starts or ends, its banner, prices and the Christmas section change by themselves.
function tick() {
  if (offersKey() !== shownOffers) {
    activeOffers = running(); shownOffers = offersKey();
    if (state.filter === 'offer') state.filter = 'all';
    showChristmas(); renderAll(); return;
  }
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

const inOffer = (d) => d.cat !== 'christmas' && !!offerFor(d);
function renderChips() {
  const cats = ['all', ...(DESIGNS.some(inOffer) ? ['offer'] : []), ...SHOWN.filter((c) => DESIGNS.some((d) => d.cat === c))];
  $('#chips').innerHTML = cats.map((c) =>
    `<button class="chip ${state.filter === c ? 'is-on' : ''}" role="tab" aria-selected="${state.filter === c}" data-filter="${c}">${t('cat.' + c)}</button>`).join('');
}

function renderGrid() {
  const list = DESIGNS.filter((d) => d.cat !== 'christmas' && (state.filter === 'all' || (state.filter === 'offer' ? inOffer(d) : d.cat === state.filter)));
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
  const items = DEMO ? [] : [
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
    ...designLines(),
    state.strokes.length && [t('msg.drawing'), t(designLink() ? 'msg.drawingLink' : 'msg.drawingYes')],
    o && [t('msg.offer'), offerTitle(o)],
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
  if (state.strokes.length) { const c = itemsCanvas(state.strokes, wall(renderPreview)); c.className = 'ink'; $('#bArt').append(c); }
  const colour = COLOURS.find((x) => x.id === state.colour), trim = TRIMS.find((x) => x.id === state.trim);
  const tags = isBlank() ? [] : [...changes().map(esc),
    ...(colour ? [`<i style="--sw:${colour.hex}"></i>${esc(L(colour.name))}`] : []),
    ...(trim ? [`<i style="--sw:linear-gradient(90deg,${trim.colours.map((c, i) => `${c} ${i * 33.4}% ${(i + 1) * 33.4}%`).join(',')})"></i>${esc(L(trim.name))}`] : [])];
  $('#bNote').innerHTML = tags.length ? `<b>${t('b.changes')}</b><span class="tags">${tags.map((x) => `<span>${x}</span>`).join('')}</span>${t(changes().length || trim ? 'b.noteSame' : 'b.noteColour')}` : isBlank() && !state.strokes.length ? t('b.blankNote') : '';
  $('#drawOpen').textContent = t(state.strokes.length ? 'd.edit' : 'd.open');
  $('#drawSend').hidden = !state.strokes.length;
  $('#drawCopy').hidden = !state.strokes.length || !canCopyPicture;
  if (!$('#view').hidden) renderView();
  $('#bSummary').innerHTML = orderLines().map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('#sendWa').hidden = DEMO || !CONTACT.whatsapp;
  $('#sendTg').hidden = DEMO || !CONTACT.telegram;
  $('#sendCopy').hidden = DEMO;
}

// Telegram's page refuses an address longer than about 4096 letters, and one Amharic letter counts as 9.
const ROOM = 3950;
const long = (text) => encodeURIComponent(text).length;

// The design as a link. Whoever opens it sees the same picture. The more room there is, the finer the lines.
function designLink(room = ROOM) {
  const page = `${location.origin}${location.pathname}#d=`;
  const text = state.strokes.length ? packDesign(state, (x) => long(page + x) <= room) : '';
  return text && page + text;
}
const linkText = (link) => (link ? `\n\n${t('msg.link')}\n${link}` : '');

function message() {
  const text = `${t('msg.hello')}\n\n` + orderLines().map(([k, v]) => `• ${k}: ${v}`).join('\n');
  const label = long(linkText('.'));
  return text + linkText(designLink(ROOM - long(text) - label) || designLink(ROOM - long(t('msg.hello') + t('msg.short')) - label));
}
// What the Telegram link carries. When the whole order is too long, the design goes first and the client pastes the rest.
function telegramText() {
  const all = message();
  if (long(all) <= ROOM) return all;
  return `${t('msg.hello')} ${t('msg.short')}` + linkText(designLink(ROOM - long(t('msg.hello') + t('msg.short')) - long(linkText('.')) - 10));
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

// ---------- the design pad ----------
const INKS = ['#1f1a1a', '#b3202c', '#c9962e', '#146b70', '#2746a0', '#2f6b4f', '#d46a92', '#6a3d8f', '#ffffff'];
const INK_SIZES = [5, 11, 24];
// Colours for the ready shapes: the fabric colours and a few more.
const CLOTHS = [...COLOURS,
  { id: 'gold', hex: '#c9a24a', name: { en: 'Gold', am: 'ወርቃማ' } }, { id: 'red', hex: '#a3242f', name: { en: 'Red', am: 'ቀይ' } },
  { id: 'teal', hex: '#146b70', name: { en: 'Teal', am: 'ቱርኩዊዝ' } }, { id: 'black', hex: '#1f1a1a', name: { en: 'Black', am: 'ጥቁር' } }];
const TOOLS = [
  ['pencil', '<path d="M4 20l1-4L16 5l3 3L8 19z"/>'],
  ['shape', '<path d="M8 4L3 8l2 3 2-1v10h10V10l2 1 2-3-5-4a4 4 0 0 1-8 0z"/>'],
  ['tilet', '<path d="M3 6h18M3 18h18M7.5 8.5L11 12l-3.5 3.5L4 12zM16.5 8.5L20 12l-3.5 3.5L13 12z"/>'],
  ['cut', '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.6L20 17M8.2 16.4L20 7"/>'],
];
const SPOTS = ['neck', 'chest', 'waist', 'cuffs', 'hem'];
const tool = { mode: 'pencil', colour: INKS[0], size: INK_SIZES[1], erase: false, cloth: COLOURS[0].hex, tilet: TILETS[0].id, trim: TRIMS[0].id };
let sliding = false;
const pad = makePad($('#padInk'), tool, syncPad);
let before = null; // how the drawing was when the pad opened, for "Cancel"

const threads = () => TRIMS.find((x) => x.id === tool.trim).colours;
// The wall behind the dress, for the parts that are cut away.
function wall(done) { return isBlank() ? null : wallOf(design().photo, done); }
function padWall() { pad.wall = wall(padWall) || null; }

function inkColour(c, again) {
  if (tool.mode !== 'shape') { Object.assign(tool, { colour: c, erase: false }); return; }
  tool.cloth = c;
  if (again || pickLastShape()) pad.change({ colour: c }, again);
}

// When nothing is picked, a new colour goes to the shape the client touched last. So a tap always does something.
let lastShape = null;
function pickLastShape() {
  if (pad.picked) return pad.picked;
  const all = pad.strokes.filter((s) => s.stamp === 'shape'), s = all.includes(lastShape) ? lastShape : all.at(-1);
  if (s) pad.pick(s);
  return s;
}

const hasGroup = (items, g) => items.some((s) => s.stamp === 'shape' && shapeOf(s.id).group === g);
// Only a top on the mannequin, such as a T-shirt: its lower edge is the hem.
const topOnly = (items) => isBlank() && hasGroup(items, 'top') && !hasGroup(items, 'skirt');

// Where a tilet goes. It follows the shapes the client has chosen. On a photo it is a first guess, ready to be moved.
function spotFor(place, items) {
  const find = (g) => { const s = items.filter((x) => x.stamp === 'shape' && shapeOf(x.id).group === g).pop(); return s && { s, o: shapeOf(s.id), kx: s.w / (shapeOf(s.id).box[2] - shapeOf(s.id).box[0]), ky: s.h / (shapeOf(s.id).box[3] - shapeOf(s.id).box[1]) }; };
  // From the shape's own measures to where the shape is now.
  const on = (f, x, y) => { const [l, a, r, b] = f.o.box; return { x: f.s.x + (x - (l + r) / 2) * f.kx, y: f.s.y + (y - (a + b) / 2) * f.ky }; };
  const free = isBlank(), top = find('top'), sleeve = find('sleeve'), skirt = find('skirt');
  if (place === 'hem') {
    if (skirt?.o.hem) {
      const [l, r, curve, taper] = skirt.o.hem, h = 70;
      return { ...on(skirt, 450, skirt.o.box[3] - h / 2 - curve / 2 - 4), w: (r - l) * skirt.kx, h, curve, taper };
    }
    if (topOnly(items)) return { x: 450, y: 452, w: 184, h: 36, curve: 10 };
    return free ? { x: 450, y: 684, w: 232, h: 44, curve: 6 } : { x: 450, y: 1000, w: ['suits', 'trousers'].includes(design().cat) ? 250 : 440, h: 70, curve: 16 };
  }
  if (place === 'waist' && topOnly(items)) return { x: 450, y: 408, w: 188, h: 34, curve: 8 };
  if (place === 'waist') return top || skirt || free ? { x: 450, y: 460, w: 184, h: 38, curve: 10 } : { x: 450, y: 420, w: 210, h: 40, curve: 8 };
  if (place === 'chest') return { x: 450, y: 345, w: 192, h: 46, curve: 6 };
  if (place === 'cuffs') {
    if (sleeve) { const [x, y, w, h, a] = sleeve.o.cuff; return { ...on(sleeve, x, y), w: w * sleeve.kx, h, angle: a * Math.PI / 180, pair: true }; }
    return free ? { x: 334, y: 262, w: 40, h: 60, pair: true } : { x: 262, y: 540, w: 80, h: 50, angle: 0.14, pair: true };
  }
  if (top?.o.id === 'top-v') return { ...on(top, 412, 270), w: 136, h: 26, angle: 1.164, pair: true };
  if (top?.o.id === 'top-square') return { ...on(top, 450, 302), w: 126, h: 28 };
  if (top?.o.id === 'top-off') return { ...on(top, 450, 297), w: 292, h: 40, curve: 28 };
  return top || free ? { x: 450, y: 243, w: 126, h: 28, curve: 50 } : { x: 450, y: 250, w: 160, h: 34, curve: 46 };
}

function tiletStamp(id, place, items, trim = tool.trim) {
  const p = tiletOf(id), s = { angle: 0, curve: 0, taper: 1, pair: false, ...spotFor(place, items) };
  if (p.one) { // a single cross keeps its own form
    const h = place === 'chest' ? (id === 'longcross' ? 180 : 125) : Math.max(56, s.h);
    Object.assign(s, { h, w: h * p.w / p.h, curve: 0, taper: 1, angle: 0 });
  }
  return { stamp: 'tilet', level: 5, id, trim, colours: TRIMS.find((x) => x.id === trim).colours, place, auto: true, ...s, x0: s.x, y0: s.y };
}

function useShape(id) {
  const o = shapeOf(id), [l, a, r, b] = o.box;
  let list = pad.strokes;
  // One top, one pair of sleeves and one skirt: another one takes its place.
  const old = ['top', 'sleeve', 'skirt'].includes(o.group) && list.find((s) => s.stamp === 'shape' && shapeOf(s.id).group === o.group);
  if (old?.id === id) { pad.pick(old); return; }
  const more = o.flat || o.group === 'extra' ? list.filter((s) => s.id === id).length * 24 : 0; // not exactly over the last one
  const s = { stamp: 'shape', level: o.level, id, colour: old ? old.colour : tool.cloth, x: (l + r) / 2 + more, y: (a + b) / 2 + more, w: r - l, h: b - a, angle: 0, pair: false };
  // A new skirt must not take the tilets from the lower edge of the top. They stay on the top.
  if (o.group === 'skirt' && topOnly(list)) {
    const waist = list.some((x) => x.stamp === 'tilet' && x.place === 'waist');
    list = list.map((x) => (x.stamp === 'tilet' && ['hem', 'waist'].includes(x.place) ? { ...x, auto: false, place: x.place === 'hem' && waist ? null : 'waist' } : x));
  }
  list = old ? list.map((x) => (x === old ? s : x)) : withStamp(list, s);
  // Tilets the client has not moved go to the edge of the new shape.
  list = list.map((x) => (x.stamp === 'tilet' && x.auto ? { ...tiletStamp(x.id, x.place, list, x.trim) } : x));
  pad.commit(list, s);
}

// A picked tilet gets the new pattern. When no tilet is picked, the pattern is added as a new tilet.
function useTilet(id) {
  tool.tilet = id;
  const s = pad.picked, list = pad.strokes;
  if (s) {
    const same = !tiletOf(id).one && !tiletOf(s.id).one;
    const n = same ? { ...s, id } : { ...tiletStamp(id, s.place || 'chest', list, s.trim), ...(s.auto ? {} : { x: s.x, y: s.y, auto: false, place: s.place, pair: s.pair }) };
    pad.commit(list.map((x) => (x === s ? n : x)), n);
  } else addTilet();
}

// One more tilet, in the next empty place. When every place is used, it goes on the middle of the picture.
function addTilet() {
  likePicked();
  const list = pad.strokes, used = list.filter((s) => s.stamp === 'tilet').map((s) => s.place);
  const free = (tiletOf(tool.tilet).one ? ['chest'] : topOnly(list) ? ['chest', 'hem', 'neck', 'cuffs', 'waist'] : ['hem', 'chest', 'waist', 'cuffs', 'neck']).find((p) => !used.includes(p));
  if (free) { usePlace(free); return; }
  const more = list.filter((s) => s.stamp === 'tilet' && !s.place).length % 8 * 40;
  const s = { ...tiletStamp(tool.tilet, 'chest', list), place: null, auto: false, y: 560 + more };
  pad.commit(withStamp(list, s), s);
}

// A new tilet starts with the pattern and threads of the picked one.
function likePicked() { if (pad.picked) Object.assign(tool, { tilet: pad.picked.id, trim: pad.picked.trim }); }

function usePlace(place) {
  likePicked();
  const list = pad.strokes, old = list.find((s) => s.stamp === 'tilet' && s.place === place);
  if (old) { pad.pick(old); return; }
  const s = tiletStamp(tool.tilet, place, list);
  pad.commit(withStamp(list, s), s);
}

// The shapes, tilets and cuts in words, for the order.
function designLines() {
  const all = state.strokes, sep = lang === 'am' ? '፣ ' : ', ', unique = (a) => [...new Set(a)].join('; ');
  const shapes = all.filter((s) => s.stamp === 'shape').map((s) => { const c = CLOTHS.find((x) => x.hex === s.colour); return `${L(shapeOf(s.id).name)} (${c ? L(c.name) : t('d.ownColour')})`; });
  const tilets = all.filter((s) => s.stamp === 'tilet').map((s) => `${L(tiletOf(s.id).name)}${sep}${L(TRIMS.find((x) => x.id === s.trim).name)}: ${s.place ? t('pl.' + s.place) : t('msg.seeDrawing')}`);
  return [
    shapes.length && [t('msg.shapes'), unique(shapes)],
    tilets.length && [t('msg.tilets'), unique(tilets)],
    !isBlank() && all.some((s) => s.cut) && [t('msg.cuts'), t('msg.cutsYes')],
  ].filter(Boolean);
}

function syncPad() {
  if (pad.picked?.stamp === 'shape') lastShape = pad.picked;
  $('#padUndo').disabled = !pad.canUndo;
  $('#padClear').disabled = !pad.strokes.length;
  $('#padRedo').disabled = !pad.canRedo;
  if (!sliding) renderPanel();
}

const pictures = new Map(); // the small pictures on the buttons
function thumb(key, w, h, draw) {
  if (!pictures.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); pictures.set(key, c.toDataURL()); }
  return `<img src="${pictures.get(key)}" alt="" width="${w / 2}" height="${h / 2}">`;
}
const shapeThumb = (o) => thumb('s' + o.id, 104, 104, (x) => {
  const w = o.box[2] - o.box[0], h = o.box[3] - o.box[1], k = 92 / Math.max(w, h);
  x.translate(52, 52); x.scale(k, k); drawShape(x, o.id, '#fbf7ef', w, o.id === 'line' ? 22 : h);
});
const tiletThumb = (p) => thumb('t' + p.id + tool.trim, p.one ? 88 : 168, 88, (x) => {
  const h = p.one ? 84 : 72, w = p.one ? h * p.w / p.h : 168;
  x.imageSmoothingQuality = 'high'; x.drawImage(tiletPiece(p.id, threads(), p.one ? p.w * 5 : 336, p.one ? p.h * 5 : 144), ((p.one ? 88 : 168) - w) / 2, (88 - h) / 2, w, h);
});

const dots = (list, on) => list.map(([c, name]) => `<button type="button" class="ink-dot ${on === c ? 'is-on' : ''}" data-ink="${c}" style="--sw:${c}" title="${esc(name)}" aria-label="${esc(name)}"></button>`).join('') +
  `<label class="ink-dot ink-dot--own ${on && !list.some(([c]) => c === on) ? 'is-on' : ''}" title="${t('d.own')}"><input type="color" id="padOwn" value="${on || '#6b1e2e'}" aria-label="${t('d.own')}"></label>`;
const pickButton = (on, data, text) => `<button type="button" class="size ${on ? 'is-on' : ''}" ${data} aria-pressed="${!!on}">${text}</button>`;

function renderPanel() {
  const el = $('#padPanel'), at = [...el.querySelectorAll('[data-keep]')].map((x) => [x.dataset.keep, x.scrollLeft]);
  const s = pad.picked, m = tool.mode;
  const twoSides = s && (s.stamp === 'tilet' || shapeOf(s.id).flat) ? pickButton(s.pair, 'data-pair="1"', t('d.both')) : '';
  const isCloth = (x) => x.stamp === 'shape' && ['top', 'sleeve', 'skirt'].includes(shapeOf(x.id).group);
  const all = s && isCloth(s) && pad.strokes.some((x) => isCloth(x) && x.colour !== s.colour) ? pickButton(false, 'data-same="1"', t('d.same')) : '';
  const remove = s ? `<button type="button" class="size size--remove" data-remove="1">${t('d.remove')}</button>` : '';
  if (m === 'pencil') {
    el.innerHTML = `<div class="pad__row">${dots(INKS.map((c) => [c, `${t('d.colour')} ${c}`]), tool.erase ? null : tool.colour)}</div>
      <div class="pad__row">${INK_SIZES.map((z, i) => `<button type="button" class="ink-size ${tool.size === z ? 'is-on' : ''}" data-inksize="${z}" aria-label="${t('d.size')} ${i + 1}"><i style="width:${5 + i * 6}px;height:${5 + i * 6}px"></i></button>`).join('')}
      ${pickButton(tool.erase, 'data-erase="1"', t('d.erase'))}</div>`;
  } else if (m === 'shape') {
    const used = pad.strokes.filter((x) => x.stamp === 'shape').map((x) => x.id);
    el.innerHTML = `<div class="pad__scroll" data-keep="shapes">${SHAPES.map((o) => `<button type="button" class="tile ${s?.id === o.id ? 'is-on' : used.includes(o.id) ? 'is-used' : ''}" data-shape="${o.id}">${shapeThumb(o)}<span>${esc(L(o.name))}</span></button>`).join('')}</div>
      <div class="pad__scroll" data-keep="cloths">${dots(CLOTHS.map((c) => [c.hex, L(c.name)]), s ? s.colour : tool.cloth)}</div>
      <div class="pad__row pad__row--low">${s ? twoSides + all + remove : `<span class="pad__hint">${t(used.length ? 'd.tapHint' : 'd.shapeHint')}</span>`}</div>`;
  } else if (m === 'tilet') {
    const has = pad.strokes.filter((x) => x.stamp === 'tilet'), id = s ? s.id : tool.tilet;
    const now = !has.length ? t('d.tiletHint') : !s ? t('d.tiletMore') : `${t('d.tiletNow')}${s.place ? ': ' + t('pl.' + s.place) : ''}`;
    el.innerHTML = `<div class="pad__row pad__now"><span class="pad__hint" aria-live="polite">${now}</span>${s ? `<button type="button" class="size size--add" data-addtilet="1">${t('d.addTilet')}</button>` : ''}</div>
      <div class="pad__scroll" data-keep="tilets">${TILETS.map((p) => `<button type="button" class="tile tile--tilet ${id === p.id ? 'is-on' : ''}" data-tilet="${p.id}">${tiletThumb(p)}<span>${esc(L(p.name))}</span></button>`).join('')}</div>
      <div class="pad__scroll" data-keep="threads">${TRIMS.map((x) => `<button type="button" class="threads ${(s ? s.trim : tool.trim) === x.id ? 'is-on' : ''}" data-threads="${x.id}" title="${esc(L(x.name))}" aria-label="${esc(L(x.name))}">${x.colours.map((c) => `<i style="background:${c}"></i>`).join('')}</button>`).join('')}</div>
      <div class="pad__scroll" data-keep="spots">${SPOTS.map((p) => { const on = has.some((x) => x.place === p); return pickButton(on, `data-spot="${p}"`, (on ? '' : '+ ') + t('pl.' + p)); }).join('')}</div>
      <div class="pad__row pad__row--low">${s ? `${tiletOf(s.id).one ? '' : `<label class="curve"><span>${t('d.curve')}</span><input type="range" id="padCurve" min="-120" max="120" step="2" value="${Math.round(s.curve || 0)}"></label>`}${twoSides}${remove}` : ''}</div>`;
  } else el.innerHTML = `<p class="pad__hint">${t(isBlank() ? 'd.cutHintBlank' : 'd.cutHint')}</p>`;
  for (const [k, x] of at) { const row = el.querySelector(`[data-keep="${k}"]`); if (row) row.scrollLeft = x; }
}
function renderPad() {
  $('#padBase').innerHTML = baseHtml();
  $('#padInk').classList.toggle('is-hand', tool.mode === 'shape' || tool.mode === 'tilet');
  $('#padTabs').innerHTML = TOOLS.map(([id, d]) => `<button type="button" role="tab" class="tab ${tool.mode === id ? 'is-on' : ''}" aria-selected="${tool.mode === id}" data-tool="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${t('d.t.' + id)}</button>`).join('');
  $('#padBases').hidden = design() === BLANK || tool.mode === 'tilet' || tool.mode === 'cut';
  $('#padBases').innerHTML = [[false, 'd.onDesign'], [true, 'd.blank']].map(([v, k]) => pickButton(state.blank === v, `data-base="${v ? 1 : 0}"`, t(k))).join('');
  renderPanel();
  pad.repaint(); // the panel can change the size of the picture
}
function openPad() {
  before = { strokes: [...state.strokes], blank: state.blank };
  sliding = false;
  tool.mode = 'pencil'; tool.erase = false;
  $('#pad').hidden = false; document.body.style.overflow = 'hidden';
  pad.set(state.strokes); padWall(); renderPad(); $('#padDone').focus();
}
function closePad(keep) {
  if (keep) { state.strokes = [...pad.strokes]; if (!state.strokes.length) state.blank = false; }
  else Object.assign(state, before);
  $('#pad').hidden = true; document.body.style.overflow = '';
  renderPreview(); $('#drawOpen').focus();
}
// ---------- a design opened from a link in an order ----------
function renderView() {
  $('#viewArt').innerHTML = $('#bArt').innerHTML;
  const from = $('#bArt canvas');
  if (from) { const c = itemsCanvas(state.strokes, wall(renderPreview)); c.className = 'ink'; $('#viewArt canvas').replaceWith(c); }
  const colour = COLOURS.find((x) => x.id === state.colour), d = design();
  $('#viewText').innerHTML = [[t('msg.style'), d === BLANK || state.blank ? t('b.mine') : L(d.name)], !isBlank() && colour && [t('msg.colour'), L(colour.name)], ...designLines()]
    .filter(Boolean).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
}
function openLink() {
  if (!location.hash.startsWith('#d=')) return;
  const got = readDesign(location.hash.slice(3));
  history.replaceState(null, '', location.pathname + location.search);
  if (!got) { toast(t('v.bad')); return; }
  if (!$('#pad').hidden) closePad(false);
  closeModal();
  chooseDesign(got.design, false);
  Object.assign(state, { colour: got.colour, blank: got.blank, strokes: got.strokes });
  $('#view').hidden = false; document.body.style.overflow = 'hidden';
  renderBuilder();
  $('#viewClose').focus({ preventScroll: true }); $('#view').scrollTop = 0;
}
function closeView(edit) {
  $('#view').hidden = true; document.body.style.overflow = '';
  if (edit) $('#design').scrollIntoView({ behavior: 'smooth' });
}

const drawingPng = () => toPng(baseSrc(), state.strokes, wall(() => {}));
const canCopyPicture = !!(navigator.clipboard?.write && window.ClipboardItem);
// Copies the picture, to paste it in a chat.
async function copyDrawing() {
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': drawingPng() })]); toast(t('d.copied')); } catch { toast(t('d.noCopy')); }
}

// Shares the drawing from a phone, or saves it on a computer.
async function sendDrawing() {
  let blob;
  try { blob = await drawingPng(); } catch { toast(t('d.fail')); return; }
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
  else if (b.id === 'drawSend' || b.id === 'viewSave') sendDrawing();
  else if (b.id === 'drawCopy') copyDrawing();
  else if (b.id === 'viewClose') closeView(false);
  else if (b.id === 'viewEdit') closeView(true);
  else if (ds.tool) { tool.mode = ds.tool; pad.unpick(); renderPad(); }
  else if (ds.shape) useShape(ds.shape);
  else if (ds.tilet) useTilet(ds.tilet);
  else if (ds.spot) usePlace(ds.spot);
  else if (ds.addtilet) addTilet();
  else if (ds.threads) { tool.trim = ds.threads; if (pad.picked) pad.change({ colours: threads(), trim: tool.trim }); else renderPad(); }
  else if (ds.pair) {
    const s = pad.picked, near = Math.abs(s.x - 450) < 60 && !s.pair; // in the middle the two would cover each other
    pad.change({ pair: !s.pair, auto: false, ...(near ? { x: 280 } : {}) });
  }
  else if (ds.same) {
    const c = pad.picked.colour, list = pad.strokes.map((x) => (x.stamp === 'shape' && ['top', 'sleeve', 'skirt'].includes(shapeOf(x.id).group) ? { ...x, colour: c } : x));
    pad.commit(list, list[pad.strokes.indexOf(pad.picked)]);
  }
  else if (ds.remove) pad.remove();
  else if (ds.ink) { inkColour(ds.ink); renderPad(); }
  else if (ds.inksize) { tool.size = +ds.inksize; renderPad(); }
  else if (ds.erase) { tool.erase = !tool.erase; renderPad(); }
  else if (ds.base) { state.blank = ds.base === '1'; padWall(); renderPad(); }
  else if (b.id === 'padUndo') pad.undo();
  else if (b.id === 'padRedo') pad.redo();
  else if (b.id === 'padClear') pad.clear();
  else if (b.id === 'padDone') closePad(true);
  else if (b.id === 'padCancel') closePad(false);
  else if ('close' in ds) closeModal();
  else if (b.id === 'sendWa') { if (valid()) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message())}`, '_blank', 'noopener'); }
  else if (b.id === 'sendTg') {
    if (!valid()) return;
    const all = message(), text = telegramText();
    copy(all); toast(t(text !== all ? 'toast.paste' : state.strokes.length ? (all.includes('#d=') ? 'toast.link' : 'toast.attach') : 'toast.copied'));
    const chat = `${CONTACT.telegram}&text=${encodeURIComponent(text)}`;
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
  if (!$('#pad').hidden && pad.picked && e.target.id !== 'padCurve') {
    const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key], s = pad.picked;
    if (step) { e.preventDefault(); pad.change({ x: s.x + step[0], y: s.y + step[1], auto: false }, e.repeat); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); pad.remove(); return; }
  }
  if (e.key !== 'Escape') return;
  if (!$('#view').hidden) closeView(false); else if (!$('#pad').hidden) closePad(false); else if (!$('#modal').hidden) closeModal();
});
// The colour picker and the curve slider change the design while they move. The panel is drawn again when they stop.
$('#padPanel').addEventListener('input', (e) => {
  if (e.target.id === 'padOwn') inkColour(e.target.value, sliding);
  else if (e.target.id === 'padCurve') { const again = sliding; sliding = true; pad.change({ curve: +e.target.value, auto: false }, again); }
  else return;
  sliding = true;
});
$('#padPanel').addEventListener('change', () => { sliding = false; renderPad(); });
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
openLink();
window.addEventListener('hashchange', openLink);
setInterval(tick, 1000);
