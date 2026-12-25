// Library data — what the shopper owns, and claiming a purchase made
// with a different email.
//
// Entitlements live in Firestore under `users/{uid}/library/{productId}`.
// They are written server-side only: the Gumroad webhook
// (api/gumroad-webhook.ts) and the claim endpoint (api/shop.ts, action=claim)
// use the Admin SDK. The client only reads its own library here.
//
// NOTE ON FIRESTORE RULES: the client needs read access to its own
// `users/{uid}/library` subcollection. If the Library page reports it
// cannot load, check the rules for that path — the webhook writes will
// still have landed server-side.
//
// The All Access Moon-sign-guide perk is NOT a stored entitlement: it is
// computed client-side from the member's tier AND their saved birth chart
// (see moonSignGuidePerk). The guide is the one for the member's own Moon
// sign — not the sign the Moon happens to be in this month.

import { collection, getDocs } from 'firebase/firestore'
import { db } from './firebase'
import { loadNatalChart } from './natalStorage'
import type { NatalChart } from './natal'
import { guideVariantId, type ZodiacSign } from './shop'
import { apiUrl } from './apiBase'

export type LibrarySource = 'gumroad' | 'stripe' | 'perk' | 'claim'

export interface LibraryItem {
  /** Firestore doc id — the product id for purchases, `perk-<sign>` for the perk. */
  id: string
  productId: string
  name: string
  source: LibrarySource
  purchasedAt: string | null
}

interface LibraryDocData {
  productId?: unknown
  name?: unknown
  source?: unknown
  purchasedAt?: unknown
}

/** All items the shopper owns, newest first. Returns [] on any read error. */
export async function fetchLibrary(uid: string): Promise<LibraryItem[]> {
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'library'))
    const items: LibraryItem[] = []
    snap.forEach((docSnap) => {
      const data = docSnap.data() as LibraryDocData
      const productId = typeof data.productId === 'string' ? data.productId : docSnap.id
      items.push({
        id: docSnap.id,
        productId,
        name: typeof data.name === 'string' ? data.name : productId,
        source: data.source === 'gumroad' || data.source === 'stripe' || data.source === 'claim' ? data.source : 'gumroad',
        purchasedAt: typeof data.purchasedAt === 'string' ? data.purchasedAt : null,
      })
    })
    items.sort((a, b) => (b.purchasedAt ?? '').localeCompare(a.purchasedAt ?? ''))
    return items
  } catch (err) {
    console.error('Could not load Library', err)
    return []
  }
}

export interface MoonSignGuidePerk {
  sign: ZodiacSign
  productId: string
  name: string
}

/**
 * The Moon sign from a saved birth chart (the Moon point's sign), or null
 * when the chart has no Moon point. The chart is stored in the
 * `natalCharts` collection — the same place the Chart page reads it from
 * (see natalStorage.loadNatalChart).
 */
export function moonSignFromChart(chart: NatalChart | null): ZodiacSign | null {
  const moon = chart?.points.find((p) => p.name === 'Moon')
  if (!moon || typeof moon.sign !== 'string') return null
  return moon.sign as ZodiacSign
}

/**
 * The All Access perk: your Moon sign guide, free for All Access members.
 * The sign comes from the member's saved birth chart — the guides are per
 * Moon sign, not per month, so the current month's Moon sign is the wrong
 * guide. Returns null when no chart is saved; callers should then say
 * the guide will appear once the member saves their chart.
 */
export async function moonSignGuidePerk(): Promise<MoonSignGuidePerk | null> {
  const chart = await loadNatalChart()
  const sign = moonSignFromChart(chart)
  if (!sign) return null
  return {
    sign,
    productId: guideVariantId(sign),
    name: `${sign} Moon Sign Body Guide`,
  }
}

/** The perk as a Library item, for All Access members with a saved chart. */
export function perkLibraryItemFor(sign: ZodiacSign): LibraryItem {
  const productId = guideVariantId(sign)
  return {
    id: `perk-${sign.toLowerCase()}`,
    productId,
    name: `${sign} Moon Sign Body Guide`,
    source: 'perk',
    purchasedAt: null,
  }
}

/**
 * Claims purchases made with a different email. The server matches the
 * signed-in account's email against unclaimed Gumroad sales and moves any
 * matches into this account's Library. Returns the product ids claimed.
 * Throws on network/server errors — callers show the message honestly.
 */
export async function claimPurchases(idToken: string): Promise<string[]> {
  const res = await fetch(apiUrl('/api/shop?action=claim'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  })
  const data = (await res.json()) as { claimed?: string[]; error?: string }
  if (!res.ok) throw new Error(data.error || 'Claim failed — try again in a moment.')
  return data.claimed ?? []
}
