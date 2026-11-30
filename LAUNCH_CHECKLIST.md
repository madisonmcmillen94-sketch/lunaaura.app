# LunaAura Ritual Shop — Launch Checklist

Everything code-side is done and on branch `ritual-shop-phase1` (uncommitted,
nothing pushed). What is left is setup only Madison can do — Gumroad products,
Firebase/Storage console steps, and the real-card test. Do the steps in order;
each one unlocks the next.

> **The card test cannot happen until step 1 is done.** Until the Gumroad
> product URLs are pasted into `src/lib/gumroad.ts`, every Buy button shows
> "Available soon" and there is nothing to buy.

---

## 1. Create the products in Gumroad — ONLY MADISON (her Gumroad account)

Go to [gumroad.com](https://gumroad.com) → New product → Digital product.
Create **17 products** — one per line below. For each one:

- **Attach the PDF** (upload the file from `public/shop/` — buyers must
  receive what they paid for; a listing with no file is not allowed).
- Turn on **"send buyers straight to checkout"** in the product settings
  (no product page in between). **Correction Nov 30:** the current Gumroad
  editor has NO such toggle. Straight-to-checkout is done with the checkout
  URL — the product URL with `?wanted=true` appended (e.g.
  `https://9039124990590.gumroad.com/l/tpawqh?wanted=true`). Paste THAT
  checkout URL into `src/lib/gumroad.ts`, not the plain product URL.
- Copy the product URL (looks like `https://gumroad.com/l/...`) and paste
  it into `src/lib/gumroad.ts` under `GUMROAD_PRODUCTS`, next to the matching
  product id. The file already has one line per product with `null` waiting
  to be replaced.

| # | Gumroad product | Price | Attach this file | Product id in `gumroad.ts` |
|---|---|---|---|---|
| 1 | New Moon Starter Kit | $19 | `public/shop/new-moon-starter-kit.pdf` | `new-moon-starter-kit` |
| 2 | Moon Phase Release Rituals | $9 | `public/shop/moon-phase-release-rituals.pdf` | `moon-phase-release-rituals` |
| 3 | Nervous System Reset Cards | $12 | `public/shop/nervous-system-reset-cards.pdf` | `nervous-system-reset-cards` |
| 4 | Ritual Planner | $8 | `public/shop/ritual-planner-january-2027.pdf` (current month's edition) | `ritual-planner` |
| 5 | Moon Sign Body Guide — Aries | $6 | `public/shop/moon-sign-guide-aries.pdf` | `moon-sign-body-guide-aries` |
| 6 | Moon Sign Body Guide — Taurus | $6 | `public/shop/moon-sign-guide-taurus.pdf` | `moon-sign-body-guide-taurus` |
| 7 | Moon Sign Body Guide — Gemini | $6 | `public/shop/moon-sign-guide-gemini.pdf` | `moon-sign-body-guide-gemini` |
| 8 | Moon Sign Body Guide — Cancer | $6 | `public/shop/moon-sign-guide-cancer.pdf` | `moon-sign-body-guide-cancer` |
| 9 | Moon Sign Body Guide — Leo | $6 | `public/shop/moon-sign-guide-leo.pdf` | `moon-sign-body-guide-leo` |
| 10 | Moon Sign Body Guide — Virgo | $6 | `public/shop/moon-sign-guide-virgo.pdf` | `moon-sign-body-guide-virgo` |
| 11 | Moon Sign Body Guide — Libra | $6 | `public/shop/moon-sign-guide-libra.pdf` | `moon-sign-body-guide-libra` |
| 12 | Moon Sign Body Guide — Scorpio | $6 | `public/shop/moon-sign-guide-scorpio.pdf` | `moon-sign-body-guide-scorpio` |
| 13 | Moon Sign Body Guide — Sagittarius | $6 | `public/shop/moon-sign-guide-sagittarius.pdf` | `moon-sign-body-guide-sagittarius` |
| 14 | Moon Sign Body Guide — Capricorn | $6 | `public/shop/moon-sign-guide-capricorn.pdf` | `moon-sign-body-guide-capricorn` |
| 15 | Moon Sign Body Guide — Aquarius | $6 | `public/shop/moon-sign-guide-aquarius.pdf` | `moon-sign-body-guide-aquarius` |
| 16 | Moon Sign Body Guide — Pisces | $6 | `public/shop/moon-sign-guide-pisces.pdf` | `moon-sign-body-guide-pisces` |
| 17 | Moon Sign Body Guides — all 12 | $29 | `public/shop/moon-sign-body-guides-all-12.pdf` | `moon-sign-body-guides-all` |

Notes:
- The Starter Kit product only needs its own 3-page guide attached — the
  Library automatically delivers the three files inside it (Rituals, Reset
  Cards, current month's Planner) to kit buyers.
- The Planner needs a **new edition every month**. January 2027 is made;
  February 2027 will be needed by late January. Each month, attach the new
  month's PDF to the same Gumroad Planner product (replacing the old file)
  and add the new edition to the app.
- The free samples (in `public/shop/samples/`) are already linked from the
  product pages — no Gumroad step needed for them.

## 2. Wire Gumroad to the app — ONLY MADISON (Gumroad settings + one file)

1. In Gumroad: **Settings → Advanced → Ping URL** — set it to:
   `https://lunaaura.online/api/gumroad-webhook`
   (Optional but recommended: pick a long random secret, set it as
   `GUMROAD_PING_SECRET` in Vercel — step 4 — and append
   `?secret=YOUR_SECRET` to the Ping URL. Gumroad's ping has no signature,
   so this is the only way to prove a sale ping really came from Gumroad.)
2. In the repo, fill in `GUMROAD_PERMALINK_TO_PRODUCT` in
   `api/_lib/shopCatalog.ts`: one line per product mapping the Gumroad
   permalink (the `.../l/...` part of the product URL) to the product id
   from the table in step 1. This is how a sale becomes a Library entry.
   If a permalink happens to equal the product id, it resolves automatically.

## 3. Deploy the Firestore + Storage rules — MADISON (needs Firebase login)

On a computer with the Firebase CLI logged in to the `lunaaura-8cf90`
project:

```bash
cd ~/workspace/lunaaura-app   # or wherever the repo is
firebase login                 # only if not already logged in
firebase deploy --only firestore:rules,storage
```

What this publishes (already written, in the repo root):
- `firestore.rules` — the existing journals / forecasts / natalCharts
  rules from the README, plus: the Library (`users/{uid}/library`) is
  owner-read-only (purchases are written by the webhooks, never by the
  browser), the journal waitlist is create-only with shape validation,
  and clients can never write `users/{uid}.tier` (server-side only).
- `storage.rules` — nobody may read or write anything in Storage from a
  browser; shop files are served only through the signed-URL endpoint.
- `firebase.json` + `.firebaserc` wire these files to project
  `lunaaura-8cf90`.

Check in the Firebase console afterwards: Firestore → Rules and
Storage → Rules should show the new text. Until this is deployed, Library
reads will come back empty and waitlist sign-ups will fail.

## 4. Set the server env vars in Vercel + upload the PDFs to Storage — MADISON

1. In Vercel → Project Settings → Environment Variables, add:
   - `FIREBASE_SERVICE_ACCOUNT_KEY` — paste the **entire** downloaded
     service-account JSON file (Firebase console → Project settings →
     Service accounts → Generate new private key), unmodified.
   - `FIREBASE_STORAGE_BUCKET` — e.g. `lunaaura-8cf90.appspot.com`
     (Firebase console → Storage → bucket name).
   - `GUMROAD_PING_SECRET` — only if you set one in step 2.
   Then **Redeploy** (Vercel → Deployments → Redeploy) so the functions
   pick the new vars up.
2. Upload the PDFs to Storage (from a computer with the repo + Node):
   ```bash
   cd ~/workspace/lunaaura-app
   FIREBASE_SERVICE_ACCOUNT_KEY='...whole service-account JSON...'
   FIREBASE_STORAGE_BUCKET='lunaaura-8cf90.appspot.com'
   node scripts/upload-shop-to-storage.mjs
   ```
   It uploads every PDF under `public/shop/` to the bucket under `shop/`
   and skips files already there at the same size, so it is safe to re-run
   whenever a new planner edition is made.

## 5. Verify one signed download, then remove the public files — MADISON

1. In the deployed app, sign in, open the Library, and download a file
   you own (after the card test in step 6, or any existing purchase).
   It should download via a short-lived signed URL. If the download
   fails with "storage_not_configured" or "file_not_in_storage", the env
   vars (step 4) or the upload did not take — do not go on to the next
   part until it works.
2. Only after a signed download works, remove the public copies so the
   files are truly behind purchase:
   ```bash
   cd ~/workspace/lunaaura-app
   rm -rf public/shop/*.pdf public/shop/samples/*.pdf
   git add -A && git commit -m "Remove public shop PDFs — served from Storage" && git push
   ```
   Keep the cover images (`public/shop/images/`) — those are meant to be
   public. Until this step is done, the PDFs are still reachable by
   anyone who guesses the URL.

## 6. Real-card test on a phone — ONLY MADISON (her card, her phone)

1. On your phone, open the live shop and **sign in**.
2. Buy the cheapest item — **Moon Phase Release Rituals, $9** — through
   the Gumroad overlay (it should open inside the page, never redirect).
   Use a real card.
3. Check the **Thank-you page** loads and names the product.
4. Open the **Library** — the product should be listed — and **download
   the PDF**. It should download (signed URL) with no error.
5. If the account is All Access, check the Library shows **your own Moon
   sign guide** free (from your saved birth chart — not the current
   month's Moon sign).
6. Check the **money landed in Gumroad** (Gumroad dashboard → Sales).
7. If anything fails, note exactly which step and what you saw — do not
   retry the payment blindly.

---

## After launch (recurring)

- **Monthly:** make the next month's Ritual Planner (verify the moon
  dates), upload it to Storage, attach it to the Gumroad Planner product,
  and add it to the planner editions in the app.
- **If a buyer says a file is missing:** check Gumroad → Sales for the
  sale, then Firestore → `unclaimedPurchases` — sales with no matching
  account (or an unmapped permalink) wait there and can be claimed from
  the Library's "claim my purchase" field.
