import axios from 'axios'
import { env } from '@/config/env'
import { toApiError } from './errors'

/**
 * Shared HTTP client. Sessions are carried by an httpOnly cookie set by
 * helix-backend, so no tokens are ever stored in the browser.
 */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
)
