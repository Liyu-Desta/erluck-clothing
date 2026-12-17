# ERLuck Clothing — website

A website for **ERLuck Clothing**, a made-to-measure fashion studio in Addis Ababa.
Clients can browse the collection, see current offers, design their own outfit
(start from one of her designs and change the neckline, sleeves, length, skirt shape, where the tibeb goes and its colours; then fabric, colour and size) and send the order straight to ERLuck on WhatsApp or Telegram.

- English and Amharic (button at the top)
- Works on phones and computers
- No build step and no libraries: plain HTML, CSS and JavaScript, so it loads fast

## Status: private preview

The pictures are **design sketches drawn in SVG** in the styles ERLuck makes. They will be
replaced with ERLuck's own photos. The fabrics, offer and texts marked `EXAMPLE` in
`js/data.js` must be confirmed by ERLuck before the site goes public.

## Run it locally

```
python -m http.server 8766
```
Then open http://localhost:8766

## Change the content

Everything is in [`js/data.js`](js/data.js):

| What | Where |
|---|---|
| Phone, WhatsApp, Telegram, Instagram, address, hours | `CONTACT` |
| Discounts (percent, categories, end date) | `OFFERS` — an offer disappears by itself after its end date |
| Fabrics | `FABRICS` |
| Colours in the design tool | `COLOURS` |
| Designs, prices (ETB, or `null` for "Price on request") | `DESIGNS` |

Interface text in both languages is in [`js/i18n.js`](js/i18n.js).

## Files

```
index.html            page structure
css/style.css         design
js/app.js             behaviour: filters, design tool, order message, language
js/data.js            shop content
js/i18n.js            English and Amharic text
js/illustrations.js   the SVG dress sketches
images/               favicon (and later, ERLuck's photos)
```
