// Library — the only place downloads live. It no longer has its own
// route: it renders as the "Your library" tab inside Resources
// (src/pages/Resources.tsx), which handles the signed-out state —
// this component assumes a signed-in user (load() early-returns
// without one, so rendering it signed-out would spin forever).
// the shopper owns: purchases recorded by the Gumroad webhook (and the
// Stripe webhook, when it writes shop entitlements), plus the All Access
// perk — your Moon sign guide, picked from your saved birth chart —
// which is unlocked by tier alone. Each item has a
// download button when its file is ready; otherwise an honest note that
// the file will be added here.
//
// "Claim my purchase": if a purchase was made with a different email than
// the account's, the claim button asks the server to match the account's
// email against unclaimed sales and move any matches into this Library.

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { displayNameForLibraryId } from '../lib/shop'
import { getDownloadUrls, requestSecureDownload, type DownloadFile } from '../lib/downloads'
import {
  claimPurchases,
  fetchLibrary,
  moonSignGuidePerk,
  perkLibraryItemFor,
  type LibraryItem,
} from '../lib/library'
import ShopDisclaimer from '../components/ShopDisclaimer'

export default function Library() {
  const { user, tier } = useAuth()
  const [items, setItems] = useState<LibraryItem[]>([])
  const [loading, setLoading] = useState(true)
  // All Access perk: 'loading' while the saved chart is read, 'ready'
  // with the member's own Moon sign guide, or 'no-chart' when no birth
  // chart is saved yet.
  const [perk, setPerk] = useState<LibraryItem | null>(null)
  const [perkState, setPerkState] = useState<'idle' | 'loading' | 'ready' | 'no-chart'>('idle')
  const [claimState, setClaimState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [claimMessage, setClaimMessage] = useState('')
  const [downloading, setDownloading] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState('')

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const owned = await fetchLibrary(user.uid)
    if (tier === 'all_access') {
      setPerkState('loading')
      const perkGuide = await moonSignGuidePerk()
      if (perkGuide) {
        const perkItem = perkLibraryItemFor(perkGuide.sign)
        setPerk(perkItem)
        setPerkState('ready')
        // Don't duplicate it if the member already bought that guide.
        const ownedIds = new Set(owned.map((i) => i.productId))
        setItems(ownedIds.has(perkItem.productId) ? owned : [perkItem, ...owned])
      } else {
        setPerk(null)
        setPerkState('no-chart')
        setItems(owned)
      }
    } else {
      setPerk(null)
      setPerkState('idle')
      setItems(owned)
    }
    setLoading(false)
  }, [user, tier])

  useEffect(() => {
    load()
  }, [load])

  /** Downloads go through /api/shop?action=download (signed Storage URL, after
   * the server checks the entitlement). Until Storage is set up, the
   * endpoint falls back to the public file URL — see downloads.ts. */
  async function download(productId: string, file: DownloadFile) {
    if (!user) return
    setDownloading(file.url)
    setDownloadError('')
    try {
      const idToken = await user.getIdToken()
      const result = await requestSecureDownload(idToken, productId, file)
      if (!result.ok) {
        setDownloadError(result.error)
        return
      }
      window.open(result.url, '_blank', 'noopener')
    } finally {
      setDownloading(null)
    }
  }

  async function claim() {
    if (!user) return
    setClaimState('busy')
    setClaimMessage('')
    try {
      const idToken = await user.getIdToken()
      const claimed = await claimPurchases(idToken)
      if (claimed.length === 0) {
        setClaimMessage(
          'No purchases found under this account’s email yet. If you bought with a different email, sign in with that email’s account — or contact us and we will match it by hand.',
        )
      } else {
        setClaimMessage(`Found ${claimed.length} purchase${claimed.length > 1 ? 's' : ''} — added to your Library below.`)
      }
      setClaimState('done')
      await load()
    } catch (err) {
      setClaimState('error')
      setClaimMessage(err instanceof Error ? err.message : 'Claim failed — try again in a moment.')
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
        Your Library
      </h1>
      <p className="mt-2 opacity-80">
        Everything you own, in one place. Downloads never expire — come back anytime.
      </p>

      {tier === 'all_access' && (
        <div className="mt-6 rounded-2xl border border-amber-200/30 bg-amber-200/5 p-4">
          {perkState === 'ready' && perk ? (
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">All Access perk:</span> your Moon sign guide —{' '}
              <strong>{perk.name}</strong> — is included with your plan and is listed below, free.
            </p>
          ) : perkState === 'no-chart' ? (
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">All Access perk:</span> your Moon sign guide is included with your
              plan. Save your birth chart first and it will appear here —{' '}
              <Link to="/chart" className="font-semibold text-amber-200 underline">
                go to your Chart →
              </Link>
            </p>
          ) : (
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">All Access perk:</span> your Moon sign guide is included with your
              plan.
            </p>
          )}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-[#8e85a8]">Loading your Library…</p>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-white/15 bg-white/5 p-6 text-center">
          <p className="opacity-80">Nothing here yet.</p>
          <p className="mt-2 text-sm opacity-70">
            When you buy a ritual or guide, it appears here for download — and stays here.
          </p>
          <p className="mt-4">
            <Link to="/shop" className="font-semibold text-amber-200 underline">
              Browse the Ritual Shop →
            </Link>
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {items.map((item) => {
            const downloads = getDownloadUrls(item.productId, item.purchasedAt)
            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-3xl border border-white/15 bg-white/5 p-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{displayNameForLibraryId(item.productId)}</p>
                  <p className="mt-1 text-xs opacity-60">
                    {item.source === 'perk'
                      ? 'Included with All Access — your Moon sign guide'
                      : item.source === 'claim'
                        ? 'Claimed purchase'
                        : `Purchased${item.purchasedAt ? ` · ${new Date(item.purchasedAt).toLocaleDateString()}` : ''}`}
                  </p>
                </div>
                {downloads.length > 0 ? (
                  <div className="flex shrink-0 flex-col gap-2">
                    {downloads.map((file) => (
                      <button
                        key={file.url}
                        onClick={() => download(item.productId, file)}
                        disabled={downloading === file.url}
                        className="rounded-full bg-amber-300 px-5 py-2 text-center text-sm font-semibold text-purple-950 transition hover:bg-amber-200 disabled:opacity-50"
                      >
                        {downloading === file.url ? 'Preparing…' : file.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="shrink-0 text-sm opacity-60">
                    Your file will be added here — Gumroad also emails it right after purchase.
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {downloadError && <p className="mt-4 text-sm text-red-300">{downloadError}</p>}

      <section className="mt-10 rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur">
        <h2 className="text-xl font-semibold">Bought with a different email?</h2>
        <p className="mt-2 text-sm leading-relaxed opacity-90">
          Purchases are matched to accounts by email. If you checked out with a different email than this account
          uses ({user?.email ?? 'unknown'}), use the button below and we will look for that purchase under this
          account&rsquo;s email and add it to your Library.
        </p>
        <button
          onClick={claim}
          disabled={claimState === 'busy'}
          className="mt-4 rounded-full border border-amber-200/60 px-5 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-200/10 disabled:opacity-50"
        >
          {claimState === 'busy' ? 'Checking…' : 'Claim my purchase'}
        </button>
        {claimMessage && (
          <p className={`mt-3 text-sm ${claimState === 'error' ? 'text-red-300' : 'opacity-90'}`}>{claimMessage}</p>
        )}
      </section>

      <p className="mt-8 text-sm">
        <Link to="/shop" className="underline">
          ← Back to the shop
        </Link>
      </p>
      <ShopDisclaimer className="mt-6" />
    </div>
  )
}
