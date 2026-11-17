import { useId, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Paperclip } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Dialog } from '@/components/ui/Dialog/Dialog'
import { Field } from '@/components/ui/Field/Field'
import { controlAria, controlClassName } from '@/components/ui/Field/fieldControl'
import { TextField } from '@/components/ui/TextField/TextField'
import { toApiError } from '@/lib/api/errors'
import { cx } from '@/lib/cx'
import { startConversation } from '../../api/messagesApi'
import { useAttachmentUploads } from '../../hooks/useAttachmentUploads'
import { ACCEPTED_FILES, MAX_ATTACHMENTS, MAX_MESSAGE_LENGTH } from '../../model/files'
import type { Conversation, Topic, TopicKey } from '../../model/types'
import { PendingChip } from '../AttachmentChip/AttachmentChip'
import { SecureNotice } from '../SecureNotice/SecureNotice'
import { ThreadAvatar } from '../ThreadAvatar/ThreadAvatar'
import styles from './NewMessageDialog.module.css'

interface NewMessageDialogProps {
  open: boolean
  topics: Topic[]
  initialTopic?: TopicKey
  initialSubject?: string
  onClose: () => void
  onCreated: (conversation: Conversation) => void
}

function describe(err: unknown) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "We couldn't reach HELIXA. Please check your connection and try again."
  if (error.status && error.status < 500 && error.code !== 'VALIDATION_ERROR') return error.message
  return "Your message wasn't sent. Please try again."
}

/** Start a conversation: who it's for, an optional subject, the message and files. */
export function NewMessageDialog({ open, topics, initialTopic, initialSubject, onClose, onCreated }: NewMessageDialogProps) {
  const navigate = useNavigate()
  const [topic, setTopic] = useState<TopicKey | null>(initialTopic ?? null)
  const [subject, setSubject] = useState(initialSubject ?? '')
  const [body, setBody] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const clientRef = useRef(crypto.randomUUID())
  const uploads = useAttachmentUploads()
  const fileInput = useRef<HTMLInputElement>(null)
  const bodyId = useId()
  const bodyMessageId = useId()
  const topicLabelId = useId()

  const topicError = submitted && !topic ? 'Please choose who you would like to message.' : undefined
  const bodyError = submitted && !body.trim() ? 'Please write your message.' : undefined

  const reset = () => {
    setTopic(initialTopic ?? null)
    setSubject(initialSubject ?? '')
    setBody('')
    setSubmitted(false)
    setError(null)
    setNotice(null)
    uploads.clear()
    clientRef.current = crypto.randomUUID()
  }

  const close = () => {
    if (sending) return
    for (const item of uploads.items) if (item.status === 'done') uploads.remove(item.localId)
    reset()
    onClose()
  }

  const submit = async (event?: FormEvent) => {
    event?.preventDefault()
    setSubmitted(true)
    setError(null)
    if (!topic || !body.trim()) return
    if (uploads.uploading) return setNotice('Please wait for your files to finish uploading.')
    if (uploads.failed) return setNotice('Remove the files that could not be uploaded, then send.')

    setSending(true)
    try {
      const conversation = await startConversation({
        topic,
        subject: subject.trim() || undefined,
        body: body.trim(),
        attachmentIds: uploads.attachments.map((file) => file.id),
        clientRef: clientRef.current,
      })
      setSending(false)
      reset()
      onCreated(conversation)
      navigate(`/messages/${conversation.thread.id}`)
    } catch (err) {
      setSending(false)
      setError(describe(err))
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      eyebrow="Secure message"
      title="New message"
      description="Write to your HELIXA team. Your message and files are encrypted."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={close} disabled={sending}>
            Cancel
          </Button>
          <Button
            onClick={() => void submit()}
            loading={sending}
            loadingLabel="Sending"
            iconEnd={<ArrowRight size={16} aria-hidden />}
          >
            Send message
          </Button>
        </>
      }
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <fieldset className={styles.topics} aria-describedby={topicError ? `${topicLabelId}-error` : undefined}>
          <legend id={topicLabelId} className={styles.legend}>
            Who would you like to message?
          </legend>
          <div className={styles.topicGrid}>
            {topics.map((item) => {
              const selected = topic === item.key
              return (
                <label key={item.key} className={cx(styles.topic, selected && styles.selected)}>
                  <input
                    type="radio"
                    name="topic"
                    value={item.key}
                    checked={selected}
                    onChange={() => setTopic(item.key)}
                    className="sr-only"
                  />
                  <ThreadAvatar topic={item.key} />
                  <span className={styles.topicText}>
                    <span className={styles.topicTitle}>{item.title}</span>
                    <span className={styles.topicDescription}>{item.description}</span>
                  </span>
                  <span className={styles.tick} aria-hidden>
                    {selected && <Check size={13} strokeWidth={2.4} />}
                  </span>
                </label>
              )
            })}
          </div>
          <Collapse show={Boolean(topicError)}>
            <p id={`${topicLabelId}-error`} className={styles.fieldError} role="alert">
              {topicError}
            </p>
          </Collapse>
        </fieldset>

        <TextField
          label="Subject (optional)"
          value={subject}
          maxLength={120}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="For example: My blood test kit"
        />

        <Field label="Message" htmlFor={bodyId} messageId={bodyMessageId} error={bodyError}>
          <textarea
            id={bodyId}
            className={cx(controlClassName, styles.textarea)}
            value={body}
            maxLength={MAX_MESSAGE_LENGTH}
            rows={5}
            placeholder="How can we help?"
            onChange={(event) => setBody(event.target.value)}
            {...controlAria(bodyMessageId, { error: bodyError })}
          />
        </Field>

        <div className={styles.attachments}>
          {uploads.items.map((item) => (
            <PendingChip key={item.localId} {...item} onRemove={() => uploads.remove(item.localId)} />
          ))}
          <button
            type="button"
            className={styles.attach}
            onClick={() => fileInput.current?.click()}
            disabled={uploads.items.length >= MAX_ATTACHMENTS}
          >
            <Paperclip size={15} aria-hidden /> Attach a file
            <span className={styles.attachHint}>PDF, JPG, PNG or HEIC</span>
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
        </div>

        <Collapse show={Boolean(notice)}>
          <p className={styles.notice} role="status">
            {notice}
          </p>
        </Collapse>
        <Collapse show={Boolean(error)}>
          <Alert tone="error">{error}</Alert>
        </Collapse>

        <SecureNotice />
      </form>
    </Dialog>
  )
}
