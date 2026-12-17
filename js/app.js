import { art } from './illustrations.js';
import { STRINGS } from './i18n.js';
import { CONTACT, CATEGORIES, OFFERS, FABRICS, COLOURS, TRIMS, DESIGNS } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

let lang = localStorage.getItem('erluck-lang') || 'en';
const t = (k) => STRINGS[lang][k] ?? STRINGS.en[k] ?? k;
const L = (o) => (o && (o[lang] ?? o.en)) || '';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- offers ----------
const today = new Date(); today.setHours(0, 0, 0, 0);
const activeOffers = OFFERS.filter((o) => new Date(o.ends + 'T23:59:59') >= today);
const offerFor = (d) => activeOffers.find((o) => o.categories.includes(d.cat));
const daysLeft = (o) => Math.max(0, Math.ceil((new Date(o.ends + 'T23:59:59') - new Date()) / 864e5));

function priceHtml(d) {
  const o = offerFor(d);
  if (d.price == null) return `<span>${t('price.request')}</span>`;
  const fmt = (n) => 'ETB ' + Math.round(n).toLocaleString('en-US');
  if (!o) return `<span>${t('price.from')} ${fmt(d.price)}</span>`;
  return `<s>${fmt(d.price)}</s> <span>${fmt(d.price * (1 - o.percent / 100))}</span>`;
}

// ---------- state ----------
const state = { filter: 'all', bCat: 'cultural', design: DESIGNS[0].id, fabric: null, colour: null, trim: null, size: 'M', opts: null };
const design = () => DESIGNS.find((d) => d.id === state.design);

// ---------- "make it yours": the options a client can change ----------
const figs = (a) => a.figures || [a];
const custFig = (a) => figs(a).find((f) => f.garment === 'dress') || figs(a).find((f) => f.garment === 'shirt');
const GROUPS = {
  dress: { neck: ['round', 'v', 'off'], sleeve: ['long', 'short', 'none'], length: ['maxi', 'midi', 'knee'], skirt: ['aline', 'straight', 'ruffle'] },
  shirt: { sleeve: ['long', 'short'] },
};
const PLACES = { dress: ['hem', 'front', 'waist', 'neck', 'cuffs'], shirt: ['front', 'collar', 'cuffs'] };

function initOpts(d) {
  const f = custFig(d.art);
  state.opts = f ? {
    garment: f.garment, neck: f.neck, sleeve: f.sleeve || 'long', length: f.length, skirt: f.skirt,
    places: [...(f.places || [])], netela: !!f.netela,
  } : null;
  state.trim = null;
}
initOpts(design());

function optionsText() {
  const o = state.opts;
  if (!o) return '';
  const parts = Object.keys(GROUPS[o.garment]).map((g) => t('o.' + o[g]) +
    ((g === 'sleeve' && o[g] !== 'none') || (g === 'neck' && o[g] === 'round') ? ' ' + t('o.' + g).toLowerCase() : ''));
  if (o.garment === 'dress' && o.netela) parts.push(t('o.with'));
  parts.push(o.places.length ? `${t('o.places')}: ${o.places.map((p) => t('pl.' + p).toLowerCase()).join(lang === 'am' ? '፣ ' : ', ')}` : t('msg.noTibeb'));
  return parts.join(' · ');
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
  if (!activeOffers.length) { el.hidden = true; return; }
  el.innerHTML = `<div class="wrap">${activeOffers.map((o) => {
    const n = daysLeft(o);
    const end = new Date(o.ends).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { day: 'numeric', month: 'long' });
    return `<div class="offer reveal">
      <div class="offer__pct"><b>${o.percent}%</b><span>${t('off')}</span></div>
      <div class="offer__text"><h3>${esc(L(o.title))}</h3><p>${esc(L(o.text))}</p></div>
      <div class="offer__meta"><span>${t('offer.until')} ${end}</span><b>${n} ${n === 1 ? t('offer.dayLeft') : t('offer.daysLeft')}</b>
        <button class="btn btn--light btn--small" data-offer="${o.categories[0]}">${t('offer.shop')}</button></div>
    </div>`;
  }).join('')}</div>`;
}

function renderChips() {
  const cats = ['all', ...CATEGORIES.filter((c) => DESIGNS.some((d) => d.cat === c))];
  $('#chips').innerHTML = cats.map((c) =>
    `<button class="chip ${state.filter === c ? 'is-on' : ''}" role="tab" aria-selected="${state.filter === c}" data-filter="${c}">${t('cat.' + c)}</button>`).join('');
}

