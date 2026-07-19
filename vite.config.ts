import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'

function absoluteOgMetaPlugin(siteUrl: string): Plugin {
  const origin = siteUrl.replace(/\/$/, '')
  return {
    name: 'absolute-og-meta',
    transformIndexHtml(html) {
      if (!origin) return html
      return html
        .replaceAll('content="/og-invite.jpg"', `content="${origin}/og-invite.jpg"`)
        .replaceAll('content="__SITE_URL__"', `content="${origin}/"`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.VITE_SITE_URL || ''

  return {
    plugins: [react(), absoluteOgMetaPlugin(siteUrl)],
  }
})
