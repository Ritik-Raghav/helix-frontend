import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, Check, Mic, RotateCcw, Volume2, Wifi } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Select } from '@/components/ui/Select/Select'
import { cx } from '@/lib/cx'
import { checkConnection, playTestChime, watchMicrophoneLevel, type ConnectionQuality } from '../../video/checks'
import {
  listMediaDevices,
  loadMediaChoice,
  MEDIA_PROBLEM_COPY,
  MediaAccessError,
  openLocalMedia,
  saveMediaChoice,
  stopMedia,
  type MediaChoice,
  type MediaProblem,
} from '../../video/localMedia'
import styles from './DeviceCheck.module.css'

type Devices = Awaited<ReturnType<typeof listMediaDevices>>

const CONNECTION_COPY: Record<ConnectionQuality, string> = {
  good: 'Good',
  slow: 'Slow: video may be less smooth',
  offline: 'Offline',
}

/** G28: camera preview, microphone level, speaker chime and connection check before a visit. */
export function DeviceCheck() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [phase, setPhase] = useState<'idle' | 'starting' | 'ready' | 'problem'>('idle')
  const [problem, setProblem] = useState<MediaProblem | null>(null)
  const [devices, setDevices] = useState<Devices>({ cameras: [], microphones: [] })
  const [choice, setChoice] = useState<MediaChoice>(loadMediaChoice)
  const [level, setLevel] = useState(0)
  const [micHeard, setMicHeard] = useState(false)
  const [speaker, setSpeaker] = useState<'idle' | 'playing' | 'done'>('idle')
  const [connection, setConnection] = useState<{ quality: ConnectionQuality; ms: number | null } | null>(null)

  const start = useCallback(async (next: MediaChoice) => {
    setPhase('starting')
    stopMedia(streamRef.current)
    try {
      const opened = await openLocalMedia(next)
      streamRef.current = opened
      setStream(opened)
      setDevices(await listMediaDevices())
      setPhase('ready')
      saveMediaChoice(next)
    } catch (error) {
      setProblem(error instanceof MediaAccessError ? error.problem : 'unknown')
      setPhase('problem')
    }
  }, [])

  useEffect(() => {
    if (phase !== 'ready' || !stream) return
    if (videoRef.current) videoRef.current.srcObject = stream
    return watchMicrophoneLevel(stream, (value) => {
      setLevel(value)
      if (value > 0.12) setMicHeard(true)
    })
  }, [phase, stream])

  useEffect(() => () => stopMedia(streamRef.current), [])

  const begin = () => {
    void start(choice)
    setConnection(null)
    void checkConnection().then(setConnection)
  }

  const change = (next: MediaChoice) => {
    setChoice(next)
    setMicHeard(false)
    void start(next)
  }

  const testSpeaker = async () => {
    setSpeaker('playing')
    await playTestChime().catch(() => undefined)
    setSpeaker('done')
  }

  if (phase === 'idle') {
    return (
      <div className={styles.intro}>
        <p className={styles.introText}>
          Check your camera, microphone, speakers and connection now, so joining takes a moment on the day.
        </p>
        <Button variant="secondary" size="sm" onClick={begin} iconStart={<Camera size={16} aria-hidden />}>
          Test camera and microphone
        </Button>
      </div>
    )
  }

  const videoTrack = stream?.getVideoTracks()[0]
  const audioTrack = stream?.getAudioTracks()[0]
  const camera = phase === 'ready' && videoTrack?.readyState === 'live'

  return (
    <div className={styles.check}>
      {phase !== 'problem' && (
        <div className={styles.preview}>
          <video ref={videoRef} className={styles.video} autoPlay playsInline muted aria-label="Your camera preview" />
          {phase !== 'ready' && <div className={styles.previewCover} aria-hidden />}
          {phase === 'ready' && <span className={styles.previewLabel}>You</span>}
        </div>
      )}

      <Collapse show={phase === 'problem'}>
        <div className={styles.problem}>
          <Alert tone="error">{problem ? MEDIA_PROBLEM_COPY[problem] : ''}</Alert>
          <Button variant="secondary" size="sm" onClick={begin} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </div>
      </Collapse>

      <ul className={styles.items}>
        <li className={cx(styles.item, camera && styles.ok)}>
          <span className={styles.itemIcon} aria-hidden>
            {camera ? <Check size={14} strokeWidth={2.2} /> : <Camera size={14} strokeWidth={1.8} />}
          </span>
          <span className={styles.itemLabel}>Camera</span>
          <span className={cx(styles.itemValue, phase === 'problem' && styles.warn)}>
            {camera ? 'Working' : phase === 'starting' ? 'Starting…' : 'Not available'}
          </span>
        </li>
        <li className={cx(styles.item, micHeard && styles.ok)}>
          <span className={styles.itemIcon} aria-hidden>
            {micHeard ? <Check size={14} strokeWidth={2.2} /> : <Mic size={14} strokeWidth={1.8} />}
          </span>
          <span className={styles.itemLabel}>Microphone</span>
          {phase === 'problem' ? (
            <span className={cx(styles.itemValue, styles.warn)}>Not available</span>
          ) : (
            <>
              <span className={styles.meter} aria-hidden>
                <span className={styles.meterFill} style={{ transform: `scaleX(${phase === 'ready' ? level : 0})` }} />
              </span>
              <span className="sr-only">{micHeard ? 'Working' : 'Say something to test'}</span>
            </>
          )}
        </li>
        <li className={cx(styles.item, speaker === 'done' && styles.ok)}>
          <span className={styles.itemIcon} aria-hidden>
            {speaker === 'done' ? <Check size={14} strokeWidth={2.2} /> : <Volume2 size={14} strokeWidth={1.8} />}
          </span>
          <span className={styles.itemLabel}>Speakers</span>
          <button type="button" className={styles.inlineAction} onClick={testSpeaker} disabled={speaker === 'playing'}>
            {speaker === 'playing' ? 'Playing…' : speaker === 'done' ? 'Play again' : 'Play a sound'}
          </button>
        </li>
        <li className={cx(styles.item, connection?.quality === 'good' && styles.ok)}>
          <span className={styles.itemIcon} aria-hidden>
            {connection?.quality === 'good' ? <Check size={14} strokeWidth={2.2} /> : <Wifi size={14} strokeWidth={1.8} />}
          </span>
          <span className={styles.itemLabel}>Connection</span>
          <span className={cx(styles.itemValue, connection && connection.quality !== 'good' && styles.warn)}>
            {connection ? CONNECTION_COPY[connection.quality] : 'Checking…'}
          </span>
        </li>
      </ul>

      {phase === 'ready' && !micHeard && <p className={styles.hint}>Say a few words: the bar moves when we can hear you.</p>}

      {phase === 'ready' && (devices.cameras.length > 1 || devices.microphones.length > 1) && (
        <div className={styles.selects}>
          {devices.cameras.length > 1 && (
            <Select
              label="Camera"
              options={devices.cameras}
              value={choice.cameraId ?? videoTrack?.getSettings().deviceId ?? ''}
              onChange={(event) => change({ ...choice, cameraId: event.target.value })}
            />
          )}
          {devices.microphones.length > 1 && (
            <Select
              label="Microphone"
              options={devices.microphones}
              value={choice.microphoneId ?? audioTrack?.getSettings().deviceId ?? ''}
              onChange={(event) => change({ ...choice, microphoneId: event.target.value })}
            />
          )}
        </div>
      )}
    </div>
  )
}
