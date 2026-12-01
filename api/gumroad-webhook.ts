// Gumroad sale webhook — writes a Gumroad purchase into the same
// Library records the Stripe webhook uses.
//
// SETUP (Madison):
// 1. In Gumroad: Settings → Advanced → "Ping URL" — this is the setting
//    name to configure. Set it to:
//        https://lunaaura.online/api/gumroad-webhook
//    (Gumroad calls this setting "Ping URL"; the blueprint asked to
//    confirm the name — it is "Ping URL" under Settings → Advanced.)
// 2. Optional hardening: set a GUMROAD_PING_SECRET env var in Vercel and
//    append it to the Ping URL as ?secret=YOUR_SECRET. Gumroad's ping
//    carries NO signature, so the secret query param is the only
//    verification available — without it, anyone who knows the URL could
//    post a fake sale. Sales are still only ever *granted*, never charged,
//    and each sale_id is recorded once, so the blast radius is small.
// 3. Fill in GUMROAD_PERMALINK_TO_PRODUCT in api/_lib/shopCatalog.ts so
//    each Gumroad permalink resolves to a shop product id.
//
// HOW GUMROAD'S PING WORKS: on every sale Gumroad POSTs a
// form-urlencoded body with (among others): sale_id, product_id,
// product_name, product_permalink, email, price, sale_timestamp, and
// resource_name ("sale"). There is no HMAC/signature to verify.
//
// WHAT THIS DOES: dedupes by sale_id, resolves the buyer's Firebase uid
// by email, and writes users/{uid}/library/{productId}. If no account
// exists for that email, the sale is stored in `unclaimedPurchases` and
// the buyer can claim it from the Library once they have an account
// (see api/shop.ts, action=claim).

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getAdminAuth, getAdminDb } from './_lib/firebaseAdmin.js'
import { GUMROAD_PERMALINK_TO_PRODUCT, SHOP_CATALOG } from './_lib/shopCatalog.js'

function parseBody(req: VercelRequest): Record<string, string> {
  const raw = req.body as unknown
  if (raw && typeof raw === 'object') {
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v
      else if (typeof v === 'number') out[k] = String(v)
    }
    return out
  }
  if (typeof raw === 'string') {
    return Object.fromEntries(new URLSearchParams(raw).entries())
  }
  return {}
}

/** Resolves a Gumroad sale to a shop product id, or null if unmapped. */
function resolveProductId(permalink: string | undefined): string | null {
  if (!permalink) return null
  if (permalink in GUMROAD_PERMALINK_TO_PRODUCT) return GUMROAD_PERMALINK_TO_PRODUCT[permalink]
  // Convenience: if the Gumroad permalink happens to equal a shop product id, accept it.
  if (permalink in SHOP_CATALOG) return permalink
  return null
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  // Optional shared-secret check (see header comment). Only enforced when
  // GUMROAD_PING_SECRET is set in Vercel.
  const expectedSecret = process.env.GUMROAD_PING_SECRET
  if (expectedSecret) {
    const provided = typeof req.query.secret === 'string' ? req.query.secret : ''
    if (provided !== expectedSecret) {
      res.status(401).json({ error: 'Invalid secret' })
      return
    }
  }

  const fields = parseBody(req)
  const saleId = fields.sale_id
  const email = (fields.email ?? '').trim().toLowerCase()
  const permalink = fields.product_permalink
  const productId = resolveProductId(permalink)

  if (!saleId || !email) {
    res.status(400).json({ error: 'Missing sale_id or email' })
    return
  }
  if (fields.resource_name && fields.resource_name !== 'sale') {
    // Not a sale ping (e.g. a test ping) — acknowledge and ignore.
    res.status(200).json({ received: true, ignored: true })
    return
  }

  try {
    const db = getAdminDb()

    // Dedupe: each sale_id is recorded exactly once.
    const saleRef = db.collection('gumroadSales').doc(saleId)
    const existingSale = await saleRef.get()
    if (existingSale.exists) {
      res.status(200).json({ received: true, duplicate: true })
      return
    }

    const purchasedAt = fields.sale_timestamp
      ? new Date(Number(fields.sale_timestamp) * 1000).toISOString()
      : new Date().toISOString()
    const price = fields.price ? Number(fields.price) : null

    const record = {
      saleId,
      email,
      productId,
      productName: fields.product_name ?? null,
      productPermalink: permalink ?? null,
      price,
      purchasedAt,
      receivedAt: new Date().toISOString(),
    }
    await saleRef.set(record)

    if (!productId) {
      // Product not mapped yet — hold the sale for manual matching.
      await db.collection('unclaimedPurchases').doc(saleId).set(record)
      console.warn(`Gumroad sale ${saleId} has unmapped permalink "${permalink}" — held as unclaimed`)
      res.status(200).json({ received: true, unclaimed: true, reason: 'unmapped product' })
      return
    }

    const name = SHOP_CATALOG[productId].name
    const entry = {
      productId,
      name,
      source: 'gumroad',
      saleId,
      email,
      price,
      purchasedAt,
    }

    // Resolve the buyer's account by the purchase email.
    let uid: string | null = null
    try {
      const userRecord = await getAdminAuth().getUserByEmail(email)
      uid = userRecord.uid
    } catch {
      uid = null
    }

    if (uid) {
      await db.collection('users').doc(uid).collection('library').doc(productId).set(entry, { merge: true })
      res.status(200).json({ received: true, uid })
      return
    }

    // No account for this email yet — hold for the claim flow.
    await db.collection('unclaimedPurchases').doc(saleId).set({ ...record, productId, name })
    res.status(200).json({ received: true, unclaimed: true, reason: 'no account for email' })
  } catch (err) {
    console.error('Gumroad webhook handling failed', err)
    res.status(500).json({ error: 'Webhook handler failed' })
  }
}
