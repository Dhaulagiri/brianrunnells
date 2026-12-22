import { cp } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

/**
 * Publishes `prototypes/` with Vercel preview deployments, so the options can
 * be opened from a pull request. Vercel sets VERCEL_ENV to `production` for the
 * live site, and local and CI builds leave it unset, so neither includes them.
 */
const previewPrototypes = {
  name: 'preview-prototypes',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (process.env.VERCEL_ENV !== 'preview') return;
      await cp(
        new URL('./prototypes/', import.meta.url),
        new URL('./prototypes/', dir),
        { recursive: true },
      );
    },
  },
};

// Use the confirmed production origin even in builds without environment config.
export default defineConfig({
  site: process.env.SITE_URL || 'https://brianrunnells.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [previewPrototypes],
});
