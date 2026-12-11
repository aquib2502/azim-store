# Azim & Co. storefront

The public shop: Next.js, reading everything from the Azim API (`azim-backend`). The owner edits
products, stock, the home page, content pages and shop details in the admin panel (`azim-admin`);
nothing about the shop is kept in this repository.

There is no checkout or payment. A shopper sends a ready-written WhatsApp message from a product page
or the cart, and nothing is saved as an order.

## Run it

Needs Node 22 and a running, seeded API.

```
npm install
cp .env.example .env.local
npm run dev                  # http://localhost:3000
npm run build && npm start
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`. The build does not need the API to be running.

## Environment

All three are read on the server only.

| Variable | What |
| --- | --- |
| `API_URL` | The Azim API. `/api/v1/store` and `/media` are rewritten to it, so set it **when building and when running**. Default `http://127.0.0.1:4000`. |
| `SITE_URL` | This shop's public address. Used in canonical links, the sitemap, link previews and the links inside WhatsApp messages. Default `http://localhost:3000`, so it must be set in production. The API's `ALLOWED_ORIGINS` must list it, or the cart cannot be changed. |
| `INTERNAL_API_KEY` | Optional, the same value as the API's (32 characters or more). Lifts its rate limit for this server. |

## Pages

| Address | What |
| --- | --- |
| `/` | The home sections arranged in the admin |
| `/products`, `/category/<slug>` | Listing with search, filters and sorting. `/category/<slug>` is the canonical address of a category |
| `/products/<slug>` | Product with options, stock and Buy on WhatsApp |
| `/cart` | The cart, kept by the API against a cookie |
| `/recommend` | Three questions, matched by fixed rules (no AI model) in `src/lib/recommend.ts` |
| `/about`, `/contact`, `/faq`, `/shipping`, `/returns`, `/privacy`, `/terms` | Markdown written in the admin. A page that is not switched on is not found and not linked |
| `/sitemap.xml`, `/robots.txt` | Made on request |

## Where to edit

Colours and shared styles are in `src/app/globals.css`. Content is edited in the admin, not here.

## Before launch

- Write the content pages in the admin and switch them on.
- Add the address and opening hours in the admin's settings, and check the phone and WhatsApp number.
- Check prices, product names and descriptions, and replace pictures cropped from flyers with
  photographs.
- Try Buy on WhatsApp on a real phone.
