// Thank-you page — shown after checkout returns, and linked from the
// toast that appears when the Gumroad overlay closes.
//
// Phase 1: Stripe Embedded Checkout is NOT built (the All Access perk is
// free, so nothing is charged through Stripe for the shop). This page
// still handles the `?checkout=success|cancelled` params for any Stripe
// return, and the Gumroad path, which has no redirect — Gumroad shows
// its own confirmation inside the overlay and the file is emailed to the
// buyer.

import { Link, useSearchParams } from 'react-router-dom'
import ShopDisclaimer from '../components/ShopDisclaimer'

export default function ShopThankYou() {
  const [params] = useSearchParams()
  const checkoutState = params.get('checkout')

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      {checkoutState === 'cancelled' ? (
        <>
          <h1 className="text-4xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
            Checkout was cancelled
          </h1>
          <p className="mt-3 opacity-80">Nothing was charged. Your picks are still in the shop whenever you are ready.</p>
        </>
      ) : (
        <>
          <h1 className="text-4xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
            Thank you
          </h1>
          <p className="mt-3 leading-relaxed opacity-90">
            Your download is on its way — Gumroad emails the file right after payment, and it is also kept in your
            Library so you can re-download it anytime.
          </p>
        </>
      )}
      <p className="mt-8">
        <Link
          to="/library"
          className="inline-block rounded-full bg-amber-300 px-6 py-3 font-semibold text-purple-950 transition hover:bg-amber-200"
        >
          Open your Library →
        </Link>
      </p>
      <p className="mt-4 text-sm">
        <Link to="/shop" className="underline">
          ← Back to the shop
        </Link>
      </p>
      <ShopDisclaimer className="mt-10" />
    </div>
  )
}
