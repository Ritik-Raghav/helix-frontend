import { toApiError } from '@/lib/api/errors'

/** Server wording for expected refusals (400/409/429), standard wording otherwise. */
export function messageFor(err: unknown, fallback: string) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "We couldn't reach HELIXA. Please check your connection and try again."
  if (error.kind === 'http' && [400, 409, 429].includes(error.status ?? 0) && error.code !== 'VALIDATION_ERROR') return error.message
  return fallback
}
