import { motion } from 'motion/react'
import { Download, ExternalLink, FileWarning } from 'lucide-react'
import { Button } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { fadeUp } from '@/lib/motion'
import { useReportDocument } from '../../hooks/useReportDocument'
import styles from './DocumentViewer.module.css'

interface DocumentViewerProps {
  reportId: string
  title: string
  fileName: string | null
  sizeBytes: number | null
}

const sizeLabel = (bytes: number | null) => (bytes ? `${Math.max(1, Math.round(bytes / 1024))} KB` : null)

/** G23: the untouched original report (BR-03) in the browser's PDF viewer, with download. */
export function DocumentViewer({ reportId, title, fileName, sizeBytes }: DocumentViewerProps) {
  const { state, download, downloading } = useReportDocument(reportId, fileName)

  return (
    <motion.section className={styles.card} variants={fadeUp} aria-labelledby="original-title">
      <div className={styles.header}>
        <div>
          <h2 id="original-title" className={styles.title}>
            Original report
          </h2>
          <p className={styles.hint}>
            Shown exactly as issued{sizeLabel(sizeBytes) ? ` · PDF, ${sizeLabel(sizeBytes)}` : ''}
          </p>
        </div>
        <div className={styles.actions}>
          {state.status === 'ready' && (
            <a className={styles.open} href={state.url} target="_blank" rel="noreferrer noopener">
              <span className={styles.openWide}>Open in new tab</span>
              <span className={styles.openNarrow}>Open the original report</span>
              <ExternalLink size={14} aria-hidden />
            </a>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void download()}
            loading={downloading}
            loadingLabel="Downloading"
            disabled={state.status === 'unavailable'}
            iconStart={<Download size={15} aria-hidden />}
          >
            Download PDF
          </Button>
        </div>
      </div>

      <div className={styles.frame}>
        {state.status === 'loading' && <Skeleton height="100%" radius="md" />}
        {state.status === 'unavailable' && (
          <div className={styles.unavailable}>
            <FileWarning size={22} strokeWidth={1.5} aria-hidden />
            <p>The original report isn't available right now. Please try again shortly.</p>
          </div>
        )}
        {state.status === 'ready' && <iframe className={styles.iframe} src={state.url} title={`${title} (original report)`} />}
      </div>
    </motion.section>
  )
}
