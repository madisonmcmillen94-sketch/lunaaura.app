// Ritual Shop catalog — digital products only (Phase 1).
//
// This file REPLACES the old physical-goods catalog (stones, bracelet,
// incense, bath soak). The old shop sold stocked/shipped goods with a cart
// and a Stripe hosted-checkout redirect; the Ritual Shop blueprint requires
// zero inventory, instant digital delivery, and checkout that stays in the
// app. The old catalog is still recoverable from git history on main.
//
// Prices are the blueprint's suggested prices to test, not market-verified.
// Product files (PDFs) live in public/shop/ — see src/lib/downloads.ts.
// Cover art lives in public/shop/images/. Gumroad product URLs do not
// exist yet — see src/lib/gumroad.ts.

import { ZODIAC_SIGNS } from './zodiac'
import type { ZodiacSign } from './zodiac'

export type { ZodiacSign } from './zodiac'

/** Shown in the footer and on every product page (blueprint compliance rule). */
export const SHOP_DISCLAIMER =
  'For relaxation and self-reflection only. Not medical or mental health advice. If you are in crisis, contact a licensed professional or local emergency services.'

export type ShopProductKind = 'single' | 'guide-family'

export interface ShopProduct {
  id: string
  slug: string
  name: string
  /** Price in whole USD for a single product. Guide family uses `guidePrice` / `guideBundlePrice`. */
  price: number
  /** Label shown next to the name, e.g. "$9" or "from $6". */
  priceLabel: string
  tagline: string
  /** Short description (about three lines). Wellness wording only. */
  description: string
  whatsInside: string[]
  /** Note about the free sample page. */
  sampleNote: string
  /** Free sample PDF in public/shop/samples/, or undefined while no sample exists. */
  sampleUrl?: string
  /** Tailwind gradient classes for the placeholder cover art slot (1:1). */
  gradient: string
  /** Square cover art in public/shop/images/ (live title text sits on top). */
  image?: string
  kind: ShopProductKind
  /** Pinned first on the Shop landing page. */
  pinned?: boolean
  /** For kind === 'guide-family': price of one sign's guide. */
  guidePrice?: number
  /** For kind === 'guide-family': price of all 12 guides together. */
  guideBundlePrice?: number
}

/** 16:9 hero image for the Shop landing page. */
export const SHOP_HERO_IMAGE = '/shop/images/hero-16x9.jpg'

export const MOON_SIGNS: readonly ZodiacSign[] = ZODIAC_SIGNS

/** Gumroad/library id for one sign's guide. */
export function guideVariantId(sign: ZodiacSign): string {
  return `moon-sign-body-guide-${sign.toLowerCase()}`
}

