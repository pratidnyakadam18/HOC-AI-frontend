import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const moduleId = id.replace(/\\/g, '/');
          if (/\/node_modules\/(highlight\.js|rehype-highlight|lowlight)\//.test(moduleId)) {
            return 'syntax-highlighting';
          }
          if (/\/node_modules\/(react-markdown|remark-|rehype-|unified|mdast-|hast-|micromark)/.test(moduleId)) {
            return 'markdown';
          }
          if (/\/node_modules\/react-router/.test(moduleId)) return 'router';
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(moduleId)) return 'react-vendor';
        },
      },
    },
  },
});
