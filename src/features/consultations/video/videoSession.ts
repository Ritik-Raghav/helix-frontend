import type { VideoCredentials } from '../model/types'
import { createChimeSession } from './chimeSession'

export type SessionEvent =
  | 'practitioner-joined'
  | 'practitioner-left'
  | 'disconnected'
  | 'reconnecting'
  | 'reconnected'
  | 'poor-connection'
  /** The other side's video started, changed or stopped. */
  | 'media-changed'
  /** The practitioner closed the meeting. */
  | 'ended'
  /** The same guest joined from another tab or device, which took over the call. */
  | 'elsewhere'

/** What the visit page needs from a video provider: the development stand-in or Amazon Chime SDK. */
export interface VideoSession {
  readonly provider: VideoCredentials['provider']
  /** True when a real call can happen (false in development mode). */
  readonly live: boolean
  connect(): Promise<void>
  publish(stream: MediaStream): Promise<void>
  setAudioEnabled(enabled: boolean): void
  setVideoEnabled(enabled: boolean): void
  /** The practitioner's media once they have joined. */
  remoteStream(): MediaStream | null
  on(listener: (event: SessionEvent) => void): () => void
  disconnect(): void
}

/** Development stand-in: keeps the guest in the waiting room with their own camera. No media leaves the browser. */
function createDevSession(): VideoSession {
  let local: MediaStream | null = null
  return {
    provider: 'dev',
    live: false,
    connect: () => Promise.resolve(),
    publish(stream) {
      local = stream
      return Promise.resolve()
    },
    setAudioEnabled(enabled) {
      local?.getAudioTracks().forEach((track) => (track.enabled = enabled))
    },
    setVideoEnabled(enabled) {
      local?.getVideoTracks().forEach((track) => (track.enabled = enabled))
    },
    remoteStream: () => null,
    on: () => () => undefined,
    disconnect() {
      local = null
    },
  }
}

export function createVideoSession(credentials: VideoCredentials): VideoSession {
  if (credentials.provider === 'chime') return createChimeSession(credentials, 'practitioner-')
  return createDevSession()
}
