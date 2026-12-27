import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  build: { target: 'esnext', outDir: 'dist' },
  server: { host: '0.0.0.0', port: 5173, allowedHosts: true },
  preview: { host: '0.0.0.0', port: 4173 },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: "Molly's home",
        short_name: 'Molly',
        description: "Visit Molly, a late kitten who lives on.",
        theme_color: '#3d1e36',
        background_color: '#3d1e36',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,ttf,json}'] },
    }),
  ],
});
