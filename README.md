# portal-oabro

Portal institucional da OAB Rondônia, em [Astro](https://astro.build) com saída 100% estática, publicado no Cloudflare Pages.

- `main` publica em produção; os demais branches geram previews protegidos pelo Cloudflare Access.
- As notícias (`src/content/noticias/<slug>.md`) e as categorias (`src/content/categorias.json`) são publicadas pelo Painel Editorial da plataforma OAB-RO, por meio de um GitHub App. Um arquivo inválido ou uma categoria inexistente faz o build falhar.
- As páginas institucionais ficam em `src/content/paginas/` (Markdown).
- Enquanto o domínio for de homologação, o site sai com `noindex` e `robots.txt` bloqueando tudo. A indexação só é liberada com `INDEXAR=true` no ambiente de produção.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `packages/conteudo-noticias` | Fonte única do schema do frontmatter, do pipeline Markdown (blocos `youtube`, `galeria` e `citacao`, sanitização) e do CSS do artigo. Usado pelo site e pelo preview do Painel Editorial. O `dist/` é versionado: depois de alterar `src/`, rode `pnpm --filter @oabro/conteudo-noticias build` e faça commit do `dist/` (o CI confere). A plataforma instala o pacote deste repositório, fixado por commit. |
| `src/content.config.ts` | Collections `noticias`, `categorias` e `paginas`. |
| `src/pages` | Home, notícias (listagem, categoria, tag, notícia), institucionais, busca (Pagefind), RSS, robots e 404. |
| `e2e/` | Testes Playwright + axe (WCAG 2.1 AA). |
| `lighthouserc.json` | Lighthouse CI: mínimo de 95 em Performance, Acessibilidade, Boas Práticas e SEO. |

## Desenvolvimento

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm test       # testes do pacote de conteúdo
pnpm check      # tipos e schema
pnpm build      # gera dist/ e o índice de busca
pnpm test:e2e   # E2E sobre o build (rode pnpm build antes)
```

## Variáveis de build

| Variável | Uso |
|---|---|
| `SITE_URL` | URL canônica de produção (ex.: `https://portal-oabro.ccdtecnologia.com`). |
| `INDEXAR` | `true` libera a indexação na `main`. Ausente = `noindex`. |
| `CF_PAGES_BRANCH`, `CF_PAGES_URL` | Definidas pelo Cloudflare Pages. |

## Identidade visual

Cores (`src/styles/global.css`) e logotipo (`public/logo.svg`) são provisórios. Substitua pelos arquivos oficiais da OAB/RO mantendo contraste mínimo de 4,5:1.
