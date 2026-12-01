// Upload the Ritual Shop PDFs to Firebase Storage under the shop/ prefix.
//
// Run once (and again whenever a new planner edition is made) with the
// server credentials available:
//
//   FIREBASE_SERVICE_ACCOUNT_KEY='...whole service-account JSON...'
//   FIREBASE_STORAGE_BUCKET='your-project.appspot.com'   # optional if project id is in the JSON
//   node scripts/upload-shop-to-storage.mjs
//
// The files stay PRIVATE in Storage (no public reads) — shoppers get
// them only through /api/shop?action=download, which returns a 15-minute signed
// URL after checking their Library entitlement. Do not make the bucket or
// the shop/ prefix public.
//
// Requires: firebase-admin (already in package.json dependencies).

import { readdir, stat } from 'node:fs/promises'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import admin from 'firebase-admin'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SHOP_DIR = join(ROOT, 'public', 'shop')

function initAdmin() {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  let credential
  let projectId = process.env.FIREBASE_PROJECT_ID
  if (serviceAccountJson) {
    const parsed = JSON.parse(serviceAccountJson)
    projectId = projectId ?? parsed.project_id
    credential = admin.credential.cert({
      projectId: parsed.project_id,
      clientEmail: parsed.client_email,
      privateKey: parsed.private_key,
    })
  } else {
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
    const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY
    if (!projectId || !clientEmail || !privateKeyRaw) {
      throw new Error(
        'Missing Firebase Admin credentials. Set FIREBASE_SERVICE_ACCOUNT_KEY (the whole service-account JSON) in the environment.'
      )
    }
    const privateKey = privateKeyRaw.includes('\\n') ? privateKeyRaw.replace(/\\n/g, '\n') : privateKeyRaw
    credential = admin.credential.cert({ projectId, clientEmail, privateKey })
  }
  const bucketName = process.env.FIREBASE_STORAGE_BUCKET ?? (projectId ? `${projectId}.appspot.com` : undefined)
  if (!bucketName) throw new Error('Set FIREBASE_STORAGE_BUCKET (or FIREBASE_PROJECT_ID).')
  admin.initializeApp({ credential, storageBucket: bucketName })
  return admin.storage().bucket(bucketName)
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else if (entry.isFile() && entry.name.endsWith('.pdf')) yield path
  }
}

const bucket = initAdmin()
let uploaded = 0
let skipped = 0
for await (const path of walk(SHOP_DIR)) {
  const rel = relative(join(ROOT, 'public'), path).split('/').join('/')
  const dest = rel // e.g. shop/ritual-planner-january-2027.pdf, shop/samples/...
  const [exists] = await bucket.file(dest).exists()
  const local = await stat(path)
  if (exists) {
    const [meta] = await bucket.file(dest).getMetadata()
    if (Number(meta.size) === local.size) {
      console.log(`skip (same size already in Storage): ${dest}`)
      skipped++
      continue
    }
  }
  await bucket.upload(path, {
    destination: dest,
    contentType: 'application/pdf',
    metadata: { cacheControl: 'private, max-age=0' },
  })
  console.log(`uploaded: ${dest}`)
  uploaded++
}
console.log(`\nDone. Uploaded ${uploaded}, skipped ${skipped} (already in Storage at the same size).`)
console.log('Next: add the Storage rules (deny all client reads under shop/) and verify /api/shop?action=download returns a signed URL.')
