import { use } from 'react'
import { AppSessionContext, type AppSession } from './AppSessionContext'

export function useAppSession(): AppSession {
  const session = use(AppSessionContext)
  if (!session) throw new Error('useAppSession must be used inside the app shell')
  return session
}
