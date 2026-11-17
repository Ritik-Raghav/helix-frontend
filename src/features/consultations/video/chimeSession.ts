import type { AudioVideoFacade, AudioVideoObserver, MeetingSessionStatus, VideoTileState } from 'amazon-chime-sdk-js'
import type { ChimeJoinInfo } from '../model/types'
import type { SessionEvent, VideoSession } from './videoSession'

const START_TIMEOUT_MS = 20_000

/**
 * Amazon Chime SDK call. The SDK is loaded only when a visit starts. The other side is recognised by its
 * attendee id prefix ("practitioner-" for the guest), never by name, so no personal data goes to the media service.
 */
export function createChimeSession(join: ChimeJoinInfo, remotePrefix: string): VideoSession {
  const listeners = new Set<(event: SessionEvent) => void>()
  const emit = (event: SessionEvent) => listeners.forEach((listener) => listener(event))
  let av: AudioVideoFacade | null = null
  let audioElement: HTMLAudioElement | null = null
  let remote: MediaStream | null = null
  let remoteTileId: number | null = null
  let localVideo: MediaStream | null = null
  let leaving = false
  let started = false

  const isRemote = (externalUserId?: string | null) => Boolean(externalUserId?.startsWith(remotePrefix))

  return {
    provider: 'chime',
    live: true,

    async connect() {
      // The SDK refers to Node's `global`, which browsers don't have.
      const scope = globalThis as typeof globalThis & { global?: typeof globalThis }
      scope.global ??= globalThis
      const sdk = await import('amazon-chime-sdk-js')
      const logger = new sdk.ConsoleLogger('helixa-visit', sdk.LogLevel.WARN)
      const devices = new sdk.DefaultDeviceController(logger)
      const configuration = new sdk.MeetingSessionConfiguration({ Meeting: join.meeting }, { Attendee: join.attendee })
      const session = new sdk.DefaultMeetingSession(configuration, logger, devices)
      const audioVideo = session.audioVideo
      av = audioVideo

      audioElement = document.createElement('audio')
      audioElement.autoplay = true
      audioElement.hidden = true
      document.body.append(audioElement)
      await audioVideo.bindAudioElement(audioElement)

      audioVideo.realtimeSubscribeToAttendeeIdPresence((attendeeId, present, externalUserId) => {
        if (attendeeId === join.attendee.AttendeeId || !isRemote(externalUserId)) return
        emit(present ? 'practitioner-joined' : 'practitioner-left')
      })

      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('The call took too long to connect.')), START_TIMEOUT_MS)
        const observer: AudioVideoObserver = {
          audioVideoDidStart() {
            window.clearTimeout(timer)
            if (started) emit('reconnected')
            started = true
            resolve()
          },
          audioVideoDidStartConnecting(reconnecting) {
            if (reconnecting) emit('reconnecting')
          },
          audioVideoDidStop(status: MeetingSessionStatus) {
            window.clearTimeout(timer)
            const code = status.statusCode()
            const reason = sdk.MeetingSessionStatusCode[code] ?? String(code)
            if (!leaving) console.warn(`[video] call stopped: ${reason}`)
            if (!started) reject(new Error(`The call could not start (${reason}).`))
            if (leaving) return
            if (code === sdk.MeetingSessionStatusCode.MeetingEnded) emit('ended')
            else if (code === sdk.MeetingSessionStatusCode.AudioJoinedFromAnotherDevice) emit('elsewhere')
            else emit('disconnected')
          },
          videoTileDidUpdate(tile: VideoTileState) {
            if (tile.localTile || tile.isContent || !isRemote(tile.boundExternalUserId) || tile.tileId === null) return
            remoteTileId = tile.tileId
            remote = tile.boundVideoStream
            emit('media-changed')
          },
          videoTileWasRemoved(tileId) {
            if (tileId !== remoteTileId) return
            remoteTileId = null
            remote = null
            emit('media-changed')
          },
          connectionDidBecomePoor() {
            emit('poor-connection')
          },
        }
        audioVideo.addObserver(observer)
        audioVideo.start()
      })
    },

    async publish(stream) {
      if (!av) return
      const audio = stream.getAudioTracks()
      const video = stream.getVideoTracks()
      if (audio.length) await av.startAudioInput(new MediaStream(audio))
      if (video.length) {
        localVideo = new MediaStream(video)
        await av.startVideoInput(localVideo)
        av.startLocalVideoTile()
      }
    },

    setAudioEnabled(enabled) {
      if (enabled) av?.realtimeUnmuteLocalAudio()
      else av?.realtimeMuteLocalAudio()
    },

    setVideoEnabled(enabled) {
      localVideo?.getVideoTracks().forEach((track) => (track.enabled = enabled))
      if (enabled) av?.startLocalVideoTile()
      else av?.stopLocalVideoTile()
    },

    remoteStream: () => remote,

    on(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    disconnect() {
      leaving = true
      const audioVideo = av
      av = null
      if (audioVideo) {
        audioVideo.stopLocalVideoTile()
        audioVideo.unbindAudioElement()
        void audioVideo.stopVideoInput()
        void audioVideo.stopAudioInput()
        audioVideo.stop()
      }
      audioElement?.remove()
      audioElement = null
      remote = null
      listeners.clear()
    },
  }
}
