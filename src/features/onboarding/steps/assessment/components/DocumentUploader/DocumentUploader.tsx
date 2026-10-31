import { useId, useState, type DragEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, CircleCheck, CloudUpload, FileImage, FileText, LoaderCircle, RotateCcw, X } from 'lucide-react'
import { toApiError } from '@/lib/api/errors'
import { EASE_OUT } from '@/lib/motion'
import { deleteDocument, uploadDocument, type AssessmentDocument } from '../../api/assessmentApi'
import { useAssessment } from '../../hooks/useAssessment'
import { formatSize } from '../../model/files'
import styles from './DocumentUploader.module.css'

const MAX_MB = 20
const ACCEPT = '.pdf,.jpg,.jpeg,.png,.heic,application/pdf,image/jpeg,image/png,image/heic'
const ACCEPTED_EXTENSIONS = /\.(pdf|jpe?g|png|heic)$/i

interface PendingUpload {
  key: string
  file: File
  progress: number
  error?: string
  retryable?: boolean
}

function describeUploadError(err: unknown): {
  error: string
  retryable: boolean
} {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') {
    return {
      error: 'Upload interrupted. Check your connection and try again.',
      retryable: true,
    }
  }
  switch (error.code) {
    case 'FILE_TOO_LARGE':
      return {
        error: `This file is larger than ${MAX_MB} MB.`,
        retryable: false,
      }
    case 'UNSUPPORTED_FILE_TYPE':
      return {
        error: 'Please upload a PDF, JPG, PNG or HEIC file.',
        retryable: false,
      }
    case 'TOO_MANY_DOCUMENTS':
      return { error: error.message, retryable: false }
    default:
      return {
        error: "We couldn't upload this file. Please try again.",
        retryable: true,
      }
  }
}

function precheck(file: File) {
  if (file.size > MAX_MB * 1024 * 1024) return `This file is larger than ${MAX_MB} MB.`
  if (!ACCEPTED_EXTENSIONS.test(file.name)) return 'Please upload a PDF, JPG, PNG or HEIC file.'
  return undefined
}

const FileIcon = ({ mimeType }: { mimeType: string }) =>
  mimeType.startsWith('image/') ? <FileImage size={16} strokeWidth={1.7} /> : <FileText size={16} strokeWidth={1.7} />

/** G06-C: upload existing prescriptions or reports, with progress, error and retry states. */
export function DocumentUploader({ labelledBy }: { labelledBy: string }) {
  const { documents, setDocuments } = useAssessment()
  const [pending, setPending] = useState<PendingUpload[]>([])
  const [removing, setRemoving] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputId = useId()

  const patchPending = (key: string, patch: Partial<PendingUpload>) =>
    setPending((list) => list.map((item) => (item.key === key ? { ...item, ...patch } : item)))

  const start = async (upload: PendingUpload) => {
    const problem = precheck(upload.file)
    if (problem) return patchPending(upload.key, { error: problem, retryable: false })
    patchPending(upload.key, {
      error: undefined,
      retryable: undefined,
      progress: 0,
    })
    try {
      const document = await uploadDocument(upload.file, (progress) => patchPending(upload.key, { progress }))
      setPending((list) => list.filter((item) => item.key !== upload.key))
      setDocuments((list) => [...list, document])
    } catch (err) {
      patchPending(upload.key, describeUploadError(err))
    }
  }

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return
    const uploads = [...files].map((file) => ({
      key: crypto.randomUUID(),
      file,
      progress: 0,
    }))
    setPending((list) => [...list, ...uploads])
    uploads.forEach((upload) => void start(upload))
  }

  const remove = async (document: AssessmentDocument) => {
    setRemoving(document.id)
    try {
      await deleteDocument(document.id)
      setDocuments((list) => list.filter((item) => item.id !== document.id))
    } finally {
      setRemoving(null)
    }
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    addFiles(event.dataTransfer.files)
  }

  return (
    <div className={styles.uploader}>
      <label
        htmlFor={inputId}
        className={styles.dropzone}
        data-dragging={dragging || undefined}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          id={inputId}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          aria-labelledby={labelledBy}
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ''
          }}
        />
        <span className={styles.dropIcon} aria-hidden>
          <CloudUpload size={20} strokeWidth={1.6} />
        </span>
        <span className={styles.dropTitle}>
          Drag and drop files here, or <span className={styles.browse}>browse</span>
        </span>
        <span className={styles.dropHint}>
          PDF, JPG, PNG or HEIC · up to {MAX_MB} MB each · you can also take a photo
        </span>
      </label>

      <ul className={styles.list} aria-live="polite">
        <AnimatePresence initial={false}>
          {documents.map((document) => (
            <motion.li
              key={document.id}
              className={styles.file}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -12, transition: { duration: 0.2 } }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              <span className={styles.fileIcon} data-done aria-hidden>
                <FileIcon mimeType={document.mimeType} />
              </span>
              <span className={styles.fileText}>
                <span className={styles.fileName}>{document.fileName}</span>
                <span className={styles.fileMeta}>
                  <CircleCheck size={12} strokeWidth={2} aria-hidden /> Uploaded · {formatSize(document.sizeBytes)}
                </span>
              </span>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => void remove(document)}
                disabled={removing === document.id}
                aria-label={`Remove ${document.fileName}`}
              >
                {removing === document.id ? <LoaderCircle size={15} className={styles.spin} /> : <X size={15} />}
              </button>
            </motion.li>
          ))}
          {pending.map((upload) => (
            <motion.li
              key={upload.key}
              className={styles.file}
              data-error={upload.error ? true : undefined}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              <span className={styles.fileIcon} aria-hidden>
                {upload.error ? <CircleAlert size={16} strokeWidth={1.7} /> : <FileIcon mimeType={upload.file.type} />}
              </span>
              <span className={styles.fileText}>
                <span className={styles.fileName}>{upload.file.name}</span>
                {upload.error ? (
                  <span className={styles.fileError}>{upload.error}</span>
                ) : (
                  <span
                    className={styles.progress}
                    role="progressbar"
                    aria-valuenow={Math.round(upload.progress * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Uploading ${upload.file.name}`}
                  >
                    <motion.span
                      className={styles.progressBar}
                      initial={false}
                      animate={{ scaleX: upload.progress }}
                      transition={{ duration: 0.3, ease: EASE_OUT }}
                    />
                  </span>
                )}
              </span>
              {upload.error && upload.retryable && (
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => void start(upload)}
                  aria-label={`Retry ${upload.file.name}`}
                >
                  <RotateCcw size={15} />
                </button>
              )}
              {upload.error && (
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => setPending((list) => list.filter((item) => item.key !== upload.key))}
                  aria-label={`Dismiss ${upload.file.name}`}
                >
                  <X size={15} />
                </button>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
