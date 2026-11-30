import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SHOP_PRODUCTS, FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING } from '../lib/shop'
import { auth, ensureAnonymousUser } from '../lib/firebase'

export default function Shop() {
  const [params] = useSearchParams()
  const checkoutState = params.get('checkout')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const entries = useMemo(() => Object.entries(cart).filter(([, q]) => q > 0), [cart])
  const subtotal = entries.reduce(
    (sum, [id, q]) => sum + (SHOP_PRODUCTS.find((p) => p.id === id)?.price ?? 0) * q,
    0,
  )
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING

  function add(id: string) {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }))
  }
  function removeOne(id: string) {
    setCart((c) => {
      const q = (c[id] ?? 0) - 1
      const next = { ...c }
      if (q <= 0) delete next[id]
      else next[id] = q
      return next
    })
  }

  async function checkout() {
    setBusy(true)
    setError(null)
    try {
      const w = window as unknown as { gtag?: (...args: unknown[]) => void }
      if (w.gtag) w.gtag('event', 'begin_checkout', { currency: 'USD', value: subtotal })
      await ensureAnonymousUser()
      const user = auth.currentUser
      if (!user) throw new Error('no user')
      const idToken = await user.getIdToken()
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: entries.map(([id, qty]) => ({ id, qty })),
          idToken,
        }),
      })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) throw new Error(data.error || 'Checkout failed')
      window.location.href = data.url
    } catch {
      setError('Something went wrong starting checkout. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-10 text-center">
        <h1 className="text-5xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
          The LunaAura Shop
        </h1>
        <p className="mt-3 text-lg opacity-80">Come Back To Your Body — ritual goods for the practice.</p>
        <p className="mx-auto mt-2 max-w-2xl text-sm opacity-70">
          Every order is prepared by hand in small batches within 7–10 business days, then shipped with tracking.
          Most orders arrive within 2–4 weeks. US shipping only.
        </p>
      </header>

      {checkoutState === 'success' && (
        <div className="mb-8 rounded-2xl border border-yellow-200/40 bg-white/10 p-4 text-center backdrop-blur">
          Thank you — your order is in. It will be prepared within 7–10 business days and shipped with tracking.
        </div>
      )}
      {checkoutState === 'cancelled' && (
        <div className="mb-8 rounded-2xl border border-white/20 bg-white/5 p-4 text-center backdrop-blur">
          Checkout was cancelled — your cart is still here whenever you are ready.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {SHOP_PRODUCTS.map((p) => (
          <article key={p.id} className="rounded-3xl border border-white/15 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="mb-4 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-900">
              <span className="px-4 text-center text-3xl text-amber-200" style={{ fontFamily: "'Great Vibes', cursive" }}>
                {p.name}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold">{p.name}</h2>
              <span className="text-lg text-amber-200">${p.price}</span>
            </div>
            <p className="mt-1 italic opacity-80">{p.tagline}</p>
            <p className="mt-3 text-sm leading-relaxed opacity-90">{p.description}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm opacity-90">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm opacity-80">
              <span className="font-semibold">In practice:</span> {p.inPractice}
            </p>
            <p className="mt-3 text-xs opacity-60">
              In the box: {p.inBox.join(' · ')}. {p.shipsFrom}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => add(p.id)}
                className="rounded-full bg-amber-300 px-5 py-2 font-semibold text-purple-950 transition hover:bg-amber-200"
              >
                Add to cart
              </button>
              {(cart[p.id] ?? 0) > 0 && (
                <span className="flex items-center gap-2 text-sm">
                  <button onClick={() => removeOne(p.id)} className="rounded-full border border-white/30 px-2">
                    −
                  </button>
                  {cart[p.id]} in cart
                  <button onClick={() => add(p.id)} className="rounded-full border border-white/30 px-2">
                    +
                  </button>
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      <section className="mt-10 rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur">
        <h2 className="text-2xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
          Your cart
        </h2>
        {entries.length === 0 ? (
          <p className="mt-2 opacity-70">Your cart is empty.</p>
        ) : (
          <>
            <ul className="mt-3 space-y-1 text-sm">
              {entries.map(([id, q]) => {
                const p = SHOP_PRODUCTS.find((x) => x.id === id)
                if (!p) return null
                return (
                  <li key={id} className="flex justify-between">
                    <span>
                      {p.name} × {q}
                    </span>
                    <span>${p.price * q}</span>
                  </li>
                )
              })}
            </ul>
            <div className="mt-3 space-y-1 border-t border-white/10 pt-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping {subtotal >= FREE_SHIPPING_THRESHOLD ? '(free over $50)' : ''}</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>${(subtotal + shipping).toFixed(2)}</span>
              </div>
            </div>
            {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
            <button
              onClick={checkout}
              disabled={busy}
              className="mt-4 rounded-full bg-amber-300 px-6 py-3 font-semibold text-purple-950 transition hover:bg-amber-200 disabled:opacity-50"
            >
              {busy ? 'Opening secure checkout…' : 'Checkout'}
            </button>
            <p className="mt-3 text-xs opacity-60">
              Secure checkout on lunaaura.online, powered by Stripe. Shipping address is collected at checkout (US only).
            </p>
          </>
        )}
        <p className="mt-4 text-sm">
          <Link to="/shop/policies" className="underline">
            Shipping &amp; Returns
          </Link>
        </p>
      </section>
    </div>
  )
}
