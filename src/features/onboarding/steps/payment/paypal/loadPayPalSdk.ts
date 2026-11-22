/** The parts of PayPal's JavaScript SDK the payment step uses. */
export interface PayPalButtonsInstance {
  render: (container: HTMLElement) => Promise<void>
  close: () => Promise<void>
  isEligible: () => boolean
}

export interface PayPalNamespace {
  Buttons: (options: Record<string, unknown>) => PayPalButtonsInstance
}

declare global {
  interface Window {
    paypal?: PayPalNamespace
  }
}

export interface SdkOptions {
  clientId: string
  currency: string
  /** A one-off payment (`capture`) or a subscription. */
  intent: 'capture' | 'subscription'
}

const SCRIPT_ID = 'paypal-sdk'
let loading: { key: string; promise: Promise<PayPalNamespace> } | null = null

function sdkUrl({ clientId, currency, intent }: SdkOptions) {
  const params = new URLSearchParams({
    'client-id': clientId,
    currency,
    intent,
    components: 'buttons',
  })
  if (intent === 'subscription') params.set('vault', 'true')
  else params.set('commit', 'true')
  return `https://www.paypal.com/sdk/js?${params}`
}

/** Loads PayPal's SDK once per configuration (a page uses one at a time). */
export function loadPayPalSdk(options: SdkOptions): Promise<PayPalNamespace> {
  const key = sdkUrl(options)
  if (loading?.key === key) return loading.promise

  document.getElementById(SCRIPT_ID)?.remove()
  delete window.paypal

  const promise = new Promise<PayPalNamespace>((resolve, reject) => {
    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = key
    script.async = true
    script.dataset.namespace = 'paypal'
    script.onload = () => (window.paypal ? resolve(window.paypal) : reject(new Error('PayPal did not load')))
    script.onerror = () => {
      loading = null
      reject(new Error('PayPal could not be reached'))
    }
    document.head.appendChild(script)
  })
  loading = { key, promise }
  return promise
}
