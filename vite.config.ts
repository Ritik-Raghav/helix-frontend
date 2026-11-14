import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite'

/** Body and heading fonts used on every first screen. */
const FIRST_SCREEN_FONTS = [/manrope-latin-wght-normal-.*\.woff2$/, /cormorant-garamond-latin-400-normal-.*\.woff2$/]

/**
 * Production hints in index.html so the first screen isn't waiting on discoveries:
 * - preconnect to the API origin (DNS + TLS start while the app's code downloads),
 * - preload the two first-screen fonts (otherwise found only after the CSS is parsed).
 */
function earlyHints(apiBaseUrl: string | undefined): Plugin {
  return {
    name: 'helixa-early-hints',
    apply: 'build',
    transformIndexHtml(_html, context) {
      const tags: HtmlTagDescriptor[] = []
      if (apiBaseUrl && /^https?:\/\//.test(apiBaseUrl)) {
        const origin = new URL(apiBaseUrl).origin
        tags.push(
          { tag: 'link', attrs: { rel: 'preconnect', href: origin, crossorigin: 'use-credentials' }, injectTo: 'head-prepend' },
          { tag: 'link', attrs: { rel: 'dns-prefetch', href: origin }, injectTo: 'head-prepend' },
        )
      }
      for (const file of Object.keys(context.bundle ?? {})) {
        if (FIRST_SCREEN_FONTS.some((pattern) => pattern.test(file))) {
          tags.push({
            tag: 'link',
            attrs: { rel: 'preload', href: `/${file}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head',
          })
        }
      }
      return tags
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), earlyHints(process.env.VITE_API_BASE_URL ?? env.VITE_API_BASE_URL)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
