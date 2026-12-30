// @ts-check
import {existsSync, renameSync, rmdirSync} from 'node:fs';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sanity from '@sanity/astro';

const { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } = loadEnv(
  process.env.NODE_ENV ?? 'development',
  process.cwd(),
  '',
);

// https://astro.build/config
export default defineConfig({
  integrations: [
    sanity({
      projectId: PUBLIC_SANITY_PROJECT_ID,
      dataset: PUBLIC_SANITY_DATASET,
      useCdn: false,
    }),
    {
      // Cloudflare serves the nearest 404.html, so /es/missing gets the Spanish page.
      name: 'localized-404',
      hooks: {
        'astro:build:done': ({dir}) => {
          for (const lang of ['es', 'pt-br', 'pt']) {
            const folder = new URL(`${lang}/404/`, dir);
            const file = new URL('index.html', folder);
            if (!existsSync(file)) continue;
            renameSync(file, new URL(`${lang}/404.html`, dir));
            rmdirSync(folder);
          }
        },
      },
    },
  ],
  build: {
    inlineStylesheets: 'always',
  },
});