function renderGrid() {
  const list = DESIGNS.filter((d) => state.filter === 'all' || d.cat === state.filter);
  $('#grid').innerHTML = list.map((d) => {
    const o = offerFor(d);
    return `<article class="card reveal" data-id="${d.id}">
      <button class="card__art" data-details="${d.id}" aria-label="${esc(L(d.name))}">${art(d.art, L(d.name))}
        ${o ? `<span class="badge">−${o.percent}%</span>` : ''}</button>
      <div class="card__body">
        <p class="card__cat">${t('cat.' + d.cat)}</p>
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
  const links = items.map(([k, href, label]) => href
    ? `<a class="contact__item reveal" href="${href}" target="_blank" rel="noopener">${icon(k)}<b>${t('c.' + k)}</b><span>${esc(label)}</span></a>`
    : `<div class="contact__item contact__item--off reveal">${icon(k)}<b>${t('c.' + k)}</b><span>${t('c.soon')}</span></div>`).join('');
  $('#contactGrid').innerHTML = links +
    `<div class="contact__item reveal">${icon('pin')}<b>${t('c.visit')}</b><span>${esc(L(CONTACT.location))}</span></div>
     <div class="contact__item reveal">${icon('clock')}<b>${t('c.hours')}</b><span>${esc(L(CONTACT.hours))}</span></div>`;
}

// ---------- builder ----------
function renderBuilder() {
  const cats = CATEGORIES.filter((c) => DESIGNS.some((d) => d.cat === c));
  $('#bCats').innerHTML = cats.map((c) =>
    `<button type="button" class="chip ${state.bCat === c ? 'is-on' : ''}" data-bcat="${c}">${t('cat.' + c)}</button>`).join('');
  $('#bStyles').innerHTML = DESIGNS.filter((d) => d.cat === state.bCat).map((d) => `
    <button type="button" class="style ${state.design === d.id ? 'is-on' : ''}" data-style="${d.id}">
      ${art(d.art, L(d.name))}<span>${esc(L(d.name))}</span></button>`).join('');
  const d = design();
  const fabrics = [...d.fabrics.map((id) => FABRICS.find((f) => f.id === id)), ...FABRICS.filter((f) => !d.fabrics.includes(f.id))];
  if (!state.fabric || !FABRICS.some((f) => f.id === state.fabric)) state.fabric = d.fabrics[0];
  $('#bFabrics').innerHTML = fabrics.map((f) => `
    <button type="button" class="fab ${state.fabric === f.id ? 'is-on' : ''}" data-fabric="${f.id}">
      <i style="--sw:${f.swatch}"></i>${esc(L(f.name))}${d.fabrics.includes(f.id) ? ' <small>★</small>' : ''}</button>`).join('');
  $('#bColours').innerHTML = [{ id: null, hex: d.art.main || (d.art.figures && d.art.figures[0].main), name: { en: 'As shown', am: 'እንደሚታየው' } }, ...COLOURS].map((c) => `
    <button type="button" class="swatch ${state.colour === c.id ? 'is-on' : ''}" data-colour="${c.id ?? ''}" title="${esc(L(c.name))}">
      <i style="--sw:${c.hex}"></i><span>${esc(L(c.name))}</span></button>`).join('');
  $('#bSizes').innerHTML = [...SIZES, 'own'].map((s) => `
    <button type="button" class="size ${state.size === s ? 'is-on' : ''}" data-size="${s}">${s === 'own' ? t('b.own') : s}</button>`).join('');
  $('#bMeasures').hidden = state.size !== 'own';
  renderOpts();
  const asShown = custFig(d.art)?.trim || (d.art.figures ? d.art.figures[0].trim : d.art.trim);
  $('#bTrims').innerHTML = [{ id: null, colours: asShown, name: { en: t('b.asShown'), am: t('b.asShown') } }, ...TRIMS].map((tr) => `
    <button type="button" class="trim ${state.trim === tr.id ? 'is-on' : ''}" data-trim="${tr.id ?? ''}">
      <i>${tr.colours.map((c) => `<b style="background:${c}"></b>`).join('')}</i>${esc(L(tr.name))}</button>`).join('');
  renderPreview();
}

function renderOpts() {
  const o = state.opts;
  if (!o) { $('#bOpts').innerHTML = `<p class="hint">${t('b.noCustom')}</p>`; return; }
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

function previewSpec() {
  const d = design();
  const c = COLOURS.find((x) => x.id === state.colour);
  const tr = TRIMS.find((x) => x.id === state.trim);
  const o = state.opts;
  const tweak = (f) => {
    const g = { ...f };
    if (c) g.main = c.hex;
    if (tr) g.trim = tr.colours;
    if (o && f.garment === o.garment) {
      Object.assign(g, { sleeve: o.sleeve, places: o.places });
      if (o.garment === 'dress') Object.assign(g, { neck: o.neck, length: o.length, skirt: o.skirt, netela: o.netela });
    }
    return g;
  };
  return d.art.figures ? { ...d.art, figures: d.art.figures.map(tweak) } : tweak(d.art);
}

function formData() {
  const f = new FormData($('#orderForm'));
  return Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v).trim()]));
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
    [t('msg.style'), `${L(d.name)} (${t('cat.' + d.cat)})`],
    [t('msg.fabric'), L(fabric?.name)],
    [t('msg.colour'), colour ? L(colour.name) : (lang === 'am' ? 'እንደሚታየው' : 'As shown')],
    state.opts && [t('msg.design'), optionsText()],
    state.trim && [t('msg.trims'), L(TRIMS.find((x) => x.id === state.trim).name)],
    [t('msg.size'), size],
    o && [t('msg.offer'), L(o.title)],
    f.qty && f.qty !== '1' && [t('msg.qty'), f.qty],
    f.date && [t('msg.date'), f.date],
    f.name && [t('msg.name'), f.name],
    f.phone && [t('msg.phone'), f.phone],
    f.notes && [t('msg.notes'), f.notes],
  ].filter(Boolean);
}

function renderPreview() {
  $('#bArt').innerHTML = art(previewSpec(), L(design().name));
  $('#bSummary').innerHTML = orderLines().map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('#sendWa').hidden = !CONTACT.whatsapp;
  $('#sendTg').hidden = !CONTACT.telegram;
}

function message() {
  return `${t('msg.hello')}\n\n` + orderLines().map(([k, v]) => `• ${k}: ${v}`).join('\n');
}

function valid() {
  const f = formData();
  const ok = f.name && f.phone;
  $('#bError').hidden = !!ok;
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
  const d = DESIGNS.find((x) => x.id === id);
  Object.assign(state, { design: id, bCat: d.cat, fabric: d.fabrics[0], colour: null });
  initOpts(d);
  renderBuilder();
  if (scroll) $('#design').scrollIntoView({ behavior: 'smooth' });
}

// ---------- modal ----------
function openModal(id) {
  const d = DESIGNS.find((x) => x.id === id);
  $('#modalArt').innerHTML = art(d.art, L(d.name));
  $('#modalCat').textContent = t('cat.' + d.cat);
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
  else if (ds.offer) { state.filter = ds.offer; renderChips(); renderGrid(); $('#collection').scrollIntoView({ behavior: 'smooth' }); }
  else if (ds.details) openModal(ds.details);
  else if (ds.order) { closeModal(); chooseDesign(ds.order); }
  else if (ds.bcat) { state.bCat = ds.bcat; chooseDesign(DESIGNS.find((d) => d.cat === ds.bcat).id, false); }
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
  else if ('close' in ds) closeModal();
  else if (b.id === 'sendWa') { if (valid()) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message())}`, '_blank', 'noopener'); }
  else if (b.id === 'sendTg') {
    if (!valid()) return;
    await copy(message()); toast(t('toast.copied'));
    window.open(`https://t.me/${CONTACT.telegram}`, '_blank', 'noopener');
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

$('#orderForm').addEventListener('input', renderPreview);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 10), { passive: true });

function renderAll() {
  applyText(); renderOffers(); renderChips(); renderGrid(); renderFabrics(); renderContact(); renderBuilder();
  observe();
}

// Hero and about pictures
$('#heroArt').innerHTML = art(DESIGNS.find((d) => d.id === 'tibeb-grace').art, 'Tibeb Grace');
$('#heroArt2').innerHTML = art(DESIGNS.find((d) => d.id === 'blush-shoulder').art, 'Blush Off-Shoulder');
$('#aboutArt').innerHTML = art(DESIGNS.find((d) => d.id === 'cocoa-family').art, 'Cocoa Couple Set');
$('#year').textContent = new Date().getFullYear();
renderAll();
