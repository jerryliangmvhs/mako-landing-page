import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        dnf: 'dnf.html',
        mako: 'mako.html'
      }
    }
  }
});