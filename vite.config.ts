import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// GitHub Pages: 배포 워크플로가 BASE_PATH=/<저장소 이름>/ 을 넣어 준다. 로컬은 '/'.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'robots.txt'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,woff2}'] }, // 글꼴까지 전부 precache → 완전 오프라인
      manifest: {
        name: 'AST 암송',
        short_name: 'AST 암송',
        description: '아델포스 AST 성경 암송',
        lang: 'ko',
        display: 'standalone',
        theme_color: '#F6F0E3',
        background_color: '#F6F0E3',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
