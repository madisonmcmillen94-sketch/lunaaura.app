// Gumroad overlay checkout for the Ritual Shop.
//
// HOW IT WORKS (blueprint): digital downloads go through Gumroad's Modal
// Overlay widget — a script tag plus a link with class "gumroad-button".
// The overlay opens Gumroad's own checkout inside the page, so the shopper
// never leaves lunaaura.online. The popup runs Gumroad's checkout and
// cannot be restyled.
//
// SETUP STILL NEEDED (Phase 0, not done yet):
// 1. Create each product in Gumroad (gumroad.com) and copy its product URL
//    (e.g. https://gumroad.com/l/moon-phase-release-rituals).
// 2. Paste each URL into GUMROAD_PRODUCTS below, keyed by product id.
//    Guide variants use one entry per sign (see shop.ts guideVariantId)
//    plus one for the all-12 bundle (GUIDE_BUNDLE_ID).
// 3. There is NO "straight to checkout" toggle in the current Gumroad
//    editor (checked Nov 30, 2026). Straight-to-checkout is done with the
//    checkout URL: the product URL with "?wanted=true" appended
//    (Gumroad help article 144, "Send customers to the payment form").
//    Store that checkout URL here, not the plain product URL, so the
//    overlay opens at the payment form with no product page in between.
// 4. Set the sale-notification ("Ping") URL — see api/gumroad-webhook.ts.
//
// Until a URL is pasted, the Buy button for that product renders as a
// disabled "Available soon" button — never a dead link.

import { useEffect, useState } from 'react'
import { GUIDE_BUNDLE_ID, guideVariantId, MOON_SIGNS } from './shop'

export const GUMROAD_OVERLAY_SCRIPT = 'https://gumroad.com/js/gumroad.js'

/**
 * Gumroad product URL per shop product id, or null while unconfigured.
 * PLACEHOLDER — Madison: replace each null with the real Gumroad product
 * URL once the product exists in Gumroad.
 */
export const GUMROAD_PRODUCTS: Record<string, string | null> = {
  'moon-phase-release-rituals': 'https://9039124990590.gumroad.com/l/tpawqh?wanted=true',
  'nervous-system-reset-cards': 'https://9039124990590.gumroad.com/l/lasiwn?wanted=true',
  'ritual-planner': 'https://9039124990590.gumroad.com/l/olwldy?wanted=true',
  'new-moon-starter-kit': 'https://9039124990590.gumroad.com/l/gyeoh?wanted=true',
  'body-chart-guide': 'https://9039124990590.gumroad.com/l/body-chart-guide?wanted=true',
  'body-first-journal-capricorn-season': 'https://9039124990590.gumroad.com/l/yaocru?wanted=true',
  'complete-cosmic-library': 'https://9039124990590.gumroad.com/l/complete-cosmic-library?wanted=true',
  'cosmic-planner': 'https://9039124990590.gumroad.com/l/cosmic-planner?wanted=true',
  'birth-chart-foundations': 'https://9039124990590.gumroad.com/l/birth-chart-foundations?wanted=true',
  'eclipse-wisdom': 'https://9039124990590.gumroad.com/l/eclipse-wisdom?wanted=true',
  'zodiac-year': 'https://9039124990590.gumroad.com/l/zodiac-year?wanted=true',
  'sky-guides-duo': 'https://9039124990590.gumroad.com/l/sky-guides-duo?wanted=true',
  'retrograde-reset': 'https://9039124990590.gumroad.com/l/retrograde-reset?wanted=true',
  'lunar-living': 'https://9039124990590.gumroad.com/l/lunar-living?wanted=true',
  'the-deepening': 'https://9039124990590.gumroad.com/l/the-deepening?wanted=true',
  [GUIDE_BUNDLE_ID]: 'https://9039124990590.gumroad.com/l/duvcek?wanted=true',
  // One entry per Moon sign guide ($6 each).
  ...Object.fromEntries(MOON_SIGNS.map((sign) => [guideVariantId(sign), null as string | null])),
  'moon-sign-body-guide-aries': 'https://9039124990590.gumroad.com/l/bxcefj?wanted=true',
  'moon-sign-body-guide-taurus': 'https://9039124990590.gumroad.com/l/nzyyfg?wanted=true',
  'moon-sign-body-guide-gemini': 'https://9039124990590.gumroad.com/l/plxmwn?wanted=true',
  'moon-sign-body-guide-cancer': 'https://9039124990590.gumroad.com/l/lrcohq?wanted=true',
  'moon-sign-body-guide-leo': 'https://9039124990590.gumroad.com/l/fbtcno?wanted=true',
  'moon-sign-body-guide-virgo': 'https://9039124990590.gumroad.com/l/uagrm?wanted=true',
  'moon-sign-body-guide-libra': 'https://9039124990590.gumroad.com/l/zajfcx?wanted=true',
  'moon-sign-body-guide-scorpio': 'https://9039124990590.gumroad.com/l/nmrgp?wanted=true',
  'moon-sign-body-guide-sagittarius': 'https://9039124990590.gumroad.com/l/zqfnb?wanted=true',
  'moon-sign-body-guide-capricorn': 'https://9039124990590.gumroad.com/l/tfbnxc?wanted=true',
  'moon-sign-body-guide-aquarius': 'https://9039124990590.gumroad.com/l/lmist?wanted=true',
  'moon-sign-body-guide-pisces': 'https://9039124990590.gumroad.com/l/wiefen?wanted=true',
}

/** The Gumroad checkout URL for a product, or null when it is not configured yet. */
export function getGumroadUrl(productId: string): string | null {
  return GUMROAD_PRODUCTS[productId] ?? null
}

let scriptPromise: Promise<boolean> | null = null

/**
 * Loads Gumroad's overlay script once. Resolves true when the script is
 * ready (or was already loaded), false if it failed to load.
 * Gumroad's script binds a document-level click handler for
 * `.gumroad-button` links, so links rendered after load still open the
 * overlay — but call this on page mount anyway so the script is present
 * before the shopper can click.
 */
export function ensureGumroadScript(): Promise<boolean> {
  if (typeof document === 'undefined') return Promise.resolve(false)
  if (document.querySelector(`script[src="${GUMROAD_OVERLAY_SCRIPT}"]`)) {
    return Promise.resolve(true)
  }
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = GUMROAD_OVERLAY_SCRIPT
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => {
      scriptPromise = null
      resolve(false)
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/**
 * Best-effort watcher: returns true once after the Gumroad overlay has
 * opened and then closed on this page. Gumroad exposes no close callback,
 * so this watches the DOM for the overlay's iframe/container appearing
 * and then disappearing. If the overlay never opens, nothing happens.
 * Call `dismiss()` to hide the toast again.
 */
export function useGumroadOverlayClose(): [boolean, () => void] {
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    let sawOverlay = false
    let done = false
    const matchesOverlay = (el: Element): boolean => {
      if (el.tagName === 'IFRAME') {
        const src = (el as HTMLIFrameElement).src ?? ''
        if (src.includes('gumroad.com')) return true
      }
      const cls = typeof el.className === 'string' ? el.className : ''
      return cls.includes('gumroad-overlay') || el.id.startsWith('gumroad')
    }
    const scan = (root: ParentNode): boolean => {
      const els = root.querySelectorAll('iframe, div')
      for (const el of els) if (matchesOverlay(el)) return true
      return false
    }
    const observer = new MutationObserver(() => {
      if (done) return
      const present = scan(document.body)
      if (present) sawOverlay = true
      else if (sawOverlay) {
        done = true
        observer.disconnect()
        setClosed(true)
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return [closed, () => setClosed(false)]
}
