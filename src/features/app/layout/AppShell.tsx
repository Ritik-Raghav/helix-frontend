import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { preloadAppPages } from '@/app/router'
import { RotateCcw } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { LegalFooter } from '@/components/layout/LegalFooter'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { landingPathFor } from '@/features/auth/model/landing'
import { BottomNav } from '../components/BottomNav/BottomNav'
import { MoreSheet } from '../components/MoreSheet/MoreSheet'
import { Sidebar } from '../components/Sidebar/Sidebar'
import { TopBar } from '../components/TopBar/TopBar'
import { AppSessionContext } from '../session/AppSessionContext'
import { useSessionLoader } from '../session/useSessionLoader'
import styles from './AppShell.module.css'

/** Signed-in layout (G13+): sidebar from 1024px, top bar, bottom bar on smaller screens. */
export function AppShell() {
  const { pathname } = useLocation()
  const { state, retry, signOut, updateUser } = useSessionLoader()
  const [moreOpen, setMoreOpen] = useState(false)
  const closeMore = useCallback(() => setMoreOpen(false), [])

  const session = useMemo(
    () => (state.status === 'ready' ? { user: state.me.user, onboarding: state.me.onboarding, signOut, updateUser } : null),
    [state, signOut, updateUser],
  )

  // Once signed in and the first page is up, fetch the other pages' code while the browser is idle.
  const ready = state.status === 'ready'
  useEffect(() => {
    if (!ready) return
    if (!window.requestIdleCallback) {
      const timer = window.setTimeout(preloadAppPages, 1200)
      return () => window.clearTimeout(timer)
    }
    const handle = window.requestIdleCallback(preloadAppPages, { timeout: 2000 })
    return () => window.cancelIdleCallback(handle)
  }, [ready])

  if (state.status === 'checking') {
    return (
      <div className={styles.splash} aria-busy="true" aria-label="Loading HELIXA">
        <HelixaEmblem />
      </div>
    )
  }
  if (state.status === 'signed-out') return <Navigate to={ROUTES.signIn} replace state={{ from: pathname }} />
  if (state.status === 'error') {
    return (
      <div className={styles.splash}>
        <div className={styles.splashError}>
          <Alert tone="error">We couldn't reach HELIXA. Please check your connection.</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  // The main app stays locked until registration is complete (PRD R-NAV-3).
  const landing = landingPathFor(state.me.onboarding)
  if (landing !== ROUTES.dashboard) return <Navigate to={landing} replace />

  return (
    <AppSessionContext value={session}>
      {/* New pages open at the top; Back returns to where the guest was. */}
      <ScrollRestoration />
      <div className={styles.shell}>
        <Sidebar />
        <div className={styles.column}>
          <TopBar />
          <main className={styles.main}>
            <Outlet />
          </main>
          <div className={styles.footer}>
            <LegalFooter />
          </div>
        </div>
        <BottomNav moreOpen={moreOpen} onMore={() => setMoreOpen((open) => !open)} />
        <MoreSheet open={moreOpen} onClose={closeMore} />
      </div>
    </AppSessionContext>
  )
}
