import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Link previews need the picture's full address. Vercel gives the website's own name while it builds.
const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'verta-vee.vercel.app'}`;
const shareAddress = { name: 'share-address', transformIndexHtml: (html) => html.replaceAll('__SITE__', site) };

export default defineConfig({
  plugins: [react(), shareAddress],
  test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.js' },
});
