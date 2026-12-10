// @ts-check
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import {
  esquemaRedirecionamentos,
  linhasRedirects,
  pluginsRehype,
  pluginsRemark,
} from '@oabro/conteudo-noticias';

// O domínio vem do ambiente para trocar de host sem alterar código.
// No Cloudflare Pages, previews usam a URL do próprio deploy (CF_PAGES_URL).
const site =
  process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main'
    ? process.env.CF_PAGES_URL
    : process.env.SITE_URL;

/** Data de atualização de cada notícia, para o `lastmod` do sitemap. */
function datasDasNoticias() {
  const dir = new URL('./src/content/noticias/', import.meta.url);
  /** @type {Map<string, string>} */
  const datas = new Map();
  for (const arquivo of readdirSync(dir).filter((a) => a.endsWith('.md'))) {
    const texto = readFileSync(new URL(arquivo, dir), 'utf8');
    const data = /^dataAtualizacao:\s*(\S+)/m.exec(texto)?.[1] ?? /^dataPublicacao:\s*(\S+)/m.exec(texto)?.[1];
    if (data) datas.set(`/noticias/${arquivo.replace(/\.md$/, '')}`, new Date(data).toISOString());
  }
  return datas;
}
const datas = datasDasNoticias();

/**
 * Endereços despublicados ou trocados, gravados pelo Painel Editorial (spec 108, FR-607 e FR-608). Cada origem
 * recebe uma página de redirecionamento (opção `redirects` do Astro: meta refresh, canonical e noindex), para
 * o Pages nunca servir do cache a notícia antiga, e uma regra 301 no `_redirects`.
 */
const redirecionamentos = esquemaRedirecionamentos.parse(
  JSON.parse(readFileSync(new URL('./src/content/redirecionamentos.json', import.meta.url), 'utf8')),
);

/** @type {import('astro').AstroIntegration} */
const arquivoRedirects = {
  name: 'oabro-redirects',
  hooks: {
    'astro:build:done': ({ dir }) => {
      writeFileSync(new URL('_redirects', dir), linhasRedirects(redirecionamentos));
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: site ?? 'http://localhost:4321',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  redirects: Object.fromEntries(
    redirecionamentos.map((r) => [r.de, { status: 301, destination: r.para }]),
  ),
  // Mesmo pipeline unified do preview do Painel Editorial (pacote @oabro/conteudo-noticias).
  // SmartyPants desligado para o HTML ser idêntico ao do preview.
  markdown: {
    processor: unified({
      // Os tipos de plugin do Astro e do unified descrevem o mesmo formato.
      remarkPlugins: /** @type {any} */ (pluginsRemark),
      rehypePlugins: /** @type {any} */ (pluginsRehype),
      smartypants: false,
    }),
  },
  integrations: [
    arquivoRedirects,
    sitemap({
      filter: (pagina) => !/\/(busca|404)$/.test(new URL(pagina).pathname),
      serialize(item) {
        const caminho = new URL(item.url).pathname.replace(/\/$/, '');
        const lastmod = datas.get(caminho);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
