import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths so dist/ works from any folder on shared hosting.
  base: './',
  plugins: [react()],
  build: {
    // docs/PRD.md asks for iOS 15; the Vite default starts at Safari 16.
    target: ['es2020', 'safari15', 'chrome90', 'firefox90', 'edge90'],
    // three.js alone is larger than the default limit; it is lazy loaded in its own chunk.
    chunkSizeWarningLimit: 1100,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }],
        },
      },
    },
  },
});
