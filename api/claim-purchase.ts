// Claim endpoint — moves Gumroad sales that were bought with a different
// email (or before the buyer had an account) into the signed-in account's
// Library.
//
// The client sends its Firebase idToken. The server verifies it, takes the
// account's email, and moves every `unclaimedPurchases` doc with that
// email into users/{uid}/library/{productId}. Nothing is matched by a
// user-supplied email — only the verified account email — so one account
// cannot claim another buyer's purchases.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getAdminAuth, getAdminDb } from './_lib/firebaseAdmin.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
