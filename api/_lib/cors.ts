import type { VercelRequest, VercelResponse } from '@vercel/node'

// CORS for the browser-called API handlers.
//
// The frontend can be served from Firebase Hosting's free domain while the
// /api/* functions stay on Vercel (see src/lib/apiBase.ts), so those calls
// arrive cross-origin and need CORS headers + preflight handling. Only the
// Firebase Hosting origins are allowlisted; the request Origin is echoed
// back only when it matches exactly. Same-origin requests (Vercel-hosted
// frontend) are unaffected — no headers are added for them.
//
// Server-to-server/cron handlers (gumroad-webhook, stripe-webhook,
// send-reminders) deliberately do not use this.
const ALLOWED_ORIGINS = new Set([
  'https://lunaaura.web.app',
  'https://lunaaura-8cf90.web.app',
  'https://lunaaura.firebaseapp.com',
  'https://lunaaura-8cf90.firebaseapp.com',
])

/**
 * Sets CORS headers when the request Origin is allowlisted.
 * Returns true when the request was an OPTIONS preflight that has been
 * fully answered — the handler should return immediately in that case.
 */
export function handleCors(req: VercelRequest, res: VercelResponse): boolean {
  const origin = req.headers.origin
  if (typeof origin === 'string' && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Vary', 'Origin')
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return true
  }
  return false
}
