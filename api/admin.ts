// Admin endpoints — one function, routed by the `action` query param.
//
// Merged (Dec 1, 2026) from api/admin/lookup.ts, api/admin/reset-chart.ts,
// api/admin/set-tier.ts and api/admin/stats.ts so the app fits Vercel
// Hobby's 12-functions-per-deployment limit. Each action below is the
// original handler moved verbatim — same method checks, same auth, same
// validation, same response shapes. Only the URL changed:
//   GET  /api/admin?action=lookup&email=someone@example.com
//   POST /api/admin?action=reset-chart   { "uid": "..." }
//   POST /api/admin?action=set-tier      { "uid": "...", "tier": "free" | "plus" | "all_access" }
//   GET  /api/admin?action=stats
// The client for these is src/lib/adminApi.ts.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getAdminAuth, getAdminDb } from './_lib/firebaseAdmin.js'
import { requireAdmin, AdminAuthError } from './_lib/adminAuth.js'
import { computeNatalChart, type BirthInput } from './_lib/natalCalc.js'
import { handleCors } from './_lib/cors.js'

// GET /api/admin?action=lookup&email=someone@example.com
// Looks a visitor up by email and returns their profile, saved chart summary,
// and journal entry count -- everything a support reply needs in one call.
async function handleLookup(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    await requireAdmin(req)
  } catch (err) {
    if (err instanceof AdminAuthError) {
      res.status(err.status).json({ error: err.message })
      return
    }
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  const email = typeof req.query.email === 'string' ? req.query.email.trim() : ''
  if (!email) {
    res.status(400).json({ error: 'email query param is required' })
    return
  }

  try {
    const authRecord = await getAdminAuth().getUserByEmail(email)
    const uid = authRecord.uid
    const db = getAdminDb()

    const [profileSnap, chartSnap, journalCountSnap] = await Promise.all([
      db.collection('users').doc(uid).get(),
      db.collection('natalCharts').doc(uid).get(),
      db.collection('journals').where('userId', '==', uid).count().get(),
    ])

    const profile = profileSnap.exists ? profileSnap.data() : null
    const chartData = chartSnap.exists ? chartSnap.data() : null
    const chart = chartData?.chart ?? null

    res.status(200).json({
      uid,
      email: authRecord.email,
      createdAt: authRecord.metadata.creationTime,
      lastSignedInAt: authRecord.metadata.lastSignInTime,
      disabled: authRecord.disabled,
      profile: profile
        ? {
            tier: profile.tier ?? 'free',
            stripeCustomerId: profile.stripeCustomerId ?? null,
            onboardedAt: profile.onboardedAt ?? null,
          }
        : { tier: 'free', stripeCustomerId: null, onboardedAt: null, note: 'No /users profile document exists yet.' },
      chart: chart
        ? {
            sun: chart.points?.[0]?.sign ?? null,
            moon: chart.points?.[1]?.sign ?? null,
            rising: chart.ascendant?.sign ?? null,
            birthPlace: chart.input?.placeLabel ?? null,
            birthDate: chart.input?.date ?? null,
            birthTime: chart.input?.time ?? null,
          }
        : null,
      journalEntryCount: journalCountSnap.data().count,
    })
  } catch (err: unknown) {
    const code = (err as { code?: string }).code
    if (code === 'auth/user-not-found') {
      res.status(404).json({ error: 'No account found for that email' })
      return
    }
    console.error('admin/lookup error', err)
    res.status(500).json({ error: 'Lookup failed' })
  }
}

// POST /api/admin?action=reset-chart  { "uid": "..." }
// Recomputes a visitor's saved chart from their original birth input using
// the current (fixed) formulas and overwrites the stored copy. This is the
// "force fix" button: it does NOT require the visitor to re-enter anything,
// because their birth input is kept alongside the computed chart.
async function handleResetChart(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    await requireAdmin(req)
  } catch (err) {
    if (err instanceof AdminAuthError) {
      res.status(err.status).json({ error: err.message })
      return
    }
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  const { uid } = req.body as { uid?: string }
  if (!uid) {
    res.status(400).json({ error: 'uid is required' })
    return
  }

  try {
    const db = getAdminDb()
    const ref = db.collection('natalCharts').doc(uid)
    const snap = await ref.get()

    if (!snap.exists) {
      res.status(404).json({ error: 'This visitor has no saved chart to recompute.' })
      return
    }

    const existingInput = snap.data()?.chart?.input as BirthInput | undefined
    if (!existingInput) {
      res.status(422).json({ error: 'Saved chart is missing its original birth input -- cannot recompute. They will need to re-enter their birth details.' })
      return
    }

    const chart = computeNatalChart(existingInput)
    await ref.set({ chart, updatedAt: new Date().toISOString(), lastFixedByAdmin: true }, { merge: true })

    res.status(200).json({
      ok: true,
      sun: chart.points[0].sign,
      moon: chart.points[1].sign,
      rising: chart.ascendant.sign,
    })
  } catch (err) {
    console.error('admin/reset-chart error', err)
    res.status(500).json({ error: 'Reset failed' })
  }
}

