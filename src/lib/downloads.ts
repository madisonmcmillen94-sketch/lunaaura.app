// Download file URLs for Ritual Shop products.
//
// The Library shows a download button for every product the shopper owns.
// The file itself is delivered by Gumroad right after payment; the Library
// copy is for re-downloads, so a shopper never needs support to get a file
// again.
//
// The PDFs live in public/shop/ and are served with the app. Guide
// variants use one entry per sign (see shop.ts guideVariantId) plus one
// for the all-12 bundle (GUIDE_BUNDLE_ID).
//
// STORAGE TRANSITION (Nov 30, 2026): public files are a stopgap. The
// Library should fetch downloads through /api/shop?action=download, which
// verifies the caller's ID token and Library entitlement and returns a
// short-lived signed Firebase Storage URL (see requestSecureDownload
// below). Until the PDFs are uploaded to Storage and that endpoint is
// live, requestSecureDownload falls back to these public URLs and the
// files remain reachable by anyone who guesses the URL — see the report
// for the switch-over steps. Do not delete the public files until the
// Storage upload is verified.

import { GUIDE_BUNDLE_ID, guideVariantId, MOON_SIGNS } from './shop'
import { apiUrl } from './apiBase'

/**
 * Download URL per shop product id, or null while the file is not ready.
 * Real local paths — the PDFs live in public/shop/ and are served with
 * the app, so the Library re-downloads work once deployed.
 *
 * The Ritual Planner is special: one edition per month, so it has no
 * fixed entry here — getDownloadUrl() resolves it from PLANNER_EDITIONS.
 */
export const DOWNLOAD_FILES: Record<string, string | null> = {
  'moon-phase-release-rituals': '/shop/moon-phase-release-rituals.pdf',
  'nervous-system-reset-cards': '/shop/nervous-system-reset-cards.pdf',
  'new-moon-starter-kit': '/shop/new-moon-starter-kit.pdf',
  'body-chart-guide': '/shop/body-chart-guide.pdf',
  'body-first-journal-capricorn-season': '/shop/body-first-journal-capricorn-season.pdf',
  // Sky Guides: no PDFs in the repo yet — Library re-downloads stay empty
  // until the files are added. Sales still land in the Library via the
  // Gumroad webhook; the buyer gets the file from Gumroad right after payment.
  'complete-cosmic-library': null,
  'cosmic-planner': null,
  'birth-chart-foundations': null,
  'eclipse-wisdom': null,
  'zodiac-year': null,
  'sky-guides-duo': null,
  'retrograde-reset': null,
  'lunar-living': null,
  'the-deepening': null,
  [GUIDE_BUNDLE_ID]: '/shop/moon-sign-body-guides-all-12.pdf',
  // One entry per Moon sign guide.
  ...Object.fromEntries(
    MOON_SIGNS.map((sign) => [
      guideVariantId(sign),
      `/shop/moon-sign-guide-${sign.toLowerCase()}.pdf`,
    ]),
  ),
}

/** One planner edition per month. A new edition must be made each month. */
export interface PlannerEdition {
  /** 'YYYY-MM', e.g. '2026-12'. */
  key: string
  label: string
  file: string
}

export const PLANNER_EDITIONS: PlannerEdition[] = [
  { key: '2026-12', label: 'December 2026', file: '/shop/ritual-planner-december-2026.pdf' },
  { key: '2027-01', label: 'January 2027', file: '/shop/ritual-planner-january-2027.pdf' },
]

/** The edition for the current month — the latest edition on or before today. */
export function getCurrentPlannerEdition(now = new Date()): PlannerEdition {
  const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const current = [...PLANNER_EDITIONS].reverse().find((e) => e.key <= key)
  return current ?? PLANNER_EDITIONS[PLANNER_EDITIONS.length - 1]
}

/** Editions before the current month, newest first. */
export function getPastPlannerEditions(now = new Date()): PlannerEdition[] {
  const current = getCurrentPlannerEdition(now)
  return PLANNER_EDITIONS.filter((e) => e.key < current.key).reverse()
}

