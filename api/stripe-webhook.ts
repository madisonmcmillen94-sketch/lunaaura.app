import type { VercelRequest, VercelResponse } from '@vercel/node'
import type Stripe from 'stripe'
import { getAdminDb } from './_lib/firebaseAdmin.js'
import { getStripe, tierForPriceId } from './_lib/stripe.js'
import { parseItemsMetadata, SHOP_CATALOG } from './_lib/shopCatalog.js'

// Vercel's Node runtime needs the RAW request body (not the auto-parsed JSON)
// to verify the Stripe webhook signature, so body parsing is disabled below
// and read manually.
export const config = {
  api: {
    bodyParser: false,
  },
}

function readRawBody(req: VercelRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

/** Finds the Firestore uid for a Stripe object, preferring metadata, falling back to a customer-id lookup. */
async function resolveUid(metadataUid: string | undefined, customerId: string | null): Promise<string | null> {
  if (metadataUid) return metadataUid
  if (!customerId) return null
  const db = getAdminDb()
  const snap = await db.collection('users').where('stripeCustomerId', '==', customerId).limit(1).get()
  if (snap.empty) return null
  return snap.docs[0].id
}

async function setTier(uid: string, tier: 'free' | 'plus' | 'all_access', subscriptionId: string | null) {
  const db = getAdminDb()
  await db.collection('users').doc(uid).set(
    {
      tier,
      stripeSubscriptionId: subscriptionId,
    },
    { merge: true },
  )
}

async function handleShopOrder(session: Stripe.Checkout.Session): Promise<void> {
  const db = getAdminDb()
  const ref = db.collection('shopOrders').doc(session.id)
  const existing = await ref.get()
  if (existing.exists) return
  const items = parseItemsMetadata(session.metadata?.items)
  const s = session as unknown as Record<string, any>
  const shippingDetails = s.shipping_details ?? s.collected_information?.shipping_details ?? null
  const customerDetails = s.customer_details ?? null
  const address = shippingDetails?.address ?? null
  const amountTotal = session.amount_total ?? 0
  await ref.set({
    stripeSessionId: session.id,
    stripePaymentIntent: typeof session.payment_intent === 'string' ? session.payment_intent : null,
    uid: session.metadata?.uid ?? null,
    email: customerDetails?.email ?? session.customer_email ?? null,
    customerName: shippingDetails?.name ?? customerDetails?.name ?? null,
    shippingAddress: address
      ? {
          line1: address.line1 ?? null,
          line2: address.line2 ?? null,
          city: address.city ?? null,
          state: address.state ?? null,
          postal_code: address.postal_code ?? null,
          country: address.country ?? null,
        }
      : null,
    items: items.map((i) => ({
      id: i.id,
      name: SHOP_CATALOG[i.id].name,
      unitAmount: SHOP_CATALOG[i.id].unitAmount,
      qty: i.qty,
    })),
    amountTotal,
    currency: session.currency ?? 'usd',
    status: 'paid',
    createdAt: new Date().toISOString(),
  })
  try {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) return
    const from = process.env.WELCOME_FROM_EMAIL || 'LunaAura <onboarding@resend.dev>'
    const to = process.env.SHOP_NOTIFY_EMAIL || 'madisonmcmillen94@gmail.com'
    const lines = items
      .map(
        (i) =>
          `<li>${SHOP_CATALOG[i.id].name} × ${i.qty} — $${((SHOP_CATALOG[i.id].unitAmount * i.qty) / 100).toFixed(2)}</li>`,
      )
      .join('')
    const addr = address
      ? `${shippingDetails?.name ?? ''}<br/>${address.line1 ?? ''}${address.line2 ? '<br/>' + address.line2 : ''}<br/>${address.city ?? ''}, ${address.state ?? ''} ${address.postal_code ?? ''}`
      : 'No shipping address collected'
    const html = `<h2>New LunaAura shop order</h2><p><strong>Total paid:</strong> $${(amountTotal / 100).toFixed(2)}</p><ul>${lines}</ul><p><strong>Ship to:</strong><br/>${addr}</p><p><strong>Customer email:</strong> ${customerDetails?.email ?? session.customer_email ?? ''}</p><p>Order ID (Stripe session): ${session.id}</p><p>Next step: follow the fulfillment runbook — wait until the Stripe payout is available, then place the order in CJ Dropshipping.</p>`
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New LunaAura shop order — $${(amountTotal / 100).toFixed(2)}`,
        html,
      }),
    })
  } catch {
    // Email failure must not fail the webhook — the order is already recorded in Firestore.
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = req.headers['stripe-signature']
  if (!webhookSecret || typeof signature !== 'string') {
    res.status(400).json({ error: 'Missing webhook signature/secret' })
    return
  }

  let event: Stripe.Event
  try {
    const rawBody = await readRawBody(req)
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (err) {
    console.error('Stripe webhook signature verification failed', err)
    res.status(400).json({ error: 'Invalid signature' })
    return
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.metadata?.kind === 'shop') {
          await handleShopOrder(session)
          break
        }
        if (session.mode !== 'subscription') break
        const uid = await resolveUid(session.metadata?.firebaseUid, (session.customer as string) ?? null)
        const tier = (session.metadata?.tier as 'plus' | 'all_access' | undefined) ?? null
        if (uid && tier) {
          await setTier(uid, tier, (session.subscription as string) ?? null)
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const uid = await resolveUid(subscription.metadata?.firebaseUid, (subscription.customer as string) ?? null)
        if (!uid) break

        const priceId = subscription.items.data[0]?.price.id
        const tierFromPrice = priceId ? tierForPriceId(priceId) : null
        const isLive = subscription.status === 'active' || subscription.status === 'trialing'

        if (isLive && tierFromPrice) {
          await setTier(uid, tierFromPrice, subscription.id)
        } else if (!isLive) {
          await setTier(uid, 'free', null)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const uid = await resolveUid(subscription.metadata?.firebaseUid, (subscription.customer as string) ?? null)
        if (uid) await setTier(uid, 'free', null)
        break
      }

      default:
        break
    }

    res.status(200).json({ received: true })
  } catch (err) {
    console.error('Stripe webhook handling failed', err)
    res.status(500).json({ error: 'Webhook handler failed' })
  }
}
