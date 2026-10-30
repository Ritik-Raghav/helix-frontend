import { isAxiosError } from 'axios'

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'unknown'

/** Normalised error thrown by every API call. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  /** Machine-readable reason from the server, e.g. "EMAIL_TAKEN". */
  readonly code?: string

  constructor(message: string, kind: ApiErrorKind, status?: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.code = code
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError<{ error?: string; code?: string }>(error)) {
    if (error.code === 'ECONNABORTED') return new ApiError('Request timed out', 'timeout')
    if (!error.response) return new ApiError('Network unavailable', 'network')

    const message = error.response.data?.error ?? error.message
    return new ApiError(message, 'http', error.response.status, error.response.data?.code)
  }

  return new ApiError(error instanceof Error ? error.message : 'Unknown error', 'unknown')
}
