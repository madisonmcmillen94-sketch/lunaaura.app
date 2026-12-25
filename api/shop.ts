// Shop endpoints — one function, routed by the `action` query param.
//
// Merged (Dec 1, 2026) from api/claim-purchase.ts and api/shop-download.ts
// so the app fits Vercel Hobby's 12-functions-per-deployment limit. Each
// branch below is the original handler moved verbatim — same method checks,
// same validation, same auth/entitlement logic, same response shapes.
// Only the URL changed:
//   POST /api/shop?action=claim     { idToken }
//   POST /api/shop?action=download  { idToken, productId, file }
// Callers: src/lib/library.ts (claim), src/lib/downloads.ts (download).

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getAdminAuth, getAdminDb, getAdminStorage, getStorageBucketName } from './_lib/firebaseAdmin.js'
import { handleCors } from './_lib/cors.js'

// Claim — moves Gumroad sales that were bought with a different email (or
// before the buyer had an account) into the signed-in account's Library.
//
// The client sends its Firebase idToken. The server verifies it, takes the
// account's email, and moves every `unclaimedPurchases` doc with that
// email into users/{uid}/library/{productId}. Nothing is matched by a
// user-supplied email — only the verified account email — so one account
// cannot claim another buyer's purchases.
async function handleClaim(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const idToken = (req.body as { idToken?: unknown } | undefined)?.idToken
  if (typeof idToken !== 'string' || !idToken) {
    res.status(400).json({ error: 'Missing idToken' })
    return
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken)
    const uid = decoded.uid
    const email = (decoded.email ?? '').trim().toLowerCase()
    if (!email) {
      res.status(400).json({ error: 'This account has no email to match purchases against' })
      return
    }

    const db = getAdminDb()
    const snap = await db.collection('unclaimedPurchases').where('email', '==', email).get()
    const claimed: string[] = []

    for (const docSnap of snap.docs) {
      const data = docSnap.data()
      const productId = data.productId as string | undefined
      if (!productId) continue
      await db
        .collection('users')
        .doc(uid)
        .collection('library')
        .doc(productId)
        .set(
          {
            productId,
            name: data.name ?? productId,
            source: 'claim',
            saleId: data.saleId ?? docSnap.id,
            email,
            purchasedAt: data.purchasedAt ?? new Date().toISOString(),
            claimedAt: new Date().toISOString(),
          },
          { merge: true },
        )
      await docSnap.ref.delete()
      claimed.push(productId)
    }

    res.status(200).json({ claimed })
  } catch (err) {
    console.error('Claim failed', err)
    res.status(500).json({ error: 'Could not check for purchases — try again in a moment.' })
  }
}

// Secure shop downloads — GET a short-lived signed Firebase Storage URL.
//
// The Library never links product PDFs directly. The client POSTs its ID
// token, the product id, and the Storage file path; this endpoint verifies
// the token, checks the caller actually owns the product (Library
// entitlement, or the All Access Moon-sign-guide perk for their own sign),
// and returns a 15-minute signed URL from the Storage bucket.
//
// Storage is NOT set up yet (Nov 30, 2026): no service-account
// credentials exist in this environment and the PDFs have not been
// uploaded to Storage. Until then this endpoint answers 501
// storage_not_configured and the client falls back to the public files in
// public/shop/ — which remain reachable by anyone who guesses the URL.
// Switch-over (see scripts/upload-shop-to-storage.mjs and the report):
//   1. Set FIREBASE_SERVICE_ACCOUNT_KEY + FIREBASE_STORAGE_BUCKET in Vercel.
//   2. Run the upload script so every PDF is in the bucket under shop/.
//   3. Add the Storage rules (deny all client reads under shop/) —
//      files are served only through this endpoint.
//   4. Verify a signed URL works, then the public files can be removed.