// POST /api/admin?action=set-tier  { "uid": "...", "tier": "free" | "plus" | "all_access" }
// Manually sets a visitor's subscription tier -- the "comp an account" /
// "fix a Stripe webhook that never landed" button. Writes straight to their
// /users profile doc, creating it if the "untagged" gap (see stats below)
// applies. Does NOT touch Stripe -- this only changes what LunaAura thinks
// the visitor's tier is, so use it for comps, support fixes, or manual
// grants, not as a substitute for an actual subscription change.
const VALID_TIERS = ['free', 'plus', 'all_access'] as const
type Tier = (typeof VALID_TIERS)[number]

async function handleSetTier(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  let adminUid: string
  try {
    adminUid = await requireAdmin(req)
  } catch (err) {
    if (err instanceof AdminAuthError) {
      res.status(err.status).json({ error: err.message })
      return
    }
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  const { uid, tier } = req.body as { uid?: string; tier?: string }
  if (!uid) {
    res.status(400).json({ error: 'uid is required' })
    return
  }
  if (!tier || !VALID_TIERS.includes(tier as Tier)) {
    res.status(400).json({ error: `tier must be one of: ${VALID_TIERS.join(', ')}` })
    return
  }

  try {
    const db = getAdminDb()
    const ref = db.collection('users').doc(uid)
    await ref.set(
      {
        tier,
        tierSetByAdmin: adminUid,
        tierSetAt: new Date().toISOString(),
      },
      { merge: true }
    )

    res.status(200).json({ ok: true, uid, tier })
  } catch (err) {
    console.error('admin/set-tier error', err)
    res.status(500).json({ error: 'Tier update failed' })
  }
}

// GET /api/admin?action=stats
// Coarse, cheap counts for a founder-level snapshot -- not a full analytics
// pipeline, just "how many people, on what tier, doing what" at a glance.
async function handleStats(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    await requireAdmin(req)
  } catch (err) {
    if (err instanceof AdminAuthError) {
      res.status(err.status).json({ error: err.message })
      return
    }
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  try {
    const db = getAdminDb()
    const users = db.collection('users')

    const [
      totalUsersSnap,
      freeSnap,
      plusSnap,
      allAccessSnap,
      chartsSnap,
      journalsSnap,
    ] = await Promise.all([
      users.count().get(),
      users.where('tier', '==', 'free').count().get(),
      users.where('tier', '==', 'plus').count().get(),
      users.where('tier', '==', 'all_access').count().get(),
      db.collection('natalCharts').count().get(),
      db.collection('journals').count().get(),
    ])

    const totalUsers = totalUsersSnap.data().count
    const free = freeSnap.data().count
    const plus = plusSnap.data().count
    const allAccess = allAccessSnap.data().count

    res.status(200).json({
      totalAccounts: totalUsers,
      // Accounts with no `tier` field at all (never set by the webhook,
      // e.g. because a doc was never created) won't match any of the three
      // queries above -- surface that gap rather than hiding it.
      tierBreakdown: {
        free,
        plus,
        all_access: allAccess,
        untagged: Math.max(0, totalUsers - free - plus - allAccess),
      },
      totalSavedCharts: chartsSnap.data().count,
      totalJournalEntries: journalsSnap.data().count,
      generatedAt: new Date().toISOString(),
    })
  } catch (err) {
    console.error('admin/stats error', err)
    res.status(500).json({ error: 'Stats query failed' })
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleCors(req, res)) return
  const action = req.query.action
  if (action === 'lookup') return handleLookup(req, res)
  if (action === 'reset-chart') return handleResetChart(req, res)
  if (action === 'set-tier') return handleSetTier(req, res)
  if (action === 'stats') return handleStats(req, res)
  res.status(400).json({ error: 'Unknown admin action' })
}
