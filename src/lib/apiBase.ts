// API base for the Vercel serverless functions in api/.
//
// The site itself can be served from Firebase Hosting's free domain
// (lunaaura.web.app), but the /api/* functions only exist on Vercel.
// When the page is on a Firebase Hosting domain, calls go cross-origin to
// the Vercel deployment (which answers with CORS headers for those origins
// — see api/_lib/cors.ts). Everywhere else (Vercel, lunaaura.online if it
// returns, local dev) paths stay relative, exactly as before.
const VERCEL_API_ORIGIN = 'https://lunaaura-app.vercel.app'

function isFirebaseHostingHost(hostname: string): boolean {
  return hostname.endsWith('.web.app') || hostname.endsWith('.firebaseapp.com')
}

/** Prefix an /api/* path with the Vercel origin when on Firebase Hosting. */
export function apiUrl(path: string): string {
  if (typeof window !== 'undefined' && isFirebaseHostingHost(window.location.hostname)) {
    return `${VERCEL_API_ORIGIN}${path}`
  }
  return path
}
