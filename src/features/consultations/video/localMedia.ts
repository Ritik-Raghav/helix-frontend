export type MediaProblem = 'denied' | 'missing' | 'busy' | 'unsupported' | 'unknown'

export interface MediaChoice {
  cameraId?: string
  microphoneId?: string
}

const CHOICE_KEY = 'helixa.consultation.devices'

/** Remembers the camera and microphone chosen in the device check for the visit (this tab only). */
export function saveMediaChoice(choice: MediaChoice) {
  try {
    sessionStorage.setItem(CHOICE_KEY, JSON.stringify(choice))
  } catch {
    // Private mode or storage disabled: the browser's default devices are used instead.
  }
}

export function loadMediaChoice(): MediaChoice {
  try {
    return JSON.parse(sessionStorage.getItem(CHOICE_KEY) ?? '{}') as MediaChoice
  } catch {
    return {}
  }
}

export class MediaAccessError extends Error {
  readonly problem: MediaProblem
  constructor(problem: MediaProblem) {
    super(problem)
    this.problem = problem
  }
}

function toProblem(error: unknown): MediaProblem {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'missing'
  if (name === 'NotReadableError' || name === 'AbortError') return 'busy'
  return 'unknown'
}

/** Camera and microphone, with HD video when available and echo cancellation for calls. */
export async function openLocalMedia({ cameraId, microphoneId }: MediaChoice = {}): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new MediaAccessError('unsupported')
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { deviceId: cameraId ? { ideal: cameraId } : undefined, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: {
        deviceId: microphoneId ? { ideal: microphoneId } : undefined,
        echoCancellation: true,
        noiseSuppression: true,
      },
    })
  } catch (error) {
    throw new MediaAccessError(toProblem(error))
  }
}

export const stopMedia = (stream: MediaStream | null) => stream?.getTracks().forEach((track) => track.stop())

export async function listMediaDevices() {
  const devices = await navigator.mediaDevices.enumerateDevices()
  const named = (kind: MediaDeviceKind, fallback: string) =>
    devices
      .filter((device) => device.kind === kind && device.deviceId)
      .map((device, index) => ({ value: device.deviceId, label: device.label || `${fallback} ${index + 1}` }))
  return { cameras: named('videoinput', 'Camera'), microphones: named('audioinput', 'Microphone') }
}

export const MEDIA_PROBLEM_COPY: Record<MediaProblem, string> = {
  denied:
    'Your browser is blocking the camera or microphone. Allow access from the padlock icon in the address bar, then try again.',
  missing: "We couldn't find a camera or microphone. Please connect one, then try again.",
  busy: 'Your camera or microphone is being used by another app. Close it, then try again.',
  unsupported: "This browser can't make video calls. Please use a recent version of Chrome, Safari, Edge or Firefox.",
  unknown: "We couldn't start your camera and microphone. Please try again.",
}
