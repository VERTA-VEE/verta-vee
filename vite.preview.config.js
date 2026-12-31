import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds the whole app into ONE html file (demo data, no backend) for sharing a preview.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: { outDir: 'dist-preview' },
});
