// The one Buy button used everywhere in the Ritual Shop.
//
// Rules (blueprint):
// - One label everywhere: "Get it now - $X".
// - The shopper never sees which tool sits behind it.
// - Sign-in is required before purchase: if signed out, the button takes
//   the shopper to sign in first, then back to the same product.
// - If the product is not configured in Gumroad yet, the button is a
//   disabled "Available soon" — never a dead link.
// - When configured, the button is a Gumroad overlay link
//   (class "gumroad-button"), so checkout opens as a panel on the same
//   page and the shopper never leaves lunaaura.online.

import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getGumroadUrl } from '../lib/gumroad'

export default function BuyButton({
  productId,
  price,
  returnTo,
  className = '',
}: {
  /** Shop product id (or guide variant id) — must match src/lib/gumroad.ts. */
  productId: string
  /** Whole-dollar price shown on the button. */
  price: number
  /** Where to return after sign-in (usually the product page). */
  returnTo: string
  className?: string
}) {
  const { isAccount, loading } = useAuth()
  const navigate = useNavigate()

  const baseClass = `inline-block rounded-full bg-amber-300 px-6 py-3 text-center font-semibold text-purple-950 transition hover:bg-amber-200 ${className}`

  if (loading) {
    return (
      <button disabled className={`${baseClass} opacity-50`}>
        One moment…
      </button>
    )
  }

  if (!isAccount) {
    return (
      <button
        onClick={() => navigate('/login', { state: { from: returnTo } })}
        className={baseClass}
      >
        Get it now - ${price}
      </button>
    )
  }

  const gumroadUrl = getGumroadUrl(productId)
  if (!gumroadUrl) {
    return (
      <button disabled title="This product is not on sale yet" className={`${baseClass} cursor-not-allowed opacity-50`}>
        Available soon
      </button>
    )
  }

  return (
    <a href={gumroadUrl} className={`gumroad-button ${baseClass}`}>
      Get it now - ${price}
    </a>
  )
}
