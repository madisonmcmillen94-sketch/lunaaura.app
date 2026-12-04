// Digital Ritual Shop catalog — server-side mirror of src/lib/shop.ts.
//
// This file REPLACES the old physical-goods catalog (stones, bracelet,
// incense, bath soak, shipping rates). The old catalog is still
// recoverable from git history on main. Prices are the blueprint's
// suggested prices to test, in cents.

export const SHOP_CATALOG: Record<string, { name: string; unitAmount: number }> = {
  'moon-phase-release-rituals': { name: 'Moon Phase Release Rituals', unitAmount: 900 },
  'nervous-system-reset-cards': { name: 'Nervous System Reset Cards', unitAmount: 1200 },
  'ritual-planner': { name: 'Ritual Planner', unitAmount: 800 },
  'new-moon-starter-kit': { name: 'New Moon Starter Kit', unitAmount: 1900 },
  'body-chart-guide': { name: 'The Body Chart Guide', unitAmount: 900 },
  'moon-sign-body-guides-all': { name: 'Moon Sign Body Guides — all 12', unitAmount: 2900 },
  'moon-sign-body-guide-aries': { name: 'Aries Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-taurus': { name: 'Taurus Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-gemini': { name: 'Gemini Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-cancer': { name: 'Cancer Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-leo': { name: 'Leo Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-virgo': { name: 'Virgo Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-libra': { name: 'Libra Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-scorpio': { name: 'Scorpio Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-sagittarius': { name: 'Sagittarius Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-capricorn': { name: 'Capricorn Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-aquarius': { name: 'Aquarius Moon Sign Body Guide', unitAmount: 600 },
  'moon-sign-body-guide-pisces': { name: 'Pisces Moon Sign Body Guide', unitAmount: 600 },
}

/**
 * Maps a Gumroad product permalink (the slug in the Gumroad product URL,
 * e.g. "moon-phase-release-rituals" in https://gumroad.com/l/...) to a
 * shop product id.
 *
 * PLACEHOLDER — Madison: when each product is created in Gumroad, add one
 * line per product here, e.g.
 *   'moon-phase-release-rituals': 'moon-phase-release-rituals',
 * Until a permalink is mapped, sales of that product land in
 * `unclaimedPurchases` and can be matched by hand (or claimed from the
 * Library once the mapping exists).
 */
export const GUMROAD_PERMALINK_TO_PRODUCT: Record<string, string> = {
  'gyeoh': 'new-moon-starter-kit',
  'tpawqh': 'moon-phase-release-rituals',
  'lasiwn': 'nervous-system-reset-cards',
  'olwldy': 'ritual-planner',
  'bxcefj': 'moon-sign-body-guide-aries',
  'nzyyfg': 'moon-sign-body-guide-taurus',
  'plxmwn': 'moon-sign-body-guide-gemini',
  'lrcohq': 'moon-sign-body-guide-cancer',
  'fbtcno': 'moon-sign-body-guide-leo',
  'uagrm': 'moon-sign-body-guide-virgo',
  'zajfcx': 'moon-sign-body-guide-libra',
  'nmrgp': 'moon-sign-body-guide-scorpio',
  'zqfnb': 'moon-sign-body-guide-sagittarius',
  'tfbnxc': 'moon-sign-body-guide-capricorn',
  'lmist': 'moon-sign-body-guide-aquarius',
  'wiefen': 'moon-sign-body-guide-pisces',
  'duvcek': 'moon-sign-body-guides-all',
  'body-chart-guide': 'body-chart-guide',
}
