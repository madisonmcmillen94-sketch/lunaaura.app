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
    id: 'body-first-journal-capricorn-season',
    slug: 'body-first-journal-capricorn-season',
    name: 'Body-First Journal: Capricorn Season (with Winter Solstice Ritual)',
    price: 9,
    priceLabel: '$9',
    tagline: 'A 4-week printable journal for Capricorn season that begins with the body, not the mind.',
    description:
      'A 4-week printable journal for Capricorn season that begins with the body, not the mind — with a daily check-in, weekly prompts, and a quiet winter solstice ritual for the longest night of the year. Print the 28 daily pages, mark where you hold tension, and build one steady foundation at a time.',
    whatsInside: [
      '42-page printable journal — Before You Begin, four weekly sections, and Season Review',
      'Winter Solstice Ritual on its own illustrated spread',
      '28 Daily Check-In pages, one per day, each with a body outline for marking sensations',
      'Weeks 1–4, each starting on its own page with prompts and writing space',
    ],
    sampleNote: 'No free sample for this one yet — the full 42-page journal is yours to print once you buy.',
    gradient: 'from-indigo-950 via-violet-900 to-amber-900',
    image: '/shop/images/body-first-journal-capricorn-cover-1600.jpg',
    kind: 'single',
  },
  {
    id: 'complete-cosmic-library',
    slug: 'complete-cosmic-library',
    name: 'The Complete Cosmic Library — All Six Sky Guides',
    price: 39,
    priceLabel: '$39',
    tagline: 'All six Sky Guides in one library — 116 pages, one Sky — Body — Log system.',
    description:
      'All six Sky Guides, one system: Sky — Body — Log, in the same words and the same body map as the LunaAura app. Lunar Living, Retrograde Reset, The Zodiac Year, Eclipse Wisdom, Birth Chart Foundations, and The Cosmic Planner — 116 pages in total. Bought separately, the six come to $68.',
    whatsInside: [
      'Lunar Living (17 pages) — the Moon’s eight phases, one full practice page each',
      'Retrograde Reset (17 pages) — retrograde seasons as review, repair, and rest',
      'The Zodiac Year (24 pages) — the twelve signs, each keyed to its region of the body',
      'Eclipse Wisdom (13 pages) — eclipse seasons, astronomy first',
      'Birth Chart Foundations (19 pages) — your chart read in your body',
      'The Cosmic Planner (26 pages) — the loop as a monthly practice, re-printable all year',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-indigo-950 via-purple-900 to-amber-800',
    image: '/shop/images/complete-cosmic-library.png',
    kind: 'single',
  },
  {
    id: 'lunar-living',
    slug: 'lunar-living',
    name: 'Lunar Living — A Guide to the Moon’s Phases',
    price: 9,
    priceLabel: '$9',
    tagline: 'The Moon’s eight phases, one full practice page each — move with the month, in your body first.',
    description:
      'The Moon moves through eight phases every month. This 17-page guided workbook teaches you to move with them — in your body first. Each phase gets its own full page: a sky note, a short body practice, before-and-after tension scales, and journal prompts, all in LunaAura’s Sky — Body — Log loop.',
    whatsInside: [
      '17 pages — one full practice page per Moon phase',
      'A sky note, a body practice, tension scales, and journal prompts for each phase',
      'Dedicated body-map log pages for the New Moon and Full Moon',
      'A monthly rhythm and cycle tracker to close the guide',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-indigo-950 via-indigo-800 to-sky-900',
    image: '/shop/images/lunar-living.png',
    kind: 'single',
  },
  {
    id: 'retrograde-reset',
    slug: 'retrograde-reset',
    name: 'Retrograde Reset — A Seasonal Guide to Slowing Down on Purpose',
    price: 12,
    priceLabel: '$12',
    tagline: 'Retrograde seasons as a practice of review, repair, and rest — a slower pace, on purpose.',
    description:
      'Retrograde seasons ask for a different pace. This 17-page workbook gives that pace a practice, built on LunaAura’s loop: Sky — Body — Log. It opens with what retrograde actually is, astronomically, then walks the season in order — Threshold, daily check-ins, three Deep Days, and Integration.',
    whatsInside: [
      '17 pages — the season walked in order, Threshold to Integration',
      'A daily two-minute body check-in with weekly trackers',
      'Three Deep Days — Review, Repair, Rest — each with its own body practice and record page',
      'An Integration section for moving forward after the season',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-violet-950 via-purple-900 to-indigo-900',
    image: '/shop/images/retrograde-reset.png',
    kind: 'single',
  },
  {
    id: 'zodiac-year',
    slug: 'zodiac-year',
    name: 'The Zodiac Year — A Season-by-Season Guide to the Twelve Signs',
    price: 12,
    priceLabel: '$12',
    tagline: 'The twelve signs in the order the year moves — each one keyed to its region of the body.',
    description:
      'One sign at a time, in the order the year actually moves. Each of the twelve signs gets a full page in the Sky — Body — Log loop: the season it belongs to, the part of the body the old tradition mapped to it — the same map your LunaAura Chart page prints — a practice for that region, and prompts to log what you actually notice.',
    whatsInside: [
      '24 pages — one full page per sign, in the order the year moves',
      'The four turns of the year — equinoxes and solstices as astronomy, cardinal signs as tradition',
      'Designed tables for all twelve signs, elements, and modalities',
      'A practice for each sign’s body region, plus log prompts',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-purple-950 via-violet-900 to-indigo-800',
    image: '/shop/images/zodiac-year.png',
    kind: 'single',
  },
  {
    id: 'eclipse-wisdom',
    slug: 'eclipse-wisdom',
    name: 'Eclipse Wisdom — A Grounded Guide to Eclipse Seasons',
    price: 9,
    priceLabel: '$9',
    tagline: 'Eclipse seasons, astronomy first — a grounded way to work the season, Sky — Body — Log.',
    description:
      'Astronomy first, symbolism second — labeled as such. What an eclipse actually is, how solar and lunar eclipses differ, and a grounded way to work an eclipse season: Sky — Body — Log, with full working pages for both kinds of eclipse, a Before / During / After rhythm, and a record page built on the body map.',
    whatsInside: [
      '13 pages — full working pages for solar and lunar eclipses',
      'A Before / During / After rhythm for the season',
      'A record page built on the body map',
      'The solar-viewing safety page, kept exact — how to view a solar eclipse without harming your eyes',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-zinc-900 via-indigo-950 to-amber-900',
    image: '/shop/images/eclipse-wisdom.png',
    kind: 'single',
  },
  {
    id: 'birth-chart-foundations',
    slug: 'birth-chart-foundations',
    name: 'Birth Chart Foundations — Read Your Chart in Your Body',
    price: 12,
    priceLabel: '$12',
    tagline: 'Your chart read in your body — the written companion to the Chart in the LunaAura app.',
    description:
      'The written companion to the LunaAura app’s Chart feature — and it starts where the chart itself started: as a record of the body. Tradition labeled as tradition, astronomy stated as fact, and the two never blurred. Birth time as the foundation: why LunaAura requires it to save a chart, what it moves — your Rising sign and houses — and what a best estimate can and cannot do.',
    whatsInside: [
      '19 pages — the chart’s roots as a body record',
      'Birth time as the foundation — Rising sign, houses, and best estimates',
      'Tradition labeled as tradition; astronomy stated as fact',
      'The same body map and vocabulary as the LunaAura app',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-slate-900 via-indigo-950 to-violet-900',
    image: '/shop/images/birth-chart-foundations.png',
    kind: 'single',
  },
  {
    id: 'cosmic-planner',
    slug: 'cosmic-planner',
    name: 'The Cosmic Planner — A Monthly Practice of Sky, Body, and Log',
    price: 14,
    priceLabel: '$14',
    tagline: 'A monthly planner built on the loop — Sky, Body, Log — with a pattern that runs all year.',
    description:
      'A planner built on the loop: Sky — Body — Log, one month at a time. Inside: a full sample month — a setup page, four weekly pages, a transit log in the same vocabulary your LunaAura app uses, a 28-row habit and energy tracker, and a month-end review with the body map — then the same blank pattern for two more months. Photocopy or re-print the monthly pattern and it runs all year.',
    whatsInside: [
      '26 pages — a full sample month plus the blank pattern for two more months',
      'Four weekly pages — sky strip, rotating body practice, tension scale, three-things panel',
      'A transit log in the LunaAura app’s vocabulary, plus a 28-row habit and energy tracker',
      'A month-end review with the body map — re-printable all year',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-violet-950 via-indigo-900 to-amber-900',
    image: '/shop/images/cosmic-planner.png',
    kind: 'single',
  },
  {
    id: 'sky-guides-duo',
    slug: 'sky-guides-duo',
    name: 'Sky Guides Duo — Lunar Living + Retrograde Reset',
    price: 17,
    priceLabel: '$17',
    tagline: 'Lunar Living and Retrograde Reset in one download — the monthly cycle and the retrograde season.',
    description:
      'Both LunaAura Sky Guides in one download — the monthly cycle and the retrograde season, in the same Sky — Body — Log practice. Lunar Living (17 pages): all eight Moon phases, each with a sky note, a body practice, tension scales, and journal prompts. Retrograde Reset (17 pages): the retrograde season from Threshold to Integration.',
    whatsInside: [
      '34 pages — Lunar Living (17) and Retrograde Reset (17) in one download',
      'All eight Moon phases, each with a sky note, body practice, and prompts',
      'The retrograde season from Threshold to Integration, with Deep Days',
      'Body-map log pages for the New and Full Moon, plus a cycle tracker',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-indigo-950 via-violet-800 to-fuchsia-900',
    image: '/shop/images/sky-guides-duo.png',
    kind: 'single',
  },
  {
    id: 'the-deepening',
    slug: 'the-deepening',
    name: 'The Deepening — A Four-Week Workbook of Body, Breath, and Sky',
    price: 14,
    priceLabel: '$14',
    tagline: 'Twenty-eight days of noticing, in four movements — the premium companion to the free 7-day guide.',
    description:
      'The Deepening is where noticing becomes a practice — twenty-eight days of it, in four movements, in a book built to feel like the quiet place it asks you to enter: midnight pages, old gold, a moon that grows across the month as you do the work. The premium companion to the free 7-Day Nervous System Reset Guide.',
    whatsInside: [
      '28 days in four movements — Week 1: Notice, and three more weeks of deepening',
      'Twenty minutes a day — body, breath, and sky',
      'A moon that grows across the month as you do the work',
      'Midnight pages in old gold — built to feel like a quiet place',
    ],
    sampleNote: 'Try the free 7-day Sky Lineages 101 course first — the same Sky — Body — Log loop, free.',
    gradient: 'from-slate-950 via-violet-950 to-amber-900',
    image: '/shop/images/the-deepening.png',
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
