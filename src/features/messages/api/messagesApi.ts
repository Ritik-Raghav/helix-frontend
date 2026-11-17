import { apiClient } from '@/lib/api/client'
import type { Attachment, Conversation, Inbox, Message, NewMessage, TopicKey } from '../model/types'

const thread = (id: string) => `/messages/${encodeURIComponent(id)}`

/** GET /api/messages: the guest's conversations, unread count and who they can write to. */
export async function getInbox(): Promise<Inbox> {
  const { data } = await apiClient.get<Inbox>('/messages')
  return data
}

/** GET /api/messages/:threadId: the conversation; marks the team's replies as read. */
export async function getConversation(threadId: string): Promise<Conversation> {
  const { data } = await apiClient.get<Conversation>(thread(threadId))
  return data
}

/** POST /api/messages: starts a conversation with its first message. */
export async function startConversation(body: NewMessage & { topic: TopicKey; subject?: string }): Promise<Conversation> {
  const { data } = await apiClient.post<Conversation>('/messages', body)
  return data
}

/** POST /api/messages/:threadId/messages. `clientRef` makes a retry safe: the message is stored once. */
export async function sendMessage(threadId: string, body: NewMessage): Promise<Message> {
  const { data } = await apiClient.post<{ message: Message }>(`${thread(threadId)}/messages`, body, { timeout: 30_000 })
  return data.message
}

/** POST /api/messages/attachments (multipart): uploads a file to attach to the next message. */
export async function uploadAttachment(file: File, onProgress: (fraction: number) => void): Promise<Attachment> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await apiClient.post<{ attachment: Attachment }>('/messages/attachments', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120_000,
    onUploadProgress: (event) => event.total && onProgress(event.loaded / event.total),
  })
  return data.attachment
}

/** DELETE /api/messages/attachments/:id: removes a file that hasn't been sent yet. */
export async function removeAttachment(id: string): Promise<void> {
  await apiClient.delete(`/messages/attachments/${encodeURIComponent(id)}`)
}

/** GET /api/messages/attachments/:id: the file, fetched with the session cookie. */
export async function getAttachment(id: string, { download = false } = {}): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/messages/attachments/${encodeURIComponent(id)}`, {
    params: download ? { download: 1 } : undefined,
    responseType: 'blob',
    timeout: 60_000,
  })
  return data
}
