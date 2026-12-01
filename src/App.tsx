import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import OnboardingTour from './components/OnboardingTour'
import RequireAccount from './components/RequireAccount'

// Lazy loaded pages
const Forecast = lazy(() => import('./pages/Forecast'))
const Journal = lazy(() => import('./pages/Journal'))
const Chart = lazy(() => import('./pages/Chart'))
const ArticlePage = lazy(() => import('./pages/ArticlePage'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const Patterns = lazy(() => import('./pages/Patterns'))
const Pricing = lazy(() => import('./pages/Pricing'))
const Shop = lazy(() => import('./pages/Shop'))
const ShopProduct = lazy(() => import('./pages/ShopProduct'))
const ShopThankYou = lazy(() => import('./pages/ShopThankYou'))
const Resources = lazy(() => import('./pages/Resources'))
const ShopPolicies = lazy(() => import('./pages/ShopPolicies'))
const Admin = lazy(() => import('./pages/Admin'))
const Breathe = lazy(() => import('./pages/Breathe'))
const Companion = lazy(() => import('./pages/Companion'))

// Import your new landing page (adjust the path if you saved it in /pages instead of /components)
const LandingPage = lazy(() => import('./components/LandingPage'))

function RouteFallback() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-24 text-center">
      <p className="text-sm text-[#8e85a8]">One moment…</p>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <OnboardingTour />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<Layout />}>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/thank-you" element={<ShopThankYou />} />
            <Route path="/shop/:slug" element={<ShopProduct />} />
            <Route path="/shop/policies" element={<ShopPolicies />} />
            {/* Learn + Library were combined into Resources Dec 1, 2026 — old links land there. */}
            <Route path="/resources" element={<Resources />} />
            <Route path="/library" element={<Navigate to="/resources" replace />} />
            <Route path="/learn" element={<Navigate to="/resources?tab=learn" replace />} />
            <Route path="/learn/:slug" element={<ArticlePage />} />
            
            {/* Protected App Routes */}
            <Route
              path="/forecast"
              element={
                <RequireAccount>
                  <Forecast />
                </RequireAccount>
              }
            />
            <Route
              path="/journal"
              element={
                <RequireAccount>
                  <Journal />
                </RequireAccount>
              }
            />
            <Route
              path="/chart"
              element={
                <RequireAccount>
                  <Chart />
                </RequireAccount>
              }
            />
            <Route
              path="/breathe"
              element={
                <RequireAccount>
                  <Breathe />
                </RequireAccount>
              }
            />
            {/* Synastry was removed Dec 1, 2026 — old links land on Chart. */}
            <Route path="/synastry" element={<Navigate to="/chart" replace />} />
            <Route
              path="/companion"
              element={
                <RequireAccount>
                  <Companion />
                </RequireAccount>
              }
            />
            <Route
              path="/patterns"
              element={
                <RequireAccount>
                  <Patterns />
                </RequireAccount>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAccount>
                  <Admin />
                </RequireAccount>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
