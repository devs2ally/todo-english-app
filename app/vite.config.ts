import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // 홈 화면 추가 + 오프라인: 앱 파일(단어·문장 데이터, 글꼴 포함)을 service worker가 미리 저장한다.
    // 서버(Supabase) 요청은 저장하지 않는다. 닉네임 확인은 처음 한 번만 인터넷이 필요하다.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: '별자리 영어',
        short_name: '별자리 영어',
        description: '출퇴근길에 푸는 영어 단어·회화 학습',
        lang: 'ko',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#110E22',
        theme_color: '#110E22',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3}'],
        navigateFallback: '/index.html',
      },
    }),
  ],
})
