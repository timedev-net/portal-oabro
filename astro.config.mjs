// @ts-check
import { defineConfig } from 'astro/config';

// O domínio vem do ambiente para trocar de host sem alterar código.
// No Cloudflare Pages, previews usam a URL do próprio deploy (CF_PAGES_URL).
const site =
  process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main'
    ? process.env.CF_PAGES_URL
    : process.env.SITE_URL;

// https://astro.build/config
export default defineConfig({
  site: site ?? 'http://localhost:4321',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
});
