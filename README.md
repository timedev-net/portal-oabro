# portal-oabro

Portal institucional da OAB Rondônia, em [Astro](https://astro.build) com saída 100% estática, publicado no Cloudflare Pages.

- `main` publica em produção; os demais branches geram previews protegidos pelo Cloudflare Access.
- As notícias (`src/content/noticias/<slug>.md`) são publicadas pelo Painel Editorial da plataforma OAB-RO, por meio de um GitHub App. O schema do frontmatter fica em `src/content.config.ts`, e um arquivo inválido faz o build falhar.
- Enquanto o domínio for de homologação, o site sai com `noindex` e `robots.txt` bloqueando tudo. A indexação só é liberada com `INDEXAR=true` no ambiente de produção.

## Desenvolvimento

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm check    # tipos e schema
pnpm build    # gera dist/
```

## Variáveis de build

| Variável | Uso |
|---|---|
| `SITE_URL` | URL canônica de produção (ex.: `https://portal-oabro.ccdtecnologia.com`). |
| `INDEXAR` | `true` libera a indexação na `main`. Ausente = `noindex`. |
| `CF_PAGES_BRANCH`, `CF_PAGES_URL` | Definidas pelo Cloudflare Pages. |
