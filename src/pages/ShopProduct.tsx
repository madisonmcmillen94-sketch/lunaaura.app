// Ritual Shop product page — one product, one Buy button, instant access.
//
// Guide family (Moon Sign Body Guides): the shopper picks one sign ($6)
// or all twelve ($29); the Buy button follows the pick.

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { GUIDE_BUNDLE_ID, MOON_SIGNS, guideVariantId, productBySlug, type ZodiacSign } from '../lib/shop'
import { ensureGumroadScript, useGumroadOverlayClose } from '../lib/gumroad'
import BuyButton from '../components/BuyButton'
import ShopDisclaimer from '../components/ShopDisclaimer'

export default function ShopProduct() {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? productBySlug(slug) : undefined
  const [overlayClosed, dismissToast] = useGumroadOverlayClose()
  const [pickedSign, setPickedSign] = useState<ZodiacSign | 'all'>('all')

  useEffect(() => {
    ensureGumroadScript()
  }, [])

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-3xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
          That product isn&rsquo;t here
        </h1>
        <p className="mt-3 opacity-80">It may have moved, or the link may be out of date.</p>
        <p className="mt-6">
          <Link to="/shop" className="font-semibold text-amber-200 underline">
            ← Back to the shop
          </Link>
        </p>
      </div>
    )
  }

  const isFamily = product.kind === 'guide-family'
  // What the Buy button charges for: the picked sign, or the all-12 bundle.
  const buyProductId = isFamily
    ? pickedSign === 'all'
      ? GUIDE_BUNDLE_ID
      : guideVariantId(pickedSign)
    : product.id
  const buyPrice = isFamily
    ? pickedSign === 'all'
      ? (product.guideBundlePrice ?? 29)
      : (product.guidePrice ?? 6)
    : product.price
  const buyLabel =
    isFamily && pickedSign !== 'all' ? `${pickedSign} Moon Sign Body Guide` : product.name

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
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

      <p className="text-sm">
        <Link to="/shop" className="underline opacity-70">
          ← Back to the shop
        </Link>
      </p>

      {/* Square 1:1 cover art (live title text on top); the gradient
          is the fallback if the image is missing. */}
      <div
        className={`relative mt-4 flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br sm:aspect-[4/3] ${product.gradient}`}
      >
        {product.image && (
          <>
            <img src={product.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-indigo-950/30" />
          </>
        )}
        <span
          className="relative z-10 px-4 text-center text-4xl text-amber-100 drop-shadow-lg"
          style={{ fontFamily: "'Great Vibes', cursive" }}
        >
          {product.name}
        </span>
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-3">
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <span className="shrink-0 text-2xl text-amber-200">
          {isFamily ? (pickedSign === 'all' ? `$${product.guideBundlePrice}` : `$${product.guidePrice}`) : product.priceLabel}
        </span>
      </div>
      <p className="mt-1 italic opacity-80">{product.tagline}</p>
      <p className="mt-4 leading-relaxed opacity-90">{product.description}</p>

      <h2 className="mt-8 text-xl font-semibold">What&rsquo;s inside</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 opacity-90">
        {product.whatsInside.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {isFamily && (
        <>
          <h2 className="mt-8 text-xl font-semibold">Choose your guide</h2>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {MOON_SIGNS.map((sign) => (
              <button
                key={sign}
                onClick={() => setPickedSign(sign)}
                aria-pressed={pickedSign === sign}
                className={`rounded-full border px-3 py-2 text-sm transition ${
                  pickedSign === sign
                    ? 'border-amber-200 bg-amber-200/15 font-semibold text-amber-100'
                    : 'border-white/20 text-[#e9e4f5] hover:bg-white/5'
                }`}
              >
                {sign} · $6
              </button>
            ))}
            <button
              onClick={() => setPickedSign('all')}
              aria-pressed={pickedSign === 'all'}
              className={`rounded-full border px-3 py-2 text-sm transition ${
                pickedSign === 'all'
                  ? 'border-amber-200 bg-amber-200/15 font-semibold text-amber-100'
                  : 'border-white/20 text-[#e9e4f5] hover:bg-white/5'
              }`}
            >
              All 12 · $29
            </button>
          </div>
        </>
      )}

      <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4">
        {product.sampleUrl ? (
          <>
            <p className="text-sm opacity-90">
              <span className="font-semibold">Free sample:</span> {product.sampleNote}
            </p>
            <p className="mt-3">
              <a
                href={product.sampleUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-amber-200 underline"
              >
                Download the free sample (PDF) →
              </a>
            </p>
          </>
        ) : (
          <p className="text-sm opacity-90">
            <span className="font-semibold">Free sample:</span> {product.sampleNote}
          </p>
        )}
      </div>

      <div className="mt-8">
        <BuyButton productId={buyProductId} price={buyPrice} returnTo={`/shop/${product.slug}`} className="w-full sm:w-auto" />
        <p className="mt-3 text-sm opacity-70">
          Buying: {buyLabel}. Access is instant — your file is delivered right after payment and kept in your{' '}
          <Link to="/library" className="underline">
            Library
          </Link>{' '}
          for re-downloads.
        </p>
      </div>

      <ShopDisclaimer className="mt-10" />
    </div>
  )
}
