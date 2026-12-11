# Azim & Co. storefront

The public shop: Next.js, reading everything from the Azim API (`azim-backend`). The owner edits
products, stock, the home page, content pages and shop details in the admin panel (`azim-admin`);
nothing about the shop is kept in this repository.

There is no checkout or payment. A shopper sends a ready-written WhatsApp message from a product page
or the cart, and nothing is saved as an order.

## Run it

Needs Node 22.13 or later and a running, seeded API.

```
npm install
cp .env.example .env.local
npm run dev                  # http://localhost:3000
npm run build && npm start
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`.

`npm run build` stops with an error if `API_URL` is not set (the API does not need to be running), and
the built server (`npm start` or the Docker image) refuses to start if `SITE_URL` is not set. A host
that builds from this repository needs both set before it can publish the shop.

## Docker

On a real server the store is built and run, with HTTPS in front of it, by
`azim-backend/docker-compose.prod.yml`: follow `azim-backend/docs/deployment.md`.

The image alone: `docker build --build-arg API_URL=http://api:4000 -t azim-store .`, then run it with
`SITE_URL` set (it stops without it), and `INTERNAL_API_KEY` if you use one. It runs the standalone server as the unprivileged `node`
user on port 3000 and keeps no data.

## End-to-end test

`e2e/flow.spec.ts` goes through the whole shop in Google Chrome: the owner makes a thobe in the admin,
counts its stock, puts it on the home page and switches it off; the store is checked at each step,
and every container is recreated. It writes ledger entries that cannot be erased, so it runs only
against a throwaway copy of the production stack (Compose project `azim_e2e`, on localhost).

With `azim-backend` and `azim-admin` beside this folder, in a bash shell:

```sh
# An env file for the copy, outside the repositories. On Windows (Git Bash) Docker needs
# a Windows path: export E2E_ENV_FILE=$(cygpath -m "$(mktemp)")
export E2E_ENV_FILE=$(mktemp)
cat > "$E2E_ENV_FILE" <<EOF
SITE_URL=https://localhost:8443
ADMIN_URL=https://admin.localhost:8443
BIND_ADDRESS=127.0.0.1
HTTP_PORT=8080
HTTPS_PORT=8443
POSTGRES_PASSWORD=$(openssl rand -hex 24)
INTERNAL_API_KEY=$(openssl rand -hex 32)
EOF
dc() { docker compose -p azim_e2e -f ../azim-backend/docker-compose.prod.yml --env-file "$E2E_ENV_FILE" "$@"; }

dc build api && dc build admin && dc build store
dc up -d --wait
dc exec -T api npm run seed

export E2E_ADMIN_EMAIL=e2e@example.com E2E_ADMIN_PASSWORD=$(openssl rand -hex 16)
printf '%s\n%s\n' "$E2E_ADMIN_PASSWORD" "$E2E_ADMIN_PASSWORD" | dc exec -T api npm run admin:create -- "$E2E_ADMIN_EMAIL"

E2E_STORE_URL=https://localhost:8443 E2E_ADMIN_URL=https://admin.localhost:8443 \
  E2E_COMPOSE_PROJECT=azim_e2e npm run e2e

dc down -v --rmi local        # removes the azim_e2e copy only
rm "$E2E_ENV_FILE"
```

## Environment

All three are read on the server only.

| Variable | What |
| --- | --- |
| `API_URL` | The Azim API. `/api/v1/store` and `/media` are rewritten to it, so set it **when building and when running**. A production build fails without it; `npm run dev` falls back to `http://127.0.0.1:4000`. |
| `SITE_URL` | This shop's public address. Used in canonical links, the sitemap, link previews and the links inside WhatsApp messages. The production server refuses to start without it; `npm run dev` falls back to `http://localhost:3000`. The API's `ALLOWED_ORIGINS` must list it, or the cart cannot be changed. |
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
