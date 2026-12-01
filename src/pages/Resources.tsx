// Resources — one home for everything to read, use, and re-download.
//
// Combines the old Learn and Library pages (Dec 2026). Two tabs:
// "Your library" renders the Library component (purchases, downloads,
// the All Access Moon-sign-guide perk, claim-my-purchase) and "Learn"
// renders the Learn component (articles + workbooks). The page is
// public: signed-out visitors see Learn, and the library tab shows a
// sign-in prompt instead of the Library component — Library assumes a
// signed-in user and would spin forever without one.
//
// ?tab=learn / ?tab=library deep-links to a tab; without it, signed-in
// users land on their library and everyone else lands on Learn.

import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { setPageMeta } from '../lib/pageMeta'
import Learn from './Learn'
import Library from './Library'

type Tab = 'library' | 'learn'

const LEARN_META = {
  title: 'Learn — Moon Phases, Retrogrades & Earth Activity Explained | LunaAura',
  description:
    'Plain-language explainers on the astronomy and earth science behind LunaAura -- what’s established, what’s intuitive interpretation, and how to tell the difference.',
}

const LIBRARY_META = {
  title: 'Resources — Your Library & Learn | LunaAura',
  description:
    'Your purchased rituals and guides, your All Access perk, and plain-language explainers — everything to read, use, and re-download, in one place.',
}

export default function Resources() {
  const { isAccount, loading } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState<Tab | null>(null)

  // Follow an explicit ?tab= in the URL (back-links, bookmarks,
  // browser back/forward). Invalid values are ignored.
  useEffect(() => {
    const param = searchParams.get('tab')
    if (param === 'learn' || param === 'library') setTab(param)
  }, [searchParams])

  // First visit with no ?tab=: signed-in users land on their library,
  // everyone else lands on Learn. Wait for auth to settle first so a
  // signed-in user doesn't flash the wrong tab.
  useEffect(() => {
    if (tab !== null || loading) return
    setTab(isAccount ? 'library' : 'learn')
  }, [tab, loading, isAccount])

  // Page title follows the active tab. Mirrors Learn's own meta on the
  // Learn tab so the articles keep their SEO title.
  useEffect(() => {
    if (tab === null) return
    return setPageMeta(tab === 'learn' ? LEARN_META : LIBRARY_META)
  }, [tab])

  function selectTab(next: Tab) {
    setTab(next)
    setSearchParams({ tab: next }, { replace: true })
  }

  const tabButton = (value: Tab, label: string) =>
    tab === value ? (
      <button
        key={value}
        type="button"
        role="tab"
        aria-selected="true"
        onClick={() => selectTab(value)}
        className="rounded-full bg-[#caa6ff]/15 px-4 py-2 text-sm text-[#e9d9ff]"
      >
        {label}
      </button>
    ) : (
      <button
        key={value}
        type="button"
        role="tab"
        aria-selected="false"
        onClick={() => selectTab(value)}
        className="rounded-full px-4 py-2 text-sm text-[#c9c2dd] hover:bg-white/5"
      >
        {label}
      </button>
    )

  return (
    <div>
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-5">
        <h1 className="text-3xl font-display mb-2">Resources</h1>
        <p className="text-[#c9c2dd]">
          Everything to read, use, and re-download — your purchases and the Learn guides, in one place.
        </p>
        <div className="mt-6 flex w-fit gap-1 rounded-full border border-white/10 p-1" role="tablist" aria-label="Resources sections">
          {tabButton('library', 'Your library')}
          {tabButton('learn', 'Learn')}
        </div>
      </div>

      {tab === null || loading ? (
        <p className="mx-auto max-w-3xl px-4 py-10 text-sm text-[#8e85a8] sm:px-5">One moment…</p>
      ) : tab === 'library' && !isAccount ? (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5">
          <div className="glow-card rounded-2xl p-6 text-center">
            <h2 className="text-xl font-display mb-2">Your library lives here</h2>
            <p className="text-[#b6acd1] text-sm mb-4">
              Sign in to see your purchases, downloads, and All Access perk.
            </p>
            <Link
              to="/login"
              className="inline-block rounded-full bg-[#caa6ff] text-[#1a0f2e] font-semibold px-6 py-2.5 hover:bg-[#dcc0ff] transition-colors"
            >
              Log in
            </Link>
          </div>
        </div>
      ) : tab === 'library' ? (
        <Library />
      ) : (
        <Learn />
      )}
    </div>
  )
}
