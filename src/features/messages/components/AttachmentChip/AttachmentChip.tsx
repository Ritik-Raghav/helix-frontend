import { useState } from 'react'
import { FileText, ImageIcon, LoaderCircle, X } from 'lucide-react'
import { cx } from '@/lib/cx'
import { getAttachment } from '../../api/messagesApi'
import { fileSize } from '../../model/format'
import type { Attachment } from '../../model/types'
import styles from './AttachmentChip.module.css'

interface AttachmentChipProps {
  attachment: Attachment
  /** On the guest's own (teal) bubble. */
  onTeal?: boolean
}

/** A sent file. Opens in a new tab (fetched with the session cookie), or downloads if the tab is blocked. */
export function AttachmentChip({ attachment, onTeal = false }: AttachmentChipProps) {
  const [state, setState] = useState<'idle' | 'opening' | 'failed'>('idle')
  const Icon = attachment.mimeType.startsWith('image/') ? ImageIcon : FileText

  const open = async () => {
    const tab = window.open('', '_blank')
    setState('opening')
    try {
      const blob = await getAttachment(attachment.id)
      const url = URL.createObjectURL(blob)
      if (tab) tab.location.href = url
      else {
        const link = document.createElement('a')
        link.href = url
        link.download = attachment.fileName
        link.click()
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setState('idle')
    } catch {
      tab?.close()
      setState('failed')
    }
  }

  return (
    <button
      type="button"
      className={cx(styles.chip, onTeal && styles.onTeal)}
      onClick={() => void open()}
      aria-label={`Open ${attachment.fileName}, ${fileSize(attachment.sizeBytes)}`}
    >
      <span className={styles.icon}>{state === 'opening' ? <LoaderCircle className={styles.spin} /> : <Icon />}</span>
      <span className={styles.text}>
        <span className={styles.name}>{attachment.fileName}</span>
        <span className={styles.meta}>{state === 'failed' ? "Couldn't open. Try again" : fileSize(attachment.sizeBytes)}</span>
      </span>
    </button>
  )
}

interface PendingChipProps {
  fileName: string
  sizeBytes: number
  status: 'uploading' | 'done' | 'error'
  progress: number
  error?: string
  onRemove: () => void
}

/** A file in the composer: progress while it uploads, then ready to send. */
export function PendingChip({ fileName, sizeBytes, status, progress, error, onRemove }: PendingChipProps) {
  return (
    <span className={cx(styles.chip, styles.pending, status === 'error' && styles.error)}>
      <span className={styles.icon}>
        <FileText />
      </span>
      <span className={styles.text}>
        <span className={styles.name}>{fileName}</span>
        <span className={styles.meta}>
          {status === 'error' ? error : status === 'uploading' ? `Uploading · ${Math.round(progress * 100)}%` : fileSize(sizeBytes)}
        </span>
        {status === 'uploading' && (
          <span className={styles.bar} aria-hidden>
            <span style={{ transform: `scaleX(${progress})` }} />
          </span>
        )}
      </span>
      <button type="button" className={styles.remove} onClick={onRemove} aria-label={`Remove ${fileName}`}>
        <X size={14} aria-hidden />
      </button>
    </span>
  )
}
