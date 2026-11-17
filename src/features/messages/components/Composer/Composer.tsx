import { useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Paperclip } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { useAttachmentUploads } from '../../hooks/useAttachmentUploads'
import { ACCEPTED_FILES, MAX_ATTACHMENTS, MAX_MESSAGE_LENGTH } from '../../model/files'
import type { Attachment } from '../../model/types'
import { PendingChip } from '../AttachmentChip/AttachmentChip'
import styles from './Composer.module.css'

const MAX_ROWS_PX = 192

interface ComposerProps {
  onSend: (body: string, attachments: Attachment[]) => void
  placeholder?: string
}

/** Write a reply: grows with the text, attach up to five files, send with the button or Ctrl/⌘ + Enter. */
export function Composer({ onSend, placeholder = 'Write a message' }: ComposerProps) {
  const [body, setBody] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const uploads = useAttachmentUploads()
  const fileInput = useRef<HTMLInputElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const hintId = useId()

  useLayoutEffect(() => {
    const node = textarea.current
    if (!node) return
    node.style.height = 'auto'
    node.style.height = `${Math.min(node.scrollHeight, MAX_ROWS_PX)}px`
  }, [body])

  const text = body.trim()
  const ready = text.length > 0 && !uploads.uploading && !uploads.failed

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    if (!ready) {
      if (uploads.uploading) setNotice('Please wait for your files to finish uploading.')
      else if (uploads.failed) setNotice('Remove the files that could not be uploaded, then send.')
      return
    }
    onSend(text, uploads.attachments)
    setBody('')
    setNotice(null)
    uploads.clear()
    textarea.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit()
  }

  return (
    <form className={styles.composer} onSubmit={submit}>
      {uploads.items.length > 0 && (
        <div className={styles.files} aria-label="Attached files">
          {uploads.items.map((item) => (
            <PendingChip key={item.localId} {...item} onRemove={() => uploads.remove(item.localId)} />
          ))}
        </div>
      )}
      <Collapse show={Boolean(notice)}>
        <p className={styles.notice} role="status">
          {notice}
        </p>
      </Collapse>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.attach}
          onClick={() => fileInput.current?.click()}
          disabled={uploads.items.length >= MAX_ATTACHMENTS}
          aria-label="Attach a file (PDF, JPG, PNG or HEIC)"
        >
          <Paperclip size={18} strokeWidth={1.7} aria-hidden />
        </button>
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED_FILES}
          multiple
          hidden
          onChange={(event) => {
            if (event.target.files?.length) setNotice(uploads.add(event.target.files))
            event.target.value = ''
          }}
        />
        <label className={styles.field}>
          <span className="sr-only">Message</span>
          <textarea
            ref={textarea}
            className={styles.input}
            rows={1}
            value={body}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={placeholder}
            onChange={(event) => {
              setBody(event.target.value)
              if (notice) setNotice(null)
            }}
            onKeyDown={onKeyDown}
            aria-describedby={hintId}
          />
        </label>
        <button type="submit" className={styles.send} disabled={!text} aria-label="Send message">
          <ArrowUp size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>
      <p id={hintId} className={styles.hint}>
        Ctrl or ⌘ + Enter to send
      </p>
    </form>
  )
}
