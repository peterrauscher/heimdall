import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || undefined,
  output: 'static',
  build: {
    // Inline the small stylesheet so first paint never waits on a CSS request.
    inlineStylesheets: 'always',
  },
});
