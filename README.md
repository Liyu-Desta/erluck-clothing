# ERLuck Clothing — website

A website for **ERLuck Clothing**, a made-to-measure fashion studio in Addis Ababa.
Clients can browse the collection, see current offers, design their own outfit
(start from one of her designs and change the neckline, sleeves, length, skirt shape, where the tibeb goes and its colours; then fabric, colour and size) and send the order straight to ERLuck on Telegram. With the **pencil** they can also draw on a design, or on an
empty mannequin, and share the drawing.

- English and Amharic (button at the top)
- Works on phones and computers
- No build step and no libraries: plain HTML, CSS and JavaScript, so it loads fast

Live shop: https://erluck.web.app

Portfolio demo (no orders): https://liyu-desta.github.io/erluck-clothing/

## About the pictures

The collection pictures show ERLuck's designs on mannequins. They were recreated with AI from
photos of her real work, so that no client appears on the site. The two Christmas groups are
AI-made design ideas. So are the pieces marked `idea: true`,
which the site labels "Design idea". The fabric list in
`js/data.js` is still an `EXAMPLE` until ERLuck confirms it.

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
| Holiday discounts (percent, categories, start, last order day, end) | `OFFERS` — each offer appears and disappears by itself. To see another day on your computer, open http://localhost:8766/?date=2027-01-10 |
| Fabrics | `FABRICS` |
| Colours in the design tool | `COLOURS` |
| Christmas looks | `LOOKS` |
| Designs, pictures, prices (ETB, or `null` for "Price on request") | `DESIGNS` |

Interface text in both languages is in [`js/i18n.js`](js/i18n.js).

## Files

```
index.html            page structure
css/style.css         design
js/app.js             behaviour: filters, design tool, order message, language
js/pencil.js          the design pad: pencil, shapes, tilet, scissors
js/recolour.js        shows a picture in another colour, using images/masks
js/shapes.js          the ready clothing shapes for the design pad
js/tilet.js           the tilet patterns (EXAMPLE list until ERLuck confirms it)
js/data.js            shop content
js/i18n.js            English and Amharic text
images/               pictures and favicon
```
