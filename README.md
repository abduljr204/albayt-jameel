# Al-Bayt Jameel — booking website

Mobile-first booking site for **شركة البيت جميل لتنظيف المنازل** (Tripoli, Libya).
Plain HTML, CSS and JavaScript. No build step, no backend yet.

## Files

```
index.html        page structure + inline SVG icons
css/styles.css    all styles (brand colours at the top in :root)
js/config.js      <- EDIT HERE: prices, phone, WhatsApp, areas, time slots, extras
js/i18n.js        Arabic + English text
js/booking.js     booking logic: price estimate, validation, WhatsApp message, backend hook
js/app.js         UI: language toggle, wizard, map, before/after slider, animations
```

## Editing prices

Open `js/config.js`. Everything is in LYD:

- `homeTypes.*.base`: starting price for flat / house / villa
- `perRoom`, `perBathroom`: added per room and per bathroom
- `cleaningTypes.deep.multiplier`: deep cleaning = base x multiplier
- `backyard`: flat fee
- `extras`: add, remove or re-price any extra (id, price, ar, en)

Estimate = (base + rooms x perRoom + bathrooms x perBathroom) x multiplier + backyard + extras, rounded to the nearest 5.

## Run locally

Open `index.html` directly, or serve the folder:

```
npx serve .
```

"Use my current location" needs HTTPS (or localhost).

## Live site

https://abduljr204.github.io/albayt-jameel/ (GitHub Pages, deployed from `main` / root)

## Adding a backend later

`js/booking.js` -> `submitToBackend()` already POSTs the full booking as JSON
whenever `bookingEndpoint` in `config.js` is set. The payload includes
every field, `estimate`, `mapsLink` and `createdAt`. On the server, save it
(e.g. Supabase, Firebase or a small Node/Express API) and alert the owner
(WhatsApp Cloud API, Telegram bot or email). The WhatsApp hand-off keeps
working in parallel.
