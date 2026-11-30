// The disclaimer the blueprint requires on every product page and in the
// footer. Wellness wording only — no medical claims, no promised results.

import { SHOP_DISCLAIMER } from '../lib/shop'

export default function ShopDisclaimer({ className = '' }: { className?: string }) {
  return <p className={`text-xs opacity-60 ${className}`}>{SHOP_DISCLAIMER}</p>
}
