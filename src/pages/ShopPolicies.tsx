// Delivery & refunds — the Ritual Shop sells digital products only.
// Nothing ships. Files are delivered instantly and kept in the Library.

import { Link } from 'react-router-dom'
import ShopDisclaimer from '../components/ShopDisclaimer'

export default function ShopPolicies() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
        Delivery &amp; Refunds
      </h1>
      <p className="mt-2 text-sm opacity-70">LunaAura Ritual Shop — digital products only</p>

      <h2 className="mt-8 text-xl font-semibold">How do I get my download?</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        Instantly. After payment, Gumroad emails the file to you right away, and the same file is kept in your{' '}
        <Link to="/library" className="underline">
          Library
        </Link>{' '}
        so you can re-download it anytime — no waiting, no shipping, nothing to track.
      </p>

      <h2 className="mt-6 text-xl font-semibold">What if I bought with a different email?</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        Purchases are matched to accounts by email. If you checked out with a different email than your LunaAura
        account uses, open your Library and use &ldquo;Claim my purchase&rdquo; — we will look for the purchase under
        your account&rsquo;s email and add it for you.
      </p>

      <h2 className="mt-6 text-xl font-semibold">Refunds</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        Digital products are refundable on request within <strong>7 days</strong> if the file does not work as
        described. Contact us with your order details and we will make it right. Change-of-mind refunds are handled
        case by case — ask, and we will answer honestly.
      </p>

      <h2 className="mt-6 text-xl font-semibold">What does the All Access perk include?</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        All Access members get the current month&rsquo;s Moon Sign guide free — it is already waiting in the Library,
        no purchase needed. The perk changes as the Moon moves into a new sign.
      </p>

      <h2 className="mt-6 text-xl font-semibold">Is this the same as my LunaAura membership?</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        No — shop purchases are separate from LunaAura Plus and All Access memberships. Memberships unlock features
        in the app; shop purchases are printable guides and rituals you keep.
      </p>

      <ShopDisclaimer className="mt-10" />

      <p className="mt-10 text-sm">
        <Link to="/shop" className="underline">
          ← Back to the shop
        </Link>
      </p>
    </div>
  )
}
