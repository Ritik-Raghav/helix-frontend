import { useEffect, useState } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Button } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { isStaleBuildError, reloadForNewBuild } from '@/app/staleBuild'
import styles from './RouteErrorPage.module.css'

/** Shown instead of a broken page. After a new release it reloads once to pick up the new version. */
export function RouteErrorPage() {
  const error = useRouteError()
  const stale = isStaleBuildError(error)
  const [reloading] = useState(() => stale && reloadForNewBuild())

  useEffect(() => {
    if (!stale && !isRouteErrorResponse(error)) console.error(error)
  }, [error, stale])

  if (reloading) {
    return (
      <main className={styles.page} aria-busy="true">
        <HelixaEmblem />
        <p className={styles.text}>Loading the latest version of HELIXA…</p>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <HelixaEmblem />
      <h1 className={styles.title}>{stale ? 'HELIXA has been updated' : 'Something went wrong'}</h1>
      <p className={styles.text}>
        {stale
          ? 'Please reload the page to continue with the latest version. Your answers are saved.'
          : 'This page could not be shown. Please reload, or go back to your home page.'}
      </p>
      <div className={styles.actions}>
        <Button size="sm" iconStart={<RotateCcw size={15} aria-hidden />} onClick={() => window.location.reload()}>
          Reload
        </Button>
        <Button size="sm" variant="ghost" onClick={() => window.location.assign(ROUTES.dashboard)}>
          Go to home
        </Button>
      </div>
    </main>
  )
}
