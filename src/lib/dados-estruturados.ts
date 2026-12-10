import type { Noticia } from './site';
import { imagemSocial, NOME_ORGANIZACAO } from './site';

/** BreadcrumbList a partir dos itens da trilha. */
export function dadosTrilha(itens: { rotulo: string; href: string }[], site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.rotulo,
      item: new URL(item.href, site).href,
    })),
  };
}

/** NewsArticle da página da notícia. */
export function dadosNoticia(noticia: Noticia, categoria: string, site: URL) {
  const { titulo, resumo, capa, dataPublicacao, dataAtualizacao, autor, tags } = noticia.data;
  const url = new URL(`/noticias/${noticia.id}`, site).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: titulo,
    description: resumo,
    image: [imagemSocial(capa.url)],
    datePublished: dataPublicacao.toISOString(),
    dateModified: (dataAtualizacao ?? dataPublicacao).toISOString(),
    author: [{ '@type': 'Organization', name: autor.nome, url: new URL('/', site).href }],
    publisher: { '@id': new URL('/#organizacao', site).href, '@type': 'Organization', name: NOME_ORGANIZACAO },
    articleSection: categoria,
    keywords: tags.join(', ') || undefined,
    inLanguage: 'pt-BR',
  };
}
