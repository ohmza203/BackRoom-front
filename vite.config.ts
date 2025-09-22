import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env vars from .env files. Using empty prefix ('') loads all, not only VITE_.
  const env = loadEnv(mode, '.', '');

  // Prefer VITE_API_BASE_URL for local dev proxy; fall back to API_BASE_URL if present.
  const target = env.VITE_API_BASE_URL || env.API_BASE_URL;

  if (!target) {
    // Keep running without a proxy (use absolute URLs in client or fix .env)
    console.warn('[vite] No VITE_API_BASE_URL/API_BASE_URL set. Dev server proxy for /api is disabled.');
  }

  return {
    plugins: [react()],
    server: {
      proxy: target
        ? {
            '/api': {
              target,
              changeOrigin: true,
              secure: false,
            },
          }
        : undefined,
    },
  };
});
