import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Mic, MicOff, PhoneOff, RotateCcw, Video, VideoOff, WifiOff } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { consultationPath } from '@/config/routes'
import { toApiError } from '@/lib/api/errors'
import { cx } from '@/lib/cx'
import { fadeUp, stagger } from '@/lib/motion'
import { getConsultation, joinConsultation } from '../../api/consultationsApi'
import { PhoneFallback } from '../../components/PhoneFallback/PhoneFallback'
import { PractitionerAvatar } from '../../components/PractitionerAvatar/PractitionerAvatar'
import { useNow } from '../../hooks/useNow'
import { countdown, formatTime, zoneLabel } from '../../model/format'
import { PROGRAMMES } from '../../model/programmes'
import type { ConsultationDetail } from '../../model/types'
import {
  loadMediaChoice,
  MEDIA_PROBLEM_COPY,
  MediaAccessError,
  openLocalMedia,
  stopMedia,
  type MediaProblem,
} from '../../video/localMedia'
import { createVideoSession, type VideoSession } from '../../video/videoSession'
import styles from './VideoVisitPage.module.css'

type Phase =
  | { kind: 'joining' }
  | { kind: 'blocked'; message: string }
  | { kind: 'connection' }
  | { kind: 'waiting' }
  | { kind: 'live' }
  | { kind: 'ended' }

const STATUS_POLL_MS = 5_000

function joinFailure(err: unknown): Phase {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return { kind: 'connection' }
  if (error.status === 404) return { kind: 'blocked', message: "We couldn't find that consultation." }
  if (error.status === 409) return { kind: 'blocked', message: error.message }
  return { kind: 'connection' }
}

function attach(video: HTMLVideoElement | null, stream: MediaStream | null) {
  if (video && video.srcObject !== stream) video.srcObject = stream
}