/** Gumroad/library id for the all-12-guides bundle. */
export const GUIDE_BUNDLE_ID = 'moon-sign-body-guides-all'

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'new-moon-starter-kit',
    slug: 'new-moon-starter-kit',
    name: 'New Moon Starter Kit',
    price: 19,
    priceLabel: '$19',
    tagline: 'The Rituals, the Reset Cards, and the Planner together — everything you need to begin.',
    description:
      'The New Moon Starter Kit brings the three first Ritual Shop pieces together: eight moon-phase rituals, thirty reset cards, and the monthly planner. One purchase, instant access, and a steady place to start.',
    whatsInside: [
      'Moon Phase Release Rituals ($9 value)',
      'Nervous System Reset Cards ($12 value)',
      'Ritual Planner ($8 value)',
      'Instant access in your Library — print at home, keep forever',
    ],
    sampleNote: 'Try a two-page taste of the kit free — what’s inside and the short new-moon practice.',
    sampleUrl: '/shop/samples/new-moon-starter-kit-sample.pdf',
    gradient: 'from-indigo-950 via-violet-900 to-purple-800',
    image: '/shop/images/new-moon-starter-kit.jpg',
    kind: 'single',
    pinned: true,
  },
  {
    id: 'moon-phase-release-rituals',
    slug: 'moon-phase-release-rituals',
    name: 'Moon Phase Release Rituals',
    price: 9,
    priceLabel: '$9',
    tagline: 'Eight printable rituals, one for each moon phase — breath, gentle movement, and a slow body scan.',
    description:
      'A short practice for winding down, written for each of the eight moon phases. Print the page for the phase you are in, follow the breath and gentle movement at your own pace, and let the body scan close the practice. Each ritual takes about ten minutes and supports relaxation and grounding.',
    whatsInside: [
      '8 printable ritual pages — one for each moon phase',
      'Breath, gentle movement, and body-scan steps in every ritual',
      'A one-page quick guide for each phase',
      'Timed to the moon cycle — print the page for the phase you are in',
    ],
    sampleNote: 'Try the New Moon page free before you buy — one full ritual page, yours to keep.',
    sampleUrl: '/shop/samples/new-moon-ritual-sample.pdf',
    gradient: 'from-indigo-950 via-indigo-900 to-violet-800',
    image: '/shop/images/moon-phase-release-rituals.jpg',
    kind: 'single',
  },
  {
    id: 'nervous-system-reset-cards',
    slug: 'nervous-system-reset-cards',
    name: 'Nervous System Reset Cards',
    price: 12,
    priceLabel: '$12',
    tagline: 'Thirty two-minute grounding practices as a printable deck.',
    description:
      'Thirty small cards, each one a two-minute practice you can do anywhere — a slow breath, a stretch, a moment of noticing. Print the deck, cut the cards, and pull one whenever the day feels fast. A short practice for winding down, made to fit between things.',
    whatsInside: [
      '30 printable cards — one practice per card',
      'Each practice takes about two minutes',
      'Print at home, cut, and keep the deck nearby',
      'A one-page guide for using the deck',
    ],
    sampleNote: 'Try three cards free before you buy — a small taste of the deck, yours to keep.',
    sampleUrl: '/shop/samples/reset-cards-sample.pdf',
    gradient: 'from-violet-950 via-purple-900 to-fuchsia-900',
    image: '/shop/images/nervous-system-reset-cards.jpg',
    kind: 'single',
  },
  {
    id: 'body-chart-guide',
    slug: 'body-chart-guide',
    name: 'The Body Chart Guide',
    price: 9,
    priceLabel: '$9',
    tagline: 'Map what your body is telling you — a front-and-back outline, a color key, and a daily log.',
    description:
      'A gentle, printable guide to body charting — mark what you feel and where you feel it on a simple front-and-back outline, using colors, words, or numbers, and watch your patterns emerge over time. Includes the five-step body scan, a starter color key, a 7-day starter plan, and ready-to-print daily log pages.',
    whatsInside: [
      '25-page guide — the five-step body scan, the starter color key, and the 7-day starter plan',
      'Front-and-back body outline as a printable template',
      'One-page Daily Body Chart Log with four outlines',
      'Ready-to-print daily log pages and checklist',
    ],
    sampleNote: 'Try the free blank body chart page first — the same outline from the guide, free from Sky Lineages.',
    gradient: 'from-indigo-950 via-violet-900 to-amber-900',
    image: '/shop/images/body-chart-guide-cover-1600.jpg',
    kind: 'single',
  },
  {
    id: 'moon-sign-body-guides',
    slug: 'moon-sign-body-guides',
    name: 'Moon Sign Body Guides',
    price: 6,
    priceLabel: 'from $6',
    tagline: 'One short guide per Moon sign — how that sign’s body asks for safety, plus three practices.',
    description:
      'Twelve short guides, one for each Moon sign. Each guide describes how that sign tends to hold tension and offers three gentle practices for winding down. Buy one sign for $6, or all twelve for $29.',
    whatsInside: [
      'One guide per Moon sign — twelve in all',
      'Three practices in each guide',
      'A short note on how each sign’s body asks for safety',
      'Printable — yours to keep',
    ],
    sampleNote: 'Try the Aries guide’s first page free before you buy — one full page, yours to keep.',
    sampleUrl: '/shop/samples/aries-guide-sample.pdf',
    gradient: 'from-purple-950 via-indigo-900 to-sky-900',
    image: '/shop/images/moon-sign-body-guides.jpg',
    kind: 'guide-family',
    guidePrice: 6,
    guideBundlePrice: 29,
  },
  {
    id: 'ritual-planner',
    slug: 'ritual-planner',
    name: 'Ritual Planner',
    price: 8,
    priceLabel: '$8',
    tagline: 'A monthly planner pairing moon dates with a daily five-minute practice.',
    description:
      'A monthly planner pairing moon dates with a daily five-minute practice. Each edition covers one month — the current month’s edition is always the one you receive, with a new edition each month. A short practice for winding down, timed to the moon cycle — small enough to keep, steady enough to notice.',
    whatsInside: [
      'One month of daily pages — a five-minute practice for each day',
      'Moon dates marked on every page',
      'A new edition each month — the current month’s edition is always included',
      'Prints at home on standard paper',
    ],
    sampleNote: 'Try the first week of December free before you buy — one full week of practices, yours to keep.',
    sampleUrl: '/shop/samples/ritual-planner-sample.pdf',
    gradient: 'from-amber-900 via-yellow-800 to-indigo-900',
    image: '/shop/images/ritual-planner.jpg',
    kind: 'single',
  },
]

/** Shop landing order: pinned products first, then the rest in catalog order. */
export const SHOP_PRODUCTS_ORDERED: ShopProduct[] = [
  ...SHOP_PRODUCTS.filter((p) => p.pinned),
  ...SHOP_PRODUCTS.filter((p) => !p.pinned),
]

export function productBySlug(slug: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((p) => p.slug === slug)
}

export function productById(id: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((p) => p.id === id)
}

/** Human name for a library item id (single product, guide variant, or guide bundle). */
export function displayNameForLibraryId(id: string): string {
  if (id === GUIDE_BUNDLE_ID) return 'Moon Sign Body Guides — all 12'
  if (id.startsWith('moon-sign-body-guide-')) {
    const sign = id.replace('moon-sign-body-guide-', '')
    const label = sign.charAt(0).toUpperCase() + sign.slice(1)
    return `${label} Moon Sign Body Guide`
  }
  return productById(id)?.name ?? id
}
