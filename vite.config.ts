import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/JeevanSetu-Blood-Donation-Platform/' : '/',
  plugins: [react()],
  // Phones on the same Wi-Fi reach the API through the website's own address.
  server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
})
