import { useCallback, useEffect, useRef, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { removeAttachment, uploadAttachment } from '../api/messagesApi'
import { fileProblem, MAX_ATTACHMENTS } from '../model/files'
import type { Attachment } from '../model/types'

export interface UploadItem {
  localId: string
  fileName: string
  sizeBytes: number
  status: 'uploading' | 'done' | 'error'
  progress: number
  attachment?: Attachment
  error?: string
}

function uploadError(err: unknown) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "Couldn't upload. Check your connection."
  if (error.status && error.status < 500) return error.message
  return "Couldn't upload. Please try again."
}

/** Files attached to the message being written: each uploads at once, with progress. */
export function useAttachmentUploads() {
  const [items, setItems] = useState<UploadItem[]>([])
  const countRef = useRef(0)
  useEffect(() => {
    countRef.current = items.length
  }, [items.length])

  const update = (localId: string, change: Partial<UploadItem>) =>
    setItems((list) => list.map((item) => (item.localId === localId ? { ...item, ...change } : item)))

  const add = useCallback((files: FileList | File[]) => {
    const room = Math.max(0, MAX_ATTACHMENTS - countRef.current)
    const picked = [...files].slice(0, room)
    const extra = files.length - picked.length
    countRef.current += picked.length
    const added: UploadItem[] = picked.map((file) => {
      const problem = fileProblem(file)
      return {
        localId: crypto.randomUUID(),
        fileName: file.name,
        sizeBytes: file.size,
        status: problem ? 'error' : 'uploading',
        progress: 0,
        error: problem ?? undefined,
      }
    })
    setItems((list) => [...list, ...added])

    picked.forEach((file, index) => {
      const item = added[index]!
      if (item.status === 'error') return
      uploadAttachment(file, (progress) => update(item.localId, { progress }))
        .then((attachment) => update(item.localId, { status: 'done', progress: 1, attachment }))
        .catch((err: unknown) => update(item.localId, { status: 'error', error: uploadError(err) }))
    })
    return extra > 0 ? `You can attach up to ${MAX_ATTACHMENTS} files to one message.` : null
  }, [])

  const remove = useCallback((localId: string) => {
    setItems((list) => {
      const item = list.find((entry) => entry.localId === localId)
      if (item?.attachment) void removeAttachment(item.attachment.id).catch(() => undefined)
      return list.filter((entry) => entry.localId !== localId)
    })
  }, [])

  /** After sending: the files now belong to the message, so they are only cleared from the composer. */
  const clear = useCallback(() => setItems([]), [])

  const attachments = items.flatMap((item) => (item.attachment ? [item.attachment] : []))
  const uploading = items.some((item) => item.status === 'uploading')
  const failed = items.some((item) => item.status === 'error')

  return { items, attachments, uploading, failed, add, remove, clear }
}
