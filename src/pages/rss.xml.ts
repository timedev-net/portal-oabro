import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { DESCRICAO_SITE, NOME_SITE, noticiasOrdenadas } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const noticias = (await noticiasOrdenadas()).slice(0, 50);
  const itens = await Promise.all(
    noticias.map(async (n) => ({
      title: n.data.titulo,
      description: n.data.resumo,
      pubDate: n.data.dataPublicacao,
      link: `/noticias/${n.id}`,
      categories: [(await getEntry(n.data.categoria))?.data.nome ?? n.data.categoria.id, ...n.data.tags],
    })),
  );
  return rss({
    title: `Notícias – ${NOME_SITE}`,
    description: DESCRICAO_SITE,
    site: site!,
    items: itens,
    customData: '<language>pt-BR</language>',
  });
};
