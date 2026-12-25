# LunaAura

A lunar / planetary / earth-activity guide for noticing what your body is
telling you, season by season — with a Firestore-backed journal, a natal
chart, a body map, a digital Ritual Shop, and a once-a-day AI-generated
reading. Live at **https://lunaaura.web.app** (Firebase Hosting; the
/api/* functions still run on Vercel — see src/lib/apiBase.ts). The old
lunaaura.online domain expired Dec 20, 2026.

## What it is now

- **Forecast** — daily moon phase and Moon sign, planetary transits and
  retrogrades, plus live earth data (USGS earthquakes, NOAA planetary
  K-index). Copy is written to separate what is established astronomy /
  geophysics from what is intuitive framing, and the Learn articles say
  the same.
- **Journal** — daily body check-ins and free writing, stored in
  Firestore per user.
- **Chart** — a full natal chart (whole-sign houses) computed with
  `astronomy-engine`, plus a body map (melothesia: the traditional
  sign-to-body links, labeled as tradition, not medicine).
- **Breathe, Ask your chart, Patterns** — guided breathing, an AI
  companion grounded in the user's real placements (with crisis handling
  and no diagnosing), and a journal × transits pattern dashboard.
- **Resources** — Learn articles (plain-language explainers on the
  astronomy and earth science behind LunaAura) and the Library (purchased
  guides, re-downloadable).
- **Ritual Shop** — digital guides and workbooks (PDFs) sold through
  Gumroad checkout. Buying is via Gumroad; the Gumroad webhook records
  the purchase in the buyer's Library.
- **Pricing / tiers** — Free, Plus, and All Access subscriptions via
  Stripe. The tier is stored server-side only (`/users/{uid}.tier` in
  Firestore), written exclusively by the Stripe webhook via the Admin
  SDK — Firestore rules block clients from writing it themselves.
- **Reminders** — morning and evening push reminders (Vercel crons hit
  `/api/send-reminders`), configurable per user.
- **Admin page** — a small admin area for shop and content upkeep.

## Accounts

Visitors start anonymous and can upgrade in place to an email login
(`linkWithCredential`), so a journal and chart started anonymously are
kept. Sign-in is email/password; there is no anonymous-only mode.

## Stack

- **Frontend:** React + Vite + Tailwind, deployed on Vercel as
  `lunaaura.online` (repo `madisonmcmillen94-sketch/lunaaura.app`,
  branch `main`).
- **Astronomy:** `astronomy-engine` (real moon phase / planet retrograde
  calculations, no API key needed). The forecast Moon sign uses the same
  geocentric ecliptic-longitude function as the natal chart.
- **Earth data:** live, free, no-key public feeds — USGS (earthquakes)
  and NOAA SWPC (planetary K-index / geomagnetic storms).
- **Backend:** Vercel serverless functions under `api/` — forecast,
  companion (Ask your chart), shop, Gumroad webhook, Stripe webhook,
  billing session, workbooks (All Access), push reminders, admin.
- **Data:** Firebase Firestore (`lunaaura-8cf90` / "LunaAura 3" project).
  Firestore **rules** cover `journals`, `forecasts`, `natalCharts`, and
  `users` (tier writable only via the server). Firebase Storage is not
  in use; shop PDFs are served as public files.
- **Daily AI reading:** `/api/forecast` calls OpenAI **at most once per
  calendar day** and caches the result in Firestore — every visitor that
  day gets the same cached text, so cost stays flat no matter how much
  traffic the site gets.
- **Payments:** Stripe for subscriptions (Plus / All Access), Gumroad
  for one-off digital products. Both are wired to webhooks, not to
  client-side price checks.

## Local development

```bash
npm install
cp .env.local.example .env.local   # then fill in the Firebase client values below
npm run dev       # dev server (the /api functions won't run here — see note below)
npm run build     # production build -> dist/
npm run preview   # serve the production build locally
```

Note: `npm run dev` / `vite preview` don't run Vercel serverless functions,
so `/api/forecast` and the other `/api/*` routes will 404 locally and the
page falls back to the rule-based (non-AI) reading automatically — that's
expected, not a bug. The AI reading only comes alive once deployed on
Vercel with the env vars below set.

## One-time setup

### 1. Firebase (already done for the `lunaaura-8cf90` / "LunaAura 3" project)

Already configured in that project:
- A Web app was registered (gives you the `VITE_FIREBASE_*` values below).
- **Firestore** database exists.
- **Email/password** sign-in is enabled (Authentication → Sign-in method),
  alongside Anonymous sign-in for visitors who haven't created an account
  yet.
- Firestore **rules** were published covering the `journals` collection
  (each entry readable/writable only by the user who owns it, matched on
  a `userId` field), the `forecasts` collection (public read, no client
  writes — only the server's Admin SDK can write it), the `natalCharts`
  collection (one doc per user, keyed by their own uid — readable/writable
  only by that same user), and `users/{uid}.tier` (server-written only).

### 2. Environment variables

Copy `.env.local.example` to `.env.local` for local dev, and set the same
names in **Vercel → Project Settings → Environment Variables** for
production. Two different trust levels:

**Client-side (safe to expose — these are public identifiers, not secrets):**
From Firebase console → ⚙️ Project settings → General → Your apps → the web
app → SDK setup and configuration.
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

**Server-only (real secrets — set in Vercel, never in a `VITE_` var, never in chat):**
From Firebase console → ⚙️ Project settings → **Service accounts** →
Generate new private key (downloads a JSON file — copy the three fields out
of it):
```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY       (paste the whole key, including the BEGIN/END lines)
```
From platform.openai.com → API keys:
```
OPENAI_API_KEY
```
From Stripe (see section 4) and Gumroad (see section 5):
```
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
STRIPE_PRICE_PLUS_MONTHLY
STRIPE_PRICE_PLUS_YEARLY
STRIPE_PRICE_ALL_ACCESS_MONTHLY
STRIPE_PRICE_ALL_ACCESS_YEARLY
GUMROAD_PING_SECRET   (appended to the Ping URL as ?secret=... — Gumroad's ping carries no signature, so the secret query param is the only check)
```

### 3. Cost control on the OpenAI key

`/api/forecast` checks Firestore for today's cached reading before calling
OpenAI at all. If it's already there, it returns the cache and never touches
the OpenAI API. So the call volume is **~1 per day, period** — not per
visitor. At that rate, a `$100` credit balance lasts a very long time even
with real traffic. If you ever want a hard ceiling anyway, OpenAI lets you
set a monthly budget limit on the API key itself at platform.openai.com →
Settings → Limits.

### 4. Stripe (Plus + All Access subscription tiers)

The app gates features by tier (`free` / `plus` / `all_access`), stored on
`/users/{uid}.tier` in Firestore and written **only** by the webhook below
via the Admin SDK — Firestore rules block the client from setting it
directly. Display prices in `src/lib/tiers.ts` (Plus $2.99/mo, $24/yr;
All Access $4.99/mo, $39/yr) are display-only; the actual charge is always
whatever the Stripe Price object says. To turn on real checkout:

1. **Create the 4 Prices in Stripe** (dashboard.stripe.com → Product catalog
   → Add product). Two products, each with a monthly and a yearly Price:
   - **LunaAura Plus** — $2.99/mo, $24/yr
   - **LunaAura All Access** — $4.99/mo, $39/yr

   Copy each Price's ID (starts `price_`) into Vercel as:
   ```
   STRIPE_PRICE_PLUS_MONTHLY
   STRIPE_PRICE_PLUS_YEARLY
   STRIPE_PRICE_ALL_ACCESS_MONTHLY
   STRIPE_PRICE_ALL_ACCESS_YEARLY
   ```

2. **Add your Stripe secret key** to Vercel as `STRIPE_SECRET_KEY`. Start
   with the **test** key (`sk_test_...`) from Developers → API keys so you
   can run through checkout with Stripe's test card (`4242 4242 4242 4242`,
   any future expiry/CVC) before touching real cards. Switch to the live
   key later by updating this one env var.

3. **Create the webhook endpoint**: Stripe dashboard → Developers →
   Webhooks → Add endpoint. URL: `https://lunaaura.online/api/stripe-webhook`.
   Events to send: `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`. After creating it, open the endpoint and
   copy its **Signing secret** (`whsec_...`) into Vercel as `STRIPE_WEBHOOK_SECRET`.

4. **Firebase Admin credentials** — the webhook needs these to write the
   tier to Firestore, and they should already be set from step 1 of this
   README, but double-check they're actually present in Vercel (Project →
   Settings → Environment Variables): `FIREBASE_PROJECT_ID`,
   `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`. If they're missing,
   `/api/forecast`'s AI caching and the Stripe webhook will both silently
   fail — go back to Firebase console → Project settings → Service accounts
   → Generate new private key for the values.

5. **Redeploy** after adding the env vars (Vercel → Deployments → Redeploy,
   same as after any env var change) and test the full flow: Pricing page →
   choose a paid tier → Stripe's test checkout → land back on `/pricing` →
   confirm the nav badge shows the new tier (may take a few seconds for the
   webhook to land).

None of the above needs code changes — it's all Stripe dashboard + Vercel
env vars, both of which only you can do since they involve pasting secret
keys.

### 5. Gumroad (Ritual Shop — one-off digital products)

Shop products are created in Gumroad; the shop page (`src/lib/shop.ts`,
`src/lib/gumroad.ts`) maps each product to its Gumroad checkout URL
(product URL + `?wanted=true`, overlay checkout). The Gumroad Ping URL is
`https://lunaaura.online/api/gumroad-webhook` — on a sale it records the
purchase in the buyer's Library. Shop PDFs live in `public/shop/` and the
per-product catalog/prices for the webhook live in `api/_lib/shopCatalog.ts`;
keep the three in sync when adding a product. Digital products are
no-refund (broken-file help only).

## Deploy

Pushes to `main` deploy automatically on Vercel (`lunaaura.online`).
`npm run build` must pass (`tsc -b && vite build`). The Vercel project
also runs two scheduled crons (see `vercel.json`) that hit
`/api/send-reminders` morning and evening.

## Honesty note on the content itself

The Forecast and Learn copy (and the AI prompts in `/api/forecast.ts` and
`/api/_lib/companionPrompt.ts`) are written to be clear about what's real
astronomy/geophysics (moon phases, retrogrades, earthquakes, geomagnetic
storms — all genuinely measured) versus what's intuitive/spiritual framing
(that these things affect *your* nervous system specifically). Keeping that
line visible is both more honest and lower-risk than presenting it as
established science. The body map is tradition, labeled as tradition — a
lens for noticing, never a diagnosis.