/** G28 video visit: waiting room, call view and controls. */
export function VideoVisitPage() {
  const { consultationId = '' } = useParams()
  const navigate = useNavigate()
  const now = useNow(1000)
  const [phase, setPhase] = useState<Phase>({ kind: 'joining' })
  const [consultation, setConsultation] = useState<ConsultationDetail | null>(null)
  const [mediaProblem, setMediaProblem] = useState<MediaProblem | null>(null)
  const [live, setLive] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [network, setNetwork] = useState<'ok' | 'reconnecting' | 'poor'>('ok')
  // Whether the practitioner's camera is reaching us; also re-renders so the <video> gets the new stream.
  const [remoteVideo, setRemoteVideo] = useState(false)
  const sessionRef = useRef<VideoSession | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const selfRef = useRef<HTMLVideoElement>(null)
  const remoteRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    let cancelled = false
    let unsubscribe: (() => void) | undefined

    const start = async () => {
      setPhase({ kind: 'joining' })
      let joined
      try {
        joined = await joinConsultation(consultationId)
      } catch (err) {
        if (!cancelled) setPhase(joinFailure(err))
        return
      }
      if (cancelled) return
      setConsultation(joined.consultation)

      const session = createVideoSession(joined.video)
      sessionRef.current = session
      setLive(session.live)
      let practitionerHere = false
      let ready = false
      unsubscribe = session.on((event) => {
        if (event === 'practitioner-joined' || event === 'practitioner-left') {
          practitionerHere = event === 'practitioner-joined'
          if (ready) setPhase({ kind: practitionerHere ? 'live' : 'waiting' })
        }
        if (event === 'disconnected') setPhase({ kind: 'connection' })
        if (event === 'ended') setPhase({ kind: 'ended' })
        if (event === 'elsewhere') {
          setPhase({
            kind: 'blocked',
            message: 'Your visit is now open in another tab or on another device. Close this one, or reload it to continue here.',
          })
        }
        if (event === 'media-changed') setRemoteVideo(Boolean(session.remoteStream()))
        if (event === 'reconnecting') setNetwork('reconnecting')
        if (event === 'reconnected') setNetwork('ok')
        if (event === 'poor-connection') setNetwork('poor')
      })

      try {
        await session.connect()
      } catch (err) {
        console.warn('[video] could not connect', err)
        if (!cancelled) setPhase({ kind: 'connection' })
        return
      }

      try {
        const stream = await openLocalMedia(loadMediaChoice())
        if (cancelled) {
          stopMedia(stream)
          return
        }
        streamRef.current = stream
        setMediaProblem(null)
        await session.publish(stream)
      } catch (err) {
        if (!cancelled) setMediaProblem(err instanceof MediaAccessError ? err.problem : 'unknown')
      }
      ready = true
      if (!cancelled) setPhase({ kind: practitionerHere ? 'live' : 'waiting' })
    }

    void start()
    return () => {
      cancelled = true
      setNetwork('ok')
      setRemoteVideo(false)
      unsubscribe?.()
      sessionRef.current?.disconnect()
      sessionRef.current = null
      stopMedia(streamRef.current)
      streamRef.current = null
    }
  }, [consultationId, attempt])

  // Keep the status current (practitioner delayed, completed) while the guest waits.
  useEffect(() => {
    if (phase.kind !== 'waiting' && phase.kind !== 'live') return
    const timer = window.setInterval(() => {
      getConsultation(consultationId)
        .then((latest) => {
          setConsultation(latest)
          if (latest.status === 'COMPLETED') setPhase({ kind: 'ended' })
          if (latest.status === 'MISSED' || latest.status === 'CANCELLED') {
            setPhase({ kind: 'blocked', message: 'This consultation is no longer open.' })
          }
        })
        .catch(() => undefined)
    }, STATUS_POLL_MS)
    return () => window.clearInterval(timer)
  }, [phase.kind, consultationId])

  useEffect(() => {
    attach(selfRef.current, streamRef.current)
    attach(remoteRef.current, sessionRef.current?.remoteStream() ?? null)
  })

  const toggleMic = () => {
    const next = !micOn
    sessionRef.current?.setAudioEnabled(next)
    setMicOn(next)
  }

  const toggleCamera = () => {
    const next = !cameraOn
    sessionRef.current?.setVideoEnabled(next)
    setCameraOn(next)
  }

  const retryMedia = useCallback(() => setAttempt((n) => n + 1), [])
  const leave = () => navigate(consultationPath(consultationId))

  if (phase.kind === 'joining' && !consultation) {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Joining your consultation">
        <Skeleton width="12rem" height="2.75rem" radius="pill" />
        <Skeleton height="28rem" radius="lg" />
      </div>
    )
  }

  if (phase.kind === 'blocked') {
    return (
      <Reveal className={styles.blocked}>
        <Alert tone="info">{phase.message}</Alert>
        <ButtonLink to={consultationPath(consultationId)} variant="secondary" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
          Back to consultation
        </ButtonLink>
      </Reveal>
    )
  }

  const programme = consultation ? PROGRAMMES[consultation.programme] : null
  const practitioner = consultation?.practitioner?.name ?? 'Your practitioner'
  const startsIn = consultation ? countdown(consultation.startsAt, now) : null
  const delayed = consultation?.status === 'PRACTITIONER_DELAYED'
  const started = consultation?.status === 'IN_PROGRESS'

  return (
    <motion.div className={styles.page} variants={stagger(0.08, 0.05)} initial="hidden" animate="visible">
      <title>Video visit · HELIXA</title>

      <motion.header className={styles.header} variants={fadeUp}>
        <div>
          {programme && <Chip tone={programme.tone}>{programme.title}</Chip>}
          <h1 className={styles.title}>Video visit</h1>
        </div>
        {consultation && (
          <p className={styles.when}>
            {formatTime(consultation.startsAt)} {zoneLabel(consultation.startsAt)} · {consultation.durationMinutes} minutes
          </p>
        )}
      </motion.header>

      {!live && phase.kind !== 'connection' && (
        <Reveal>
          <Alert tone="info">
            Test mode: the video service isn't connected yet, so you and your practitioner can't see each other. Your
            camera stays on this device.
          </Alert>
        </Reveal>
      )}

      <motion.section className={styles.stage} variants={fadeUp} aria-label="Video">
        {phase.kind === 'live' ? (
          <>
            <video ref={remoteRef} className={styles.remote} autoPlay playsInline aria-label={`${practitioner}'s video`} />
            {!remoteVideo && (
              <div className={styles.overlay}>
                {consultation?.practitioner?.photoUrl ? (
                  <PractitionerAvatar photoUrl={consultation.practitioner.photoUrl} size="lg" className={styles.portrait} />
                ) : (
                  <HelixaEmblem className={styles.emblem} />
                )}
                <p className={styles.overlayTitle}>{practitioner} is here</p>
                <p className={styles.overlayText}>Their camera is off. You can still hear each other.</p>
              </div>
            )}
          </>
        ) : (
          <div className={styles.overlay}>
            {phase.kind === 'connection' ? (
              <>
                <span className={styles.overlayIcon} aria-hidden>
                  <WifiOff size={24} strokeWidth={1.5} />
                </span>
                <p className={styles.overlayTitle}>We lost the connection</p>
                <p className={styles.overlayText}>Check your internet connection, then reconnect.</p>
                <Button variant="secondary" size="sm" onClick={retryMedia} iconStart={<RotateCcw size={15} aria-hidden />}>
                  Reconnect
                </Button>
              </>
            ) : phase.kind === 'ended' ? (
              <>
                <HelixaEmblem className={styles.emblem} />
                <p className={styles.overlayTitle}>Your consultation has ended</p>
                <p className={styles.overlayText}>Your notes are shared once your practitioner has approved them.</p>
              </>
            ) : (
              <>
                {consultation?.practitioner?.photoUrl ? (
                  <PractitionerAvatar photoUrl={consultation.practitioner.photoUrl} size="lg" className={styles.portrait} />
                ) : (
                  <HelixaEmblem className={styles.emblem} />
                )}
                <Chip tone="gold" dot pulse>
                  {started ? 'In progress' : delayed ? 'Practitioner delayed' : 'Waiting room'}
                </Chip>
                <p className={styles.overlayTitle}>
                  {phase.kind === 'joining'
                    ? 'Connecting…'
                    : started
                      ? `${practitioner} has started your consultation`
                      : delayed
                        ? `${practitioner} is running a little late`
                        : `${practitioner} will admit you shortly`}
                </p>
                <p className={styles.overlayText}>
                  {started && !live
                    ? 'In test mode the video doesn’t connect yet. Your practitioner can also call you by phone.'
                    : startsIn
                      ? `Your consultation starts ${startsIn}.`
                      : 'Please stay on this page.'}
                </p>
              </>
            )}
          </div>
        )}

        {network !== 'ok' && phase.kind !== 'ended' && phase.kind !== 'connection' && (
          <span className={styles.network} role="status">
            <WifiOff size={14} aria-hidden />
            {network === 'reconnecting' ? 'Reconnecting…' : 'Weak connection'}
          </span>
        )}

        {phase.kind !== 'ended' && (
          <div className={cx(styles.self, (!cameraOn || mediaProblem) && styles.selfOff)}>
            <video ref={selfRef} className={styles.selfVideo} autoPlay playsInline muted aria-label="Your camera" />
            {(!cameraOn || mediaProblem) && (
              <span className={styles.selfPlaceholder} aria-hidden>
                <VideoOff size={18} strokeWidth={1.6} />
              </span>
            )}
            <span className={styles.selfLabel}>You{!micOn && ' · muted'}</span>
          </div>
        )}

        {phase.kind !== 'ended' && (
          <div className={styles.controls} role="group" aria-label="Call controls">
            <button
              type="button"
              className={cx(styles.control, !micOn && styles.controlOff)}
              onClick={toggleMic}
              aria-pressed={!micOn}
              aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}
              disabled={Boolean(mediaProblem)}
            >
              {micOn ? <Mic size={20} strokeWidth={1.7} /> : <MicOff size={20} strokeWidth={1.7} />}
            </button>
            <button
              type="button"
              className={cx(styles.control, !cameraOn && styles.controlOff)}
              onClick={toggleCamera}
              aria-pressed={!cameraOn}
              aria-label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
              disabled={Boolean(mediaProblem)}
            >
              {cameraOn ? <Video size={20} strokeWidth={1.7} /> : <VideoOff size={20} strokeWidth={1.7} />}
            </button>
            <button type="button" className={cx(styles.control, styles.leave)} onClick={leave} aria-label="Leave visit">
              <PhoneOff size={20} strokeWidth={1.7} />
            </button>
          </div>
        )}
      </motion.section>

      {mediaProblem && (
        <Reveal className={styles.problem}>
          <Alert tone="error">{MEDIA_PROBLEM_COPY[mediaProblem]}</Alert>
          <Button variant="secondary" size="sm" onClick={retryMedia} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {consultation && phase.kind !== 'ended' && (
        <Reveal>
          <PhoneFallback consultation={consultation} onRequested={setConsultation} />
        </Reveal>
      )}

      {phase.kind === 'ended' && (
        <Reveal>
          <ButtonLink to={consultationPath(consultationId)} variant="secondary" iconStart={<ArrowLeft size={15} aria-hidden />}>
            Back to consultation
          </ButtonLink>
        </Reveal>
      )}

      <p className={styles.fine}>
        Your visit is private and encrypted.
      </p>
    </motion.div>
  )
}