/** The download URL for a product, or null when the file is not ready yet. */
export function getDownloadUrl(productId: string): string | null {
  if (productId === 'ritual-planner') return getCurrentPlannerEdition().file
  return DOWNLOAD_FILES[productId] ?? null
}

export interface DownloadFile {
  label: string
  url: string
  /** Storage object path for /api/shop?action=download, e.g. 'shop/ritual-planner-january-2027.pdf'. */
  storagePath: string
}

function toStoragePath(url: string): string {
  return url.replace(/^\//, '')
}

/**
 * Planner downloads for an owner: the current month's edition first,
 * then past editions they owned (editions on or before the month they
 * bought, or all past editions when the purchase date is unknown).
 */
export function getPlannerDownloads(purchasedAt: string | null): DownloadFile[] {
  const now = new Date()
  const current = getCurrentPlannerEdition(now)
  const out: DownloadFile[] = [
    {
      label: `Ritual Planner — ${current.label} (this month)`,
      url: current.file,
      storagePath: toStoragePath(current.file),
    },
  ]
  const ownedThrough = purchasedAt ? purchasedAt.slice(0, 7) : null
  for (const edition of getPastPlannerEditions(now)) {
    if (ownedThrough && edition.key > ownedThrough) continue
    out.push({
      label: `Ritual Planner — ${edition.label} edition`,
      url: edition.file,
      storagePath: toStoragePath(edition.file),
    })
  }
  return out
}

/**
 * All files a Library item delivers. Most products deliver one file; the
 * New Moon Starter Kit delivers its own guide PDF plus the three files
 * inside the kit (Rituals, Reset Cards, and the current month's Planner).
 */
export function getDownloadUrls(productId: string, purchasedAt: string | null = null): DownloadFile[] {
  if (productId === 'ritual-planner') return getPlannerDownloads(purchasedAt)
  if (productId === 'new-moon-starter-kit') {
    const planner = getCurrentPlannerEdition()
    return [
      { label: 'Starter Kit guide', url: '/shop/new-moon-starter-kit.pdf', storagePath: 'shop/new-moon-starter-kit.pdf' },
      { label: 'Moon Phase Release Rituals', url: '/shop/moon-phase-release-rituals.pdf', storagePath: 'shop/moon-phase-release-rituals.pdf' },
      { label: 'Nervous System Reset Cards', url: '/shop/nervous-system-reset-cards.pdf', storagePath: 'shop/nervous-system-reset-cards.pdf' },
      { label: `Ritual Planner — ${planner.label}`, url: planner.file, storagePath: toStoragePath(planner.file) },
    ]
  }
  const url = getDownloadUrl(productId)
  if (!url) return []
  return [{ label: 'Download', url, storagePath: toStoragePath(url) }]
}

export type SecureDownloadResult =
  | { ok: true; url: string; secure: true }
  | { ok: true; url: string; secure: false; reason: string }
  | { ok: false; error: string }

/**
 * Asks /api/shop?action=download for a signed Storage URL for a file the
 * caller owns. The endpoint verifies the ID token and the Library
 * entitlement server-side. While Storage is not yet set up the endpoint
 * answers 501 (storage_not_configured) and the caller falls back to the
 * public file URL — the files stay reachable until the switch-over is
 * done, so this fallback is temporary and logged.
 */
export async function requestSecureDownload(
  idToken: string,
  productId: string,
  file: DownloadFile,
): Promise<SecureDownloadResult> {
  try {
    const res = await fetch(apiUrl('/api/shop?action=download'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, productId, file: file.storagePath }),
    })
    const data = (await res.json()) as { url?: string; error?: string; code?: string }
    if (res.ok && data.url) return { ok: true, url: data.url, secure: true }
    if (res.status === 501 && data.code === 'storage_not_configured') {
      console.warn('Shop downloads are not on Storage yet — using the public file URL for now.')
      return { ok: true, url: file.url, secure: false, reason: 'Storage not set up yet' }
    }
    return { ok: false, error: data.error || 'Download failed — try again in a moment.' }
  } catch {
    return { ok: false, error: 'Download failed — check your connection and try again.' }
  }
}
