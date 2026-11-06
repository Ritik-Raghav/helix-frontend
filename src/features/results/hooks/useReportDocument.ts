import { useCallback, useEffect, useState } from 'react'
import { getReportDocument } from '../api/resultsApi'

type State = { status: 'loading' } | { status: 'unavailable' } | { status: 'ready'; url: string }

/** Loads the original report into an object URL for the embedded viewer, and offers a download. */
export function useReportDocument(reportId: string, fileName: string | null) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let active = true
    let url: string | null = null
    getReportDocument(reportId)
      .then((blob) => {
        if (!active) return
        url = URL.createObjectURL(blob)
        setState({ status: 'ready', url })
      })
      .catch(() => active && setState({ status: 'unavailable' }))
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [reportId])

  const download = useCallback(async () => {
    setDownloading(true)
    try {
      const blob = await getReportDocument(reportId, { download: true })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName ?? 'laboratory-report.pdf'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    } finally {
      setDownloading(false)
    }
  }, [reportId, fileName])

  return { state, download, downloading }
}