// Files each product is allowed to serve, by product id. The Starter Kit
// serves its own guide plus the three files inside it; the Planner serves
// the current month's edition plus past editions.
const PRODUCT_FILES: Record<string, string[]> = {
  'moon-phase-release-rituals': ['shop/moon-phase-release-rituals.pdf'],
  'nervous-system-reset-cards': ['shop/nervous-system-reset-cards.pdf'],
  'ritual-planner': [
    'shop/ritual-planner-december-2026.pdf',
    'shop/ritual-planner-january-2027.pdf',
  ],
  'new-moon-starter-kit': [
    'shop/new-moon-starter-kit.pdf',
    'shop/moon-phase-release-rituals.pdf',
    'shop/nervous-system-reset-cards.pdf',
    'shop/ritual-planner-december-2026.pdf',
    'shop/ritual-planner-january-2027.pdf',
  ],
  'moon-sign-body-guides-all': ['shop/moon-sign-body-guides-all-12.pdf'],
}

function guideFile(sign: string): string {
  return `shop/moon-sign-guide-${sign.toLowerCase()}.pdf`
}

async function handleDownload(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const body = (req.body ?? {}) as { idToken?: unknown; productId?: unknown; file?: unknown }
  const { idToken, productId, file } = body
  if (typeof idToken !== 'string' || typeof productId !== 'string' || typeof file !== 'string') {
    res.status(400).json({ error: 'Missing idToken, productId, or file.' })
    return
  }
  // Only shop PDFs, no path traversal, no other buckets.
  if (!/^shop\/[A-Za-z0-9._-]+\.pdf$/.test(file) && !/^shop\/samples\/[A-Za-z0-9._-]+\.pdf$/.test(file)) {
    res.status(400).json({ error: 'Invalid file path.' })
    return
  }

  // Storage not configured yet — the client falls back to the public file.
  if (!getStorageBucketName()) {
    res.status(501).json({ code: 'storage_not_configured', error: 'Downloads are not on Storage yet.' })
    return
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken)
    const uid = decoded.uid
    const db = getAdminDb()

    // 1. Direct entitlement: a Library record for this product.
    let entitled = false
    const libSnap = await db.collection('users').doc(uid).collection('library').doc(productId).get()
    if (libSnap.exists) entitled = true

    // 2. All Access perk: the member's own Moon sign guide, free.
    if (!entitled) {
      const userSnap = await db.collection('users').doc(uid).get()
      if (userSnap.data()?.tier === 'all_access') {
        const chartSnap = await db.collection('natalCharts').doc(uid).get()
        const points = (chartSnap.data()?.chart?.points ?? []) as { name?: unknown; sign?: unknown }[]
        const moon = points.find((p) => p.name === 'Moon')
        if (typeof moon?.sign === 'string' && productId === `moon-sign-body-guide-${moon.sign.toLowerCase()}`) {
          entitled = true
        }
      }
    }

    if (!entitled) {
      res.status(403).json({ error: 'This account does not own that file yet.' })
      return
    }

    // 3. The file must belong to the product being downloaded.
    const allowed = PRODUCT_FILES[productId] ?? (productId.startsWith('moon-sign-body-guide-') ? [guideFile(productId.replace('moon-sign-body-guide-', ''))] : [])
    if (!allowed.includes(file)) {
      res.status(403).json({ error: 'That file does not belong to this product.' })
      return
    }

    const bucket = getAdminStorage().bucket(getStorageBucketName() as string)
    const storageFile = bucket.file(file)
    const [exists] = await storageFile.exists()
    if (!exists) {
      res.status(404).json({ code: 'file_not_in_storage', error: 'That file has not been uploaded to Storage yet.' })
      return
    }
    const [url] = await storageFile.getSignedUrl({
      action: 'read',
      expires: Date.now() + 15 * 60 * 1000,
    })
    res.status(200).json({ url })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Download failed.'
    if (message.includes('Storage is not set up') || message.includes('Missing Firebase Admin credentials')) {
      res.status(501).json({ code: 'storage_not_configured', error: 'Downloads are not on Storage yet.' })
      return
    }
    if (message.includes('id-token') || message.includes('verifyIdToken') || message.includes('auth/')) {
      res.status(401).json({ error: 'Sign in again and try the download.' })
      return
    }
    console.error('shop-download failed', err)
    res.status(500).json({ error: 'Download failed — try again in a moment.' })
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleCors(req, res)) return
  const action = req.query.action
  if (action === 'claim') return handleClaim(req, res)
  if (action === 'download') return handleDownload(req, res)
  res.status(400).json({ error: 'Unknown shop action' })
}
