import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [react()],
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // The components, the tokens and the brand files live in design/, a level above the preview.
  vite: { server: { fs: { allow: ['..'] } } },
});
