import { Link } from 'react-router-dom'

export default function ShopPolicies() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl" style={{ fontFamily: "'Great Vibes', cursive" }}>
        Shipping &amp; Returns
      </h1>
      <p className="mt-2 text-sm opacity-70">LunaAura Shop</p>

      <h2 className="mt-8 text-xl font-semibold">How long before my order ships?</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        Every LunaAura shop order is prepared by hand, in small batches. Orders are prepared and leave our studio
        within <strong>7–10 business days</strong> of purchase. You will receive an email with tracking as soon as
        your order is on its way.
      </p>

      <h2 className="mt-6 text-xl font-semibold">How long does delivery take after that?</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 opacity-90">
        <li>Orders shipped from a US warehouse: <strong>3–7 business days</strong> in transit.</li>
        <li>Orders shipped from our international partner warehouse: <strong>7–15 business days</strong> in transit.</li>
      </ul>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>Total delivery estimate:</strong> most orders arrive within <strong>2–4 weeks</strong> of purchase.
        We would rather give you an honest window than a fast promise we cannot keep.
      </p>

      <h2 className="mt-6 text-xl font-semibold">Where do you ship?</h2>
      <p className="mt-2 opacity-90">We ship within the United States only at this time.</p>

      <h2 className="mt-8 text-xl font-semibold">Returns and exchanges</h2>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>Our window:</strong> you have <strong>30 days</strong> from delivery to request a return.
      </p>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>What can be returned:</strong> items that are unused and unopened, in their original packaging. For
        the bath soak sachets, the set must be complete and unopened.
      </p>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>How to start a return:</strong> email LunaAura first, before sending anything back, and wait for
        return instructions. Returns sent without contacting us first may not be matched to your order.
      </p>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>Change-of-mind returns:</strong> return shipping for a change-of-mind return is the customer&apos;s cost.
      </p>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>Damaged or defective items:</strong> if your order arrives damaged or defective, contact us within
        the 30-day window with a photo of the item and its packaging. We will replace the item or refund you — your
        choice — and you will not be asked to pay return shipping on a damaged or defective item.
      </p>
      <p className="mt-2 leading-relaxed opacity-90">
        <strong>Refunds:</strong> approved refunds go back to the original payment method. Please allow up to 10
        business days after we receive and inspect the returned item for the refund to be processed.
      </p>

      <h2 className="mt-8 text-xl font-semibold">FAQ</h2>
      <p className="mt-3 font-semibold">Where is my order?</p>
      <p className="mt-1 leading-relaxed opacity-90">
        Your tracking number is emailed to you as soon as your order ships. Remember the two parts of the timeline:
        preparation takes 7–10 business days (orders are prepared by hand, in small batches), and transit takes 3–7
        business days from a US warehouse or 7–15 business days from our international partner warehouse. If your
        tracking has not moved for 10 days, contact us and we will look into it.
      </p>
      <p className="mt-3 font-semibold">Why does shipping take this long?</p>
      <p className="mt-1 leading-relaxed opacity-90">
        Two honest reasons. First, every order is prepared by hand in small batches rather than pulled from a
        warehouse shelf. Second, some of our pieces are made and stocked by partner workshops overseas, and
        international transit simply takes longer. We show the full window before checkout so there are no surprises.
      </p>
      <p className="mt-3 font-semibold">Do you ship internationally?</p>
      <p className="mt-1 opacity-90">
        Not yet. LunaAura ships within the United States only at launch. International shipping is planned, and
        members on the email list will hear about it first.
      </p>
      <p className="mt-3 font-semibold">Is this the same as my LunaAura membership?</p>
      <p className="mt-1 leading-relaxed opacity-90">
        No — shop purchases are separate from LunaAura Plus and All Access memberships. Memberships are digital and
        delivered instantly in the app; shop items are physical goods on the shipping timeline above.
      </p>

      <p className="mt-10 text-sm">
        <Link to="/shop" className="underline">
          ← Back to the shop
        </Link>
      </p>
    </div>
  )
}
