// Ritual Shop landing page — digital products only, zero inventory.
//
// Shopper flow: browse → Buy button (Gumroad overlay, same page) → the
// file is delivered by Gumroad and also lands in the Library for
// re-downloads. Sign-in is required before purchase; the Buy button
// handles that. Nothing here ships, nothing is stocked.

import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../context/AuthContext'
import { SHOP_HERO_IMAGE, SHOP_PRODUCTS_ORDERED } from '../lib/shop'
import { ensureGumroadScript, useGumroadOverlayClose } from '../lib/gumroad'
import { moonSignGuidePerk, type MoonSignGuidePerk } from '../lib/library'
import BuyButton from '../components/BuyButton'
import ShopDisclaimer from '../components/ShopDisclaimer'

export default function Shop() {
  const { isAccount, tier } = useAuth()
  const [overlayClosed, dismissToast] = useGumroadOverlayClose()

  const [waitlistEmail, setWaitlistEmail] = useState('')
  const [waitlistState, setWaitlistState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')

  // All Access perk: your Moon sign guide, picked from your saved birth
  // chart. 'no-chart' means the member has not saved a chart yet.
  const [perk, setPerk] = useState<MoonSignGuidePerk | null>(null)
  const [perkState, setPerkState] = useState<'idle' | 'loading' | 'ready' | 'no-chart'>('idle')

  useEffect(() => {
    if (tier !== 'all_access') return
    setPerkState('loading')
    moonSignGuidePerk()
      .then((p) => {
        if (p) {
          setPerk(p)
          setPerkState('ready')
        } else {
          setPerk(null)
          setPerkState('no-chart')
        }
      })
      .catch(() => {
        setPerk(null)
        setPerkState('no-chart')
      })
  }, [tier])

  // Load Gumroad's overlay script so Buy buttons open the in-page checkout.
  useEffect(() => {
    ensureGumroadScript()
  }, [])

  async function joinWaitlist(e: FormEvent) {
    e.preventDefault()
    const email = waitlistEmail.trim()
    if (!email.includes('@')) {
      setWaitlistState('error')
      return
    }
    setWaitlistState('busy')
    try {
      await addDoc(collection(db, 'journalWaitlist'), {
        email,
        createdAt: serverTimestamp(),
      })
      setWaitlistState('done')
    } catch {
      // Firestore rules may not allow this write yet — say so honestly.
      setWaitlistState('error')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Hero — 16:9 image with the title as live text on top. */}
      <header className="relative mb-10 overflow-hidden rounded-3xl">
        <img
          src={SHOP_HERO_IMAGE}
          alt=""
          className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]"
        />
        <div className="absolute inset-0 bg-indigo-950/45" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-4xl text-amber-100 drop-shadow-lg sm:text-5xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
            The LunaAura Ritual Shop
          </h1>
          <p className="mt-3 max-w-xl text-base opacity-90 sm:text-lg">
            Printable rituals and guides that support relaxation and grounding — instant access, yours to keep.
          </p>
          <p className="mt-2 text-sm opacity-70">Digital only. Nothing to ship, nothing to wait for.</p>
        </div>
      </header>

      {overlayClosed && (
        <div className="mb-8 flex flex-col items-center gap-2 rounded-2xl border border-yellow-200/40 bg-white/10 p-4 text-center backdrop-blur sm:flex-row sm:justify-center">
          <span>Thank you — your download is in your Library.</span>
          <Link to="/library" className="font-semibold text-amber-200 underline">
            Open your Library →
          </Link>
          <button onClick={dismissToast} aria-label="Dismiss" className="text-sm opacity-60 underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SHOP_PRODUCTS_ORDERED.map((p) => (
          <article
            key={p.id}
            className="flex flex-col rounded-3xl border border-white/15 bg-white/5 p-6 shadow-xl backdrop-blur"
          >
            {/* Square 1:1 cover art (live title text on top); the gradient
                is the fallback if the image is missing. */}
            <div
              className={`relative mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${p.gradient}`}
            >
              {p.image && (
                <>
                  <img src={p.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-indigo-950/30" />
                </>
              )}
              <span
                className="relative z-10 px-4 text-center text-3xl text-amber-100 drop-shadow-lg"
                style={{ fontFamily: "'Great Vibes', cursive" }}
              >
                {p.name}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold">
                <Link to={`/shop/${p.slug}`} className="hover:underline">
                  {p.name}
                </Link>
              </h2>
              <span className="shrink-0 text-lg text-amber-200">{p.priceLabel}</span>
            </div>
            <p className="mt-1 italic opacity-80">{p.tagline}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed opacity-90">{p.description}</p>
            {p.kind === 'guide-family' ? (
              <Link
                to={`/shop/${p.slug}`}
                className="mt-4 inline-block rounded-full bg-amber-300 px-6 py-3 text-center font-semibold text-purple-950 transition hover:bg-amber-200"
              >
                Choose your sign - from $6
              </Link>
            ) : (
              <div className="mt-4">
                <BuyButton productId={p.id} price={p.price} returnTo={`/shop/${p.slug}`} className="w-full" />
              </div>
            )}
          </article>
        ))}

        {/* Ritual Journal — coming soon, waitlist only (no Printful in Phase 1). */}
        <article className="flex flex-col rounded-3xl border border-dashed border-white/25 bg-white/5 p-6 backdrop-blur">
          <div className="mb-4 flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 via-indigo-950 to-purple-950">
            <span
              className="px-4 text-center text-3xl text-amber-100/80"
              style={{ fontFamily: "'Great Vibes', cursive" }}
            >
              Ritual Journal
            </span>
          </div>
          <h2 className="text-xl font-semibold">Ritual Journal</h2>
          <p className="mt-1 italic opacity-80">Coming soon</p>
          <p className="mt-3 flex-1 text-sm leading-relaxed opacity-90">
            A print-on-demand journal with moon-phase prompts — made only after you order it. Join the waitlist and
            we will tell you when it opens.
          </p>
          {waitlistState === 'done' ? (
            <p className="mt-4 rounded-2xl bg-white/10 p-3 text-sm text-amber-100">
              You are on the list — we will email you when the journal opens.
            </p>
          ) : (
            <form onSubmit={joinWaitlist} className="mt-4 flex flex-col gap-2">
              <label htmlFor="journal-waitlist-email" className="sr-only">
                Email for the Ritual Journal waitlist
              </label>
              <input
                id="journal-waitlist-email"
                type="email"
                required
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                placeholder="Your email"
                className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm placeholder:text-[#8e85a8] focus:border-amber-200 focus:outline-none"
              />
              <button
                type="submit"
                disabled={waitlistState === 'busy'}
                className="rounded-full border border-amber-200/60 px-5 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-200/10 disabled:opacity-50"
              >
                {waitlistState === 'busy' ? 'Joining…' : 'Join the waitlist'}
              </button>
              {waitlistState === 'error' && (
                <p className="text-xs text-red-300">
                  That did not save — check the email address, or try again later.
                </p>
              )}
            </form>
          )}
        </article>
      </div>

      {/* All Access perk — your Moon sign guide, from your birth chart */}
      <section className="mt-10 rounded-3xl border border-amber-200/30 bg-amber-200/5 p-6 backdrop-blur">
        <h2 className="text-2xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
          All Access perk
        </h2>
        {tier === 'all_access' ? (
          perkState === 'ready' && perk ? (
            <p className="mt-2 leading-relaxed opacity-90">
              Your Moon sign guide — <strong>{perk.name}</strong> — is included with your All Access plan and is
              already waiting in your{' '}
              <Link to="/library" className="font-semibold text-amber-200 underline">
                Library
              </Link>
              .
            </p>
          ) : perkState === 'no-chart' ? (
            <p className="mt-2 leading-relaxed opacity-90">
              Your Moon sign guide is included with your All Access plan. Save your birth chart first and it will
              appear in your{' '}
              <Link to="/library" className="font-semibold text-amber-200 underline">
                Library
              </Link>{' '}
              —{' '}
              <Link to="/chart" className="font-semibold text-amber-200 underline">
                go to your Chart →
              </Link>
            </p>
          ) : (
            <p className="mt-2 leading-relaxed opacity-90">
              Your Moon sign guide is included with your All Access plan.
            </p>
          )
        ) : (
          <p className="mt-2 leading-relaxed opacity-90">
            All Access members get your Moon sign guide free — the guide for your Moon sign, picked from your birth
            chart.{' '}
            <Link to="/pricing" className="font-semibold text-amber-200 underline">
              See All Access →
            </Link>
          </p>
        )}
      </section>

      <p className="mt-8 text-center text-sm opacity-70">
        {isAccount ? (
          <>
            Your downloads live in your{' '}
            <Link to="/library" className="underline">
              Library
            </Link>{' '}
            — re-download anytime.
          </>
        ) : (
          <>
            <Link to="/login" className="underline">
              Sign in
            </Link>{' '}
            to buy — your downloads live in your Library, ready to re-download anytime.
          </>
        )}
      </p>
      <p className="mt-4 text-center text-sm">
        <Link to="/shop/policies" className="underline">
          Delivery &amp; refunds
        </Link>
      </p>
      <ShopDisclaimer className="mt-6 text-center" />
    </div>
  )
}
