# Instruções para agentes de IA: layout do portal

Leia este arquivo antes de alterar o layout, os estilos, os componentes ou as páginas deste site.

## Qual projeto é este

- Este repositório (`timedev-net/portal-oabro`) é o portal em **Astro**, com saída 100% estática, publicado no
  Cloudflare Pages no projeto `portal-oabro`, servido em `portal-oabro.ccdtecnologia.com`.
- Não confunda com `timedev-net/Portal-Institucional-OAB-RO`. Esse é o projeto **WordPress** antigo, que não é
  publicado por aqui. Ele pode servir de referência visual (tem a pasta `Identidade visual`), mas nenhum código
  dele vale para este site.
- O Pages acompanha a branch `main` pela integração Git. Todo commit na `main` gera build e deploy de
  produção. Os demais branches geram previews em `*.portal-oabro.pages.dev`, protegidos pelo Cloudflare Access.
  Não há deploy manual nem `wrangler`.

## Onde fica o layout

| Caminho                             | Papel                                                                                           |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `src/layouts/Base.astro`            | Layout único: `<head>` (SEO, Open Graph, JSON-LD), link de pular conteúdo, cabeçalho, `<main>`, rodapé. |
| `src/components/Cabecalho.astro`    | Marca, menu principal e botão de menu para telas pequenas (funciona sem JavaScript).            |
| `src/components/Rodape.astro`       | Rodapé. Os links vêm das páginas com `noRodape: true` em `src/content/paginas/`.                |
| `src/lib/site.ts`                   | Nome do site, descrição, itens do `MENU`, notícias por página, formatação de datas.             |
| `src/styles/global.css`             | Tokens de cor, fonte, largura e raio (provisórios), mais os estilos globais.                    |
| `src/components/Listagem.astro`     | Listagens de notícias (geral, categoria, tag). Usa `CartaoNoticia`, `Paginacao` e `Trilha`.     |
| `src/components/CartaoNoticia.astro`| Cartão de notícia, usado na home, nas listagens e nas relacionadas.                             |
| `src/components/ImagemCapa.astro`   | Imagem responsiva pelo `/cdn-cgi/image` do domínio de mídia.                                    |
| `src/components/FeedInstagram.astro` | Feed do Instagram na home: script curto busca `PUBLIC_API_PLATAFORMA` + `/api/publico/instagram/feed` depois do carregamento; a seção fica oculta se o feed estiver desligado ou falhar. Só aceita imagens do domínio de mídia. |
| `src/components/Trilha.astro`       | Trilha de navegação (breadcrumb).                                                               |
| `src/pages/`                        | Rotas: home, notícias, institucionais (`[pagina].astro`), busca (Pagefind), RSS, robots e 404.  |
| `public/`                           | `logo.svg` e `favicon.svg` (provisórios) e `_headers` (segurança e `noindex` nos `pages.dev`).   |
| `packages/conteudo-noticias/src/artigo.css` | Estilo do corpo da notícia. **Compartilhado com o Painel Editorial** (ver abaixo).      |

## Cuidados obrigatórios

### O Painel Editorial publica nesta mesma `main`

- A Plataforma OAB-RO grava por um GitHub App os arquivos `src/content/noticias/*.md`,
  `src/content/categorias.json` e `src/content/redirecionamentos.json`. Não edite nem apague esses arquivos ao
  mexer no layout, e não mude o formato deles.
- Faça `git pull` antes de começar e antes de enviar. O painel pode ter publicado enquanto você trabalhava.
- Não altere o esquema das collections (`src/content.config.ts`) para acomodar o layout. O esquema é contrato
  com a Plataforma.

### Pacote `packages/conteudo-noticias`

O pacote concentra o esquema do frontmatter, o pipeline Markdown e o CSS do artigo. A prévia do Painel
Editorial usa o mesmo pacote, fixado por commit. Se a mudança de layout tocar nele, e não só em `src/`:

1. Altere `packages/conteudo-noticias/src/` e rode `pnpm --filter @oabro/conteudo-noticias build`.
2. Faça commit também do `dist/`. O CI falha se o `dist/` estiver desatualizado.
3. Depois que o commit estiver na `main`, avise que a Plataforma precisa atualizar o sha do pacote nos
   `package.json` do backend e do frontend, rodar `pnpm install` e o teste de conformidade. Sem isso, a prévia
   do painel fica diferente do site.

Ajustes visuais que valem só para o site ficam em `src/` e não exigem nada da Plataforma.

### Envio para a `main`

- O ruleset da `main` exige o check `build` verde no commit e recusa push direto sem ele (`GH013`).
- Use um destes caminhos:
  - PR para a `main`: o `build` roda e o Pages gera a prévia. Faça o merge quando estiver verde.
  - Sem PR: envie o commit para uma branch temporária, espere o `build` passar, envie o mesmo commit para a
    `main` e apague a branch.
- O job `qualidade` (Playwright, axe e Lighthouse) às vezes falha por instabilidade. Rode de novo no mesmo
  commit antes de investigar.

### Qualidade que o CI cobra

- Acessibilidade WCAG 2.1 AA (axe nos E2E): contraste mínimo de 4,5:1 nos pares texto e fundo, foco visível,
  link de pular conteúdo, menu operável por teclado e `Escape`, `aria-current` no item ativo.
- Lighthouse de no mínimo 95 em Performance, Acessibilidade, Boas Práticas e SEO.
- Evite deslocamento de layout: imagens com `width` e `height`, fontes self-hosted (`@fontsource-variable`).
- Não adicione JavaScript de cliente sem necessidade. O site é estático e o menu já funciona sem script.
- Não carregue fontes, scripts ou imagens de terceiros. A mídia vem de `midia-portal-oabro.ccdtecnologia.com`.
- Exceção controlada: o feed do Instagram (spec 116 da Plataforma) faz um `fetch` sem cookies à API da Plataforma (`PUBLIC_API_PLATAFORMA`, padrão `https://api-hmg-oabro.ccdtecnologia.com`; defina no Pages ao trocar de ambiente). As imagens continuam vindo do domínio de mídia.

### Rotas, SEO e cache

- `build.format: 'file'` e `trailingSlash: 'never'`: as URLs públicas não têm barra final nem `.html`. Não
  mude essas opções.
- A indexação só é liberada com `INDEXAR=true` em produção. Não remova o `noindex` dos previews nem o
  `X-Robots-Tag` do `_headers`.
- No domínio próprio, o Pages serve do cache por até 7 dias um arquivo apagado. Se o novo layout remover ou
  renomear uma rota, crie um redirecionamento em vez de só apagar a página.
- Novos itens do menu ficam em `MENU` (`src/lib/site.ts`). Páginas institucionais novas são Markdown em
  `src/content/paginas/`.

### Identidade visual

- Cores, logotipo e fontes atuais são provisórios. Troque os tokens em `src/styles/global.css` e os arquivos em
  `public/`, e não espalhe cores fixas pelos componentes.
- Os estilos dos componentes ficam no `<style>` de cada `.astro` (escopo local). Use as variáveis `--cor-*`,
  `--fonte`, `--largura` e `--raio`.

## Validação antes de enviar

```sh
pnpm install
pnpm test       # testes do pacote de conteúdo
pnpm check      # tipos e schema
pnpm build      # dist/ e índice de busca
pnpm test:e2e   # Playwright + axe sobre o build
```

Confira o resultado na prévia do Pages antes do merge na `main`. Nunca registre tokens, chaves ou dados pessoais
neste repositório: ele é público.